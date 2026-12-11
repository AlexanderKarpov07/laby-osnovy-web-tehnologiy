const form = document.getElementById("order-form");
const time = document.getElementById("delivery-time");
const submit = form.querySelector('button[type="submit"]');
let sending = false;

function renderOrder() {
    const container = document.getElementById("order-cards");
    container.replaceChildren();
    for (const category of categories) {
        const dish = getSelected(category);
        const text = document.getElementById("selected-" + category);
        if (dish) {
            text.textContent = dish.name + " " + dish.price + "₽";
            const card = createCard(dish, "Удалить", function() {
                if (!sending) {
                    selectedIds = selectedIds.filter(function(id) {
                        return id !== dish.id;
                    });
                    saveCart();
                    renderOrder();
                }
            });
            container.appendChild(card);
        } else {
            text.textContent = category === "main" ? "Не выбрано" : "Не выбран";
        }
    }
    document.getElementById("empty-cart").hidden = selectedIds.length !== 0;
    document.getElementById("total-price").textContent = getTotal() + "₽";
}

function updateDelivery() {
    const byTime = form.elements.delivery_type.value === "by_time";
    time.disabled = !byTime;
    time.required = byTime;
}

form.addEventListener("change", updateDelivery);
form.addEventListener("reset", function() {
    setTimeout(updateDelivery, 0);
});

form.addEventListener("submit", async function(event) {
    event.preventDefault();
    if (sending) {
        return;
    }
    const message = getComboError();
    if (message !== "") {
        showNotification(message);
        return;
    }
    updateDelivery();
    if (!form.reportValidity()) {
        return;
    }

    const data = Object.fromEntries(new FormData(form));
    data.subscribe = form.elements.subscribe.checked ? 1 : 0;
    const fields = ["soup_id", "main_course_id", "salad_id", "drink_id", "dessert_id"];
    for (let i = 0; i < categories.length; i++) {
        const dish = getSelected(categories[i]);
        if (dish) {
            data[fields[i]] = dish.id;
        }
    }

    sending = true;
    submit.disabled = true;
    for (const button of document.querySelectorAll("#order-cards button")) {
        button.disabled = true;
    }
    try {
        const response = await fetch("labs/api/orders?api_key=" + apiKey, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(data)
        });
        const result = await response.json();
        if (!response.ok || result.error || !Number.isInteger(result.id)) {
            throw new Error(result.error || "Не удалось оформить заказ");
        }
        selectedIds = [];
        saveCart();
        renderOrder();
        form.reset();
        showNotification("Заказ успешно оформлен. Номер заказа: " + result.id);
    } catch (error) {
        showNotification("Ошибка оформления заказа. " + error.message + ". Выбор сохранён.");
    } finally {
        sending = false;
        submit.disabled = false;
        for (const button of document.querySelectorAll("#order-cards button")) {
            button.disabled = false;
        }
    }
});

async function start() {
    const status = document.getElementById("menu-status");
    submit.disabled = true;
    updateDelivery();
    try {
        await loadDishes();
        renderOrder();
        status.hidden = true;
        submit.disabled = false;
    } catch (error) {
        status.textContent = error.message;
    }
}

window.addEventListener("pageshow", function() {
    if (menu.length > 0 && !sending) {
        readCart();
        renderOrder();
    }
});

start();
