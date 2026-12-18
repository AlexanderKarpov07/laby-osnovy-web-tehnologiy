const dialog = document.querySelector("dialog");
const form = document.getElementById("action");
const fields = form.querySelector("fieldset");
const time = form.elements.delivery_time;
const confirmButton = document.getElementById("confirm");
const message = document.getElementById("status");
const errorText = document.getElementById("error");
const rows = document.querySelector("tbody");
let orders = [];
let current;
let mode;
let busy = false;

const labels = {
    soup_id: "Суп",
    main_course_id: "Основное блюдо",
    salad_id: "Салат или стартер",
    drink_id: "Напиток",
    dessert_id: "Десерт"
};

const icons = {
    view: "M2 12Q12 -3 22 12Q12 27 2 12Z M15 12a3 3 0 1 1 -6 0a3 3 0 1 1 6 0",
    edit: "M3 21l1-5L18 2l4 4L8 20Z M15 5l4 4",
    remove: "M3 6h18 M9 6V3h6v3 M5 6l1 15h12l1-15 M10 10v7 M14 10v7"
};

async function request(path, method = "GET", data) {
    const options = {method};
    if (data) {
        options.headers = {"Content-Type": "application/json"};
        options.body = JSON.stringify(data);
    }
    const response = await fetch(apiUrl(path), options);
    if (!response.headers.get("content-type")?.includes("json")) {
        throw new Error("Сервер не вернул JSON. Проверьте запуск API.");
    }
    const result = await response.json();
    if (!response.ok || result.error) {
        throw new Error(result.error || "Ошибка сервера " + response.status);
    }
    return result;
}

function composition(order) {
    const items = [];
    let total = 0;
    for (const key in labels) {
        if (order[key] == null) continue;
        const dish = menu.find(item => item.id === order[key]);
        if (!dish) {
            items.push({label: labels[key], name: "Блюдо №" + order[key], price: "цена неизвестна"});
            total = NaN;
        } else {
            items.push({label: labels[key], name: dish.name, price: dish.price + " ₽"});
            total += Number(dish.price);
        }
    }
    return {items, total: Number.isFinite(total) ? total + " ₽" : "Цена неизвестна"};
}

function formatDate(order) {
    return new Date(order.created_at).toLocaleString("ru-RU", {
        timeZone: "Europe/Moscow", day: "2-digit", month: "2-digit",
        year: "numeric", hour: "2-digit", minute: "2-digit"
    }).replace(",", "");
}

function delivery(order) {
    if (order.delivery_type === "by_time") return order.delivery_time.slice(0, 5);
    return "Как можно скорее (с 7:00 до 23:00)";
}

function actionButton(order, action, title) {
    const button = document.createElement("button");
    button.title = title;
    button.setAttribute("aria-label", title);
    button.innerHTML = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="' + icons[action] + '"/></svg>';
    button.onclick = () => openOrder(order, action);
    return button;
}

function render() {
    rows.replaceChildren();
    orders.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at) || b.id - a.id);
    document.querySelector("table").hidden = orders.length === 0;
    orders.forEach(function(order, index) {
        const row = rows.insertRow();
        const {items, total} = composition(order);
        row.insertCell().textContent = index + 1;
        row.insertCell().textContent = formatDate(order);
        row.insertCell().textContent = items.map(item => item.name).join(", ");
        row.insertCell().textContent = total;
        row.insertCell().textContent = delivery(order);
        row.insertCell().append(
            actionButton(order, "view", "Подробнее"),
            actionButton(order, "edit", "Редактирование"),
            actionButton(order, "remove", "Удаление")
        );
    });
}

function pair(container, label, value) {
    const line = document.createElement("div");
    line.className = "pair";
    const text = document.createElement("span");
    text.textContent = value || "—";
    line.append(label, text);
    container.append(line);
}

function updateTime() {
    time.disabled = form.elements.delivery_type.value !== "by_time";
    time.required = !time.disabled;
}

function openOrder(order, action) {
    current = order;
    mode = action;
    errorText.textContent = "";
    const titles = {view: "Просмотр заказа", edit: "Редактирование заказа", remove: "Удаление заказа"};
    document.getElementById("title").textContent = titles[mode];
    document.getElementById("question").hidden = mode !== "remove";
    document.getElementById("info").hidden = mode === "remove";
    document.getElementById("cancel").hidden = mode === "view";
    confirmButton.textContent = {view: "Ок", edit: "Сохранить", remove: "Да"}[mode];
    confirmButton.className = mode === "edit" ? "save" : mode;
    fields.hidden = fields.disabled = mode !== "edit";
    const details = document.getElementById("details");
    details.hidden = mode !== "view";
    if (mode === "view") {
        details.replaceChildren();
        pair(details, "Имя получателя", order.full_name);
        pair(details, "Адрес доставки", order.delivery_address);
        pair(details, "Время доставки", delivery(order));
        pair(details, "Телефон", order.phone);
        pair(details, "Email", order.email);
        pair(details, "Комментарий", order.comment);
    }
    if (mode === "edit") {
        for (const key of ["full_name", "delivery_address", "delivery_type", "phone", "email", "comment"]) {
            form.elements[key].value = order[key] || "";
        }
        time.value = (order.delivery_time || "").slice(0, 5);
        updateTime();
    }
    document.getElementById("date").textContent = formatDate(order);
    const list = document.getElementById("items");
    list.replaceChildren();
    const {items, total} = composition(order);
    for (const item of items) {
        pair(list, item.label, item.name + " (" + item.price + ")");
    }
    document.getElementById("total").textContent = "Стоимость: " + total;
    dialog.showModal();
    dialog.scrollTop = 0;
}

form.onchange = updateTime;
for (const button of form.querySelectorAll(".close")) {
    button.onclick = () => dialog.close();
}
dialog.oncancel = function(event) {
    if (busy) event.preventDefault();
};

form.onsubmit = async function(event) {
    event.preventDefault();
    if (busy) return;
    if (mode === "view") {
        dialog.close();
        return;
    }
    busy = true;
    errorText.textContent = "";
    for (const button of form.querySelectorAll("button")) button.disabled = true;
    try {
        const path = "orders/" + current.id;
        if (mode === "remove") {
            await request(path, "DELETE");
            orders = orders.filter(order => order.id !== current.id);
            message.textContent = "Заказ успешно удалён." + (orders.length ? "" : " Заказов больше нет.");
        } else {
            const changes = {};
            for (const [key, value] of new FormData(form)) {
                const old = key === "delivery_time" ? (current[key] || "").slice(0, 5) : current[key] || "";
                if (old !== value || (key === "delivery_time" && current.delivery_type === "now")) {
                    changes[key] = value;
                }
            }
            if (!Object.keys(changes).length) {
                dialog.close();
                message.textContent = "Данные не изменились.";
                return;
            }
            const result = await request(path, "PUT", changes);
            Object.assign(current, changes, result);
            if (current.delivery_type === "now") current.delivery_time = null;
            message.textContent = "Заказ успешно изменён.";
        }
        dialog.close();
        render();
    } catch (error) {
        errorText.textContent = "Не удалось выполнить операцию. " + error.message;
    } finally {
        busy = false;
        for (const button of form.querySelectorAll("button")) button.disabled = false;
    }
};

async function start() {
    try {
        await loadDishes();
        orders = await request("orders");
        render();
        message.textContent = orders.length ? "" : "У вас пока нет заказов.";
    } catch (error) {
        message.textContent = "Не удалось загрузить заказы. " + error.message;
    }
}

start();
