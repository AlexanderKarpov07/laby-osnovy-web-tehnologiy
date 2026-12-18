const containers = {
    soup: document.getElementById("soups"),
    main: document.getElementById("main-dishes"),
    salad: document.getElementById("salads"),
    drink: document.getElementById("drinks"),
    dessert: document.getElementById("desserts")
};

function renderDishes() {
    for (const dish of menu) {
        const card = createCard(dish, "Добавить", function() {
            selectDish(card);
        });
        containers[dish.category].appendChild(card);
    }
}

function selectDish(card) {
    const dish = menu.find(function(item) {
        return item.keyword === card.dataset.dish;
    });
    const previous = getSelected(dish.category);
    if (previous) {
        selectedIds = selectedIds.filter(function(id) {
            return id !== previous.id;
        });
    }
    selectedIds.push(dish.id);
    saveCart();
    updateOrder();
}

function updateOrder() {
    for (const card of document.querySelectorAll(".dish")) {
        if (selectedIds.includes(Number(card.dataset.id))) {
            card.classList.add("selected");
        } else {
            card.classList.remove("selected");
        }
    }

    const panel = document.getElementById("checkout-panel");
    const link = document.getElementById("checkout-link");
    panel.hidden = selectedIds.length === 0;
    document.getElementById("panel-total").textContent = getTotal() + "₽";
    const message = getComboError();
    document.getElementById("panel-message").textContent = message;
    if (message === "") {
        link.href = "order.html";
        link.setAttribute("aria-disabled", "false");
        link.removeAttribute("tabindex");
    } else {
        link.removeAttribute("href");
        link.setAttribute("aria-disabled", "true");
        link.tabIndex = -1;
    }
}

for (const filter of document.querySelectorAll(".filters button")) {
    filter.addEventListener("click", function() {
        const group = filter.parentElement;
        const wasActive = filter.classList.contains("active");
        for (const button of group.querySelectorAll("button")) {
            button.classList.remove("active");
            button.setAttribute("aria-pressed", "false");
        }
        if (!wasActive) {
            filter.classList.add("active");
            filter.setAttribute("aria-pressed", "true");
        }
        for (const card of containers[group.dataset.category].querySelectorAll(".dish")) {
            card.hidden = !wasActive && card.dataset.kind !== filter.dataset.kind;
        }
    });
}

async function start() {
    const status = document.getElementById("menu-status");
    const filters = document.querySelectorAll(".filters button");
    for (const filter of filters) {
        filter.disabled = true;
    }
    try {
        await loadDishes();
        renderDishes();
        updateOrder();
        status.hidden = true;
        for (const filter of filters) {
            filter.disabled = false;
        }
    } catch (error) {
        status.textContent = error.message;
    }
}

window.addEventListener("pageshow", function() {
    if (menu.length > 0) {
        readCart();
        updateOrder();
    }
});

start();
