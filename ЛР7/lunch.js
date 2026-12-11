let menu = [];
let selectedSoup = null;
let selectedMain = null;
let selectedSalad = null;
let selectedDrink = null;
let selectedDessert = null;

function renderDishes() {
    menu.sort(function(a, b) {
        return a.name.localeCompare(b.name, "ru");
    });

    for (const dish of menu) {
        const card = document.createElement("div");
        card.className = "dish";
        card.dataset.dish = dish.keyword;

        card.innerHTML = `
            <img src="${dish.image}" alt="${dish.name}">
            <p class="price">${dish.price}₽</p>
            <p class="dish-name">${dish.name}</p>
            <p class="weight">${dish.count}</p>
            <button type="button">Добавить</button>
        `;

        const button = card.querySelector("button");
        button.addEventListener("click", function() {
            selectDish(card);
        });

        if (dish.category === "soup") {
            document.getElementById("soups").appendChild(card);
        }
        if (dish.category === "main") {
            document.getElementById("main-dishes").appendChild(card);
        }
        if (dish.category === "salad") {
            document.getElementById("salads").appendChild(card);
        }
        if (dish.category === "drink") {
            document.getElementById("drinks").appendChild(card);
        }
        if (dish.category === "dessert") {
            document.getElementById("desserts").appendChild(card);
        }
    }
}

async function loadDishes() {
    const status = document.getElementById("menu-status");
    const filters = document.querySelectorAll(".filters button");

    for (const filter of filters) {
        filter.disabled = true;
    }

    let url = "https://raw.githubusercontent.com/AlexanderKarpov07/laby-osnovy-web-tehnologiy/main/%D0%9B%D0%A07/api/dishes.json";

    if (location.protocol !== "file:") {
        url = "api/dishes.json";
    }

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }

        menu = await response.json();

        if (!Array.isArray(menu) || menu.length === 0) {
            throw new Error("Меню не получено");
        }

        renderDishes();
        status.hidden = true;

        for (const filter of filters) {
            filter.disabled = false;
        }
    } catch (error) {
        status.textContent = "Не удалось загрузить меню. Проверьте подключение или откройте сайт через Live Server.";
        console.error(error);
    }
}

function selectDish(card) {
    const keyword = card.dataset.dish;
    let dish = null;

    for (const item of menu) {
        if (item.keyword === keyword) {
            dish = item;
            break;
        }
    }

    if (dish === null) {
        return;
    }

    if (dish.category === "soup") {
        selectedSoup = dish;
    }
    if (dish.category === "main") {
        selectedMain = dish;
    }
    if (dish.category === "salad") {
        selectedSalad = dish;
    }
    if (dish.category === "drink") {
        selectedDrink = dish;
    }
    if (dish.category === "dessert") {
        selectedDessert = dish;
    }

    const previous = card.parentElement.querySelector(".selected");
    if (previous !== null) {
        previous.classList.remove("selected");
    }

    card.classList.add("selected");
    updateOrder();
}

function updateOrder() {
    let total = 0;

    if (selectedSoup !== null) {
        document.getElementById("selected-soup").textContent = selectedSoup.name + " " + selectedSoup.price + "₽";
        document.getElementById("order-soup").value = selectedSoup.keyword;
        total = total + selectedSoup.price;
    } else {
        document.getElementById("selected-soup").textContent = "Блюдо не выбрано";
        document.getElementById("order-soup").value = "";
    }

    if (selectedMain !== null) {
        document.getElementById("selected-main").textContent = selectedMain.name + " " + selectedMain.price + "₽";
        document.getElementById("order-main").value = selectedMain.keyword;
        total = total + selectedMain.price;
    } else {
        document.getElementById("selected-main").textContent = "Блюдо не выбрано";
        document.getElementById("order-main").value = "";
    }

    if (selectedSalad !== null) {
        document.getElementById("selected-salad").textContent = selectedSalad.name + " " + selectedSalad.price + "₽";
        document.getElementById("order-salad").value = selectedSalad.keyword;
        total = total + selectedSalad.price;
    } else {
        document.getElementById("selected-salad").textContent = "Блюдо не выбрано";
        document.getElementById("order-salad").value = "";
    }

    if (selectedDrink !== null) {
        document.getElementById("selected-drink").textContent = selectedDrink.name + " " + selectedDrink.price + "₽";
        document.getElementById("order-drink").value = selectedDrink.keyword;
        total = total + selectedDrink.price;
    } else {
        document.getElementById("selected-drink").textContent = "Напиток не выбран";
        document.getElementById("order-drink").value = "";
    }

    if (selectedDessert !== null) {
        document.getElementById("selected-dessert").textContent = selectedDessert.name + " " + selectedDessert.price + "₽";
        document.getElementById("order-dessert").value = selectedDessert.keyword;
        total = total + selectedDessert.price;
    } else {
        document.getElementById("selected-dessert").textContent = "Десерт не выбран";
        document.getElementById("order-dessert").value = "";
    }

    document.getElementById("total-price").textContent = total + "₽";

    if (selectedSoup === null && selectedMain === null && selectedSalad === null && selectedDrink === null && selectedDessert === null) {
        document.getElementById("empty-order").hidden = false;
        document.getElementById("order-details").hidden = true;
    } else {
        document.getElementById("empty-order").hidden = true;
        document.getElementById("order-details").hidden = false;
    }
}

for (const filter of document.querySelectorAll(".filters button")) {
    filter.addEventListener("click", function() {
        const group = filter.parentElement;
        const category = group.dataset.category;
        const wasActive = filter.classList.contains("active");

        for (const button of group.querySelectorAll("button")) {
            button.classList.remove("active");
            button.setAttribute("aria-pressed", "false");
        }

        let chosenKind = null;
        if (wasActive === false) {
            filter.classList.add("active");
            filter.setAttribute("aria-pressed", "true");
            chosenKind = filter.dataset.kind;
        }

        let container = null;
        if (category === "soup") container = document.getElementById("soups");
        if (category === "main") container = document.getElementById("main-dishes");
        if (category === "salad") container = document.getElementById("salads");
        if (category === "drink") container = document.getElementById("drinks");
        if (category === "dessert") container = document.getElementById("desserts");

        if (container === null) {
            return;
        }

        for (const card of container.querySelectorAll(".dish")) {
            for (const dish of menu) {
                if (dish.keyword === card.dataset.dish) {
                    if (chosenKind === null || dish.kind === chosenKind) {
                        card.hidden = false;
                    } else {
                        card.hidden = true;
                    }
                    break;
                }
            }
        }
    });
}

document.getElementById("order-form").addEventListener("reset", function() {
    selectedSoup = null;
    selectedMain = null;
    selectedSalad = null;
    selectedDrink = null;
    selectedDessert = null;

    for (const card of document.querySelectorAll(".dish.selected")) {
        card.classList.remove("selected");
    }

    updateOrder();
});

updateOrder();

function showNotification(message) {
    const overlay = document.createElement("div");
    overlay.className = "notification-overlay";

    const notification = document.createElement("div");
    notification.className = "notification";
    notification.setAttribute("role", "alertdialog");
    notification.setAttribute("aria-modal", "true");

    const notificationText = document.createElement("p");
    notificationText.textContent = message;

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Окей 👌";

    button.addEventListener("click", function() {
        overlay.remove();
    });

    notification.appendChild(notificationText);
    notification.appendChild(button);
    overlay.appendChild(notification);
    document.body.appendChild(overlay);
    button.focus();
}

document.getElementById("order-form").addEventListener("submit", function(event) {
    let message = "";

    if (selectedSoup === null && selectedMain === null && selectedSalad === null && selectedDrink === null && selectedDessert === null) {
        message = "Ничего не выбрано. Выберите блюда для заказа";
    } else if (selectedDrink === null && (selectedMain !== null || (selectedSoup !== null && selectedSalad !== null))) {
        message = "Выберите напиток";
    } else if (selectedSoup !== null && selectedMain === null && selectedSalad === null) {
        message = "Выберите главное блюдо/салат/стартер";
    } else if (selectedSalad !== null && selectedSoup === null && selectedMain === null) {
        message = "Выберите суп или главное блюдо";
    } else if (selectedMain === null && (selectedSoup === null || selectedSalad === null)) {
        message = "Выберите главное блюдо";
    }

    if (message !== "") {
        event.preventDefault();
        showNotification(message);
    }
});

loadDishes();
