import json
import os
import re
import sqlite3
from datetime import datetime, timezone, timedelta
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse, parse_qs

ROOT = Path(__file__).resolve().parent
DB = Path(os.environ.get("FOODCONSTRUCT_DB", str(Path.home() / ".foodconstruct-lr9" / "orders.sqlite3")))
KEY = "foodconstruct-demo"
MENU = json.loads((ROOT / "api" / "dishes.json").read_text(encoding="utf-8"))
FIELDS = {"soup_id": "soup", "main_course_id": "main", "salad_id": "salad", "drink_id": "drink", "dessert_id": "dessert"}
MOSCOW = timezone(timedelta(hours=3))


def init_db():
    DB.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(DB) as db:
        db.execute("CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY AUTOINCREMENT, data TEXT NOT NULL)")


EDITABLE = {"full_name", "email", "phone", "delivery_address", "delivery_type", "delivery_time", "comment"}


def validate(data, check_time=True):
    if not isinstance(data.get("comment", ""), str):
        return "Некорректный комментарий"
    for field in ("full_name", "email", "phone", "delivery_address", "delivery_type"):
        if not isinstance(data.get(field), str) or not data[field].strip():
            return "Заполните обязательные поля"
    if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", data["email"]):
        return "Укажите корректный email"
    if data["delivery_type"] not in ("now", "by_time"):
        return "Выберите способ доставки"
    if data.get("subscribe", 0) not in (0, 1):
        return "Некорректное значение подписки"
    if data["delivery_type"] == "by_time":
        value = data.get("delivery_time", "")
        if not isinstance(value, str) or not re.fullmatch(r"\d{2}:\d{2}", value):
            return "Укажите время доставки"
        h, m = map(int, value.split(":"))
        minutes = h * 60 + m
        now = datetime.now(MOSCOW)
        if m > 59 or m % 5 or not 420 <= minutes <= 1380:
            return "Доставка с 07:00 до 23:00 с шагом 5 минут"
        if check_time and minutes < now.hour * 60 + now.minute:
            return "Время доставки не должно быть раньше текущего времени по Москве"
    for field, category in FIELDS.items():
        if field in data:
            if type(data[field]) is not int or not any(d["id"] == data[field] and d["category"] == category for d in MENU):
                return "Выбрано неизвестное блюдо"
    if "drink_id" not in data or ("main_course_id" not in data and not ("soup_id" in data and "salad_id" in data)):
        return "Состав заказа не соответствует доступным комбо"
    return None


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def reply(self, status, data):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def authorized(self, url):
        if parse_qs(url.query).get("api_key") != [KEY]:
            self.reply(401, {"error": "Укажите учебный API-ключ"})
            return False
        return True

    def do_GET(self):
        url = urlparse(self.path)
        if not url.path.startswith("/labs/api/"):
            return super().do_GET()
        if not self.authorized(url):
            return
        if url.path == "/labs/api/dishes":
            return self.reply(200, MENU)
        if url.path.startswith("/labs/api/dishes/"):
            dish = next((d for d in MENU if str(d["id"]) == url.path.rsplit("/", 1)[-1]), None)
            if dish:
                return self.reply(200, dish)
        if url.path == "/labs/api/orders" or url.path.startswith("/labs/api/orders/"):
            with sqlite3.connect(DB) as db:
                orders = [dict(json.loads(row[1]), id=row[0]) for row in db.execute("SELECT id, data FROM orders ORDER BY id DESC")]
            if url.path == "/labs/api/orders":
                return self.reply(200, orders)
            order = next((o for o in orders if str(o["id"]) == url.path.rsplit("/", 1)[-1]), None)
            if order:
                return self.reply(200, order)
        self.reply(404, {"error": "Не найдено"})

    def read_data(self):
        length = int(self.headers.get("Content-Length", "0"))
        if not 0 < length <= 65536:
            raise ValueError()
        data = json.loads(self.rfile.read(length))
        if not isinstance(data, dict):
            raise ValueError()
        return data

    def do_PUT(self):
        self.change_order(False)

    def do_DELETE(self):
        self.change_order(True)

    def change_order(self, delete):
        url = urlparse(self.path)
        if not self.authorized(url):
            return
        match = re.fullmatch(r"/labs/api/orders/([0-9]{1,18})", url.path)
        if not match:
            return self.reply(404, {"error": "Заказ не найден"})
        order_id = int(match.group(1))
        try:
            changes = {} if delete else self.read_data()
            if set(changes) - EDITABLE:
                return self.reply(400, {"error": "Недоступное поле заказа"})
            with sqlite3.connect(DB) as db:
                db.execute("BEGIN IMMEDIATE")
                row = db.execute("SELECT data FROM orders WHERE id = ?", (order_id,)).fetchone()
                if not row:
                    return self.reply(404, {"error": "Заказ не найден"})
                order = json.loads(row[0])
                if delete:
                    db.execute("DELETE FROM orders WHERE id = ?", (order_id,))
                else:
                    order.update(changes)
                    if order.get("delivery_type") == "now":
                        order.pop("delivery_time", None)
                    error = validate(order, "delivery_time" in changes or "delivery_type" in changes)
                    if error:
                        return self.reply(400, {"error": error})
                    order["updated_at"] = datetime.now(MOSCOW).isoformat()
                    db.execute("UPDATE orders SET data = ? WHERE id = ?", (json.dumps(order), order_id))
            order["id"] = order_id
            self.reply(200, order)
        except ValueError:
            self.reply(400, {"error": "Некорректные данные запроса"})
        except sqlite3.Error:
            self.reply(500, {"error": "Ошибка работы с базой заказов"})

    def do_POST(self):
        url = urlparse(self.path)
        if url.path != "/labs/api/orders":
            return self.reply(404, {"error": "Не найдено"})
        if not self.authorized(url):
            return
        try:
            data = self.read_data()
        except ValueError:
            return self.reply(400, {"error": "Некорректные данные запроса"})
        error = validate(data)
        if error:
            return self.reply(400, {"error": error})
        allowed = set(FIELDS) | {"full_name", "email", "phone", "delivery_address", "delivery_type", "delivery_time", "comment", "subscribe"}
        order = {k: v for k, v in data.items() if k in allowed}
        if order["delivery_type"] == "now":
            order.pop("delivery_time", None)
        order["created_at"] = datetime.now(MOSCOW).isoformat()
        order["updated_at"] = order["created_at"]
        order["student_id"] = 1
        try:
            with sqlite3.connect(DB) as db:
                db.execute("BEGIN IMMEDIATE")
                if db.execute("SELECT COUNT(*) FROM orders").fetchone()[0] >= 10:
                    return self.reply(400, {"error": "Достигнут лимит в 10 учебных заказов"})
                cursor = db.execute("INSERT INTO orders (data) VALUES (?)", (json.dumps(order, ensure_ascii=False),))
                order["id"] = cursor.lastrowid
            self.reply(201, order)
        except sqlite3.Error:
            self.reply(500, {"error": "Не удалось сохранить заказ"})


if __name__ == "__main__":
    init_db()
    port = int(os.environ.get("FOODCONSTRUCT_PORT", "8000"))
    print(f"Food Construct: http://localhost:{port}/lunch.html", flush=True)
    ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
