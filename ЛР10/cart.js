let menu = [];
let selectedIds = [];
const categories = ["soup", "main", "salad", "drink", "dessert"];
const personalKey = sessionStorage.getItem("polytechKey");
const storageKey = personalKey ? "foodConstructLR9Remote" : "foodConstructLR9";
const apiKey = personalKey || "foodconstruct-demo";
const apiBase = personalKey ? "https://edu.std-900.ist.mospolytech.ru/labs/api/" : "labs/api/";

function apiUrl(path) {
    return apiBase + path + "?api_key=" + encodeURIComponent(apiKey);
}

async function loadDishes() {
    if (location.protocol === "file:") {
        throw new Error("Запустите server.py и откройте http://localhost:8000/");
    }

    let response = await fetch(apiUrl("dishes"));
    if (!response.ok && !personalKey) {
        response = await fetch("api/dishes.json");
    }
    if (!response.ok) {
        throw new Error("Не удалось загрузить меню");
    }

    menu = await response.json();
    if (!Array.isArray(menu) || menu.length === 0) {
        throw new Error("Меню не получено");
    }

    for (const dish of menu) {
        if (dish.category === "main-course" || dish.category === "main_course") {
            dish.category = "main";
        }
    }
    menu.sort(function(a, b) {
        return a.name.localeCompare(b.name, "ru");
    });
    readCart();
}

function readCart() {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    selectedIds = [];
    if (!Array.isArray(saved)) {
        return;
    }
    for (const id of saved) {
        const dish = menu.find(function(item) { return item.id === id; });
        if (dish && !selectedIds.some(function(oldId) {
            return menu.find(function(item) { return item.id === oldId; }).category === dish.category;
        })) {
            selectedIds.push(id);
        }
    }
}

function saveCart() {
    if (selectedIds.length === 0) {
        localStorage.removeItem(storageKey);
    } else {
        localStorage.setItem(storageKey, JSON.stringify(selectedIds));
    }
}

function getSelected(category) {
    return menu.find(function(dish) {
        return dish.category === category && selectedIds.includes(dish.id);
    });
}

function getTotal() {
    let total = 0;
    for (const category of categories) {
        const dish = getSelected(category);
        if (dish) {
            total = total + dish.price;
        }
    }
    return total;
}

function getComboError() {
    const soup = getSelected("soup");
    const main = getSelected("main");
    const salad = getSelected("salad");
    const drink = getSelected("drink");
    if (selectedIds.length === 0) {
        return "Ничего не выбрано. Выберите блюда для заказа";
    }
    if (!drink && (main || (soup && salad))) {
        return "Выберите напиток";
    }
    if (soup && !main && !salad) {
        return "Выберите главное блюдо/салат/стартер";
    }
    if (salad && !soup && !main) {
        return "Выберите суп или главное блюдо";
    }
    if (!main && (!soup || !salad)) {
        return "Выберите главное блюдо";
    }
    return "";
}

function createCard(dish, buttonText, action) {
    const card = document.createElement("div");
    card.className = "dish";
    card.dataset.dish = dish.keyword;
    card.dataset.id = dish.id;
    card.dataset.kind = dish.kind;

    const image = document.createElement("img");
    image.src = dish.image;
    image.alt = dish.name;
    image.addEventListener("error", function() {
        image.src = "images/combo-" + dish.category + ".svg";
    }, {once: true});

    const price = document.createElement("p");
    price.className = "price";
    price.textContent = dish.price + "₽";

    const name = document.createElement("p");
    name.className = "dish-name";
    name.textContent = dish.name;

    const weight = document.createElement("p");
    weight.className = "weight";
    weight.textContent = dish.count;

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = buttonText;
    button.addEventListener("click", action);

    card.append(image, price, name, weight, button);
    return card;
}

function showNotification(message) {
    const overlay = document.createElement("div");
    overlay.className = "notification-overlay";
    const notification = document.createElement("div");
    notification.className = "notification";
    notification.setAttribute("role", "alertdialog");
    notification.setAttribute("aria-modal", "true");
    const text = document.createElement("p");
    text.textContent = message;
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Окей";
    button.addEventListener("click", function() {
        overlay.remove();
    });
    notification.append(text, button);
    overlay.appendChild(notification);
    document.body.appendChild(overlay);
    button.focus();
}
