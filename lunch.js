let selectedSoup = null;
let selectedMain = null;
let selectedDrink = null;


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

    if (dish.category === "drink") {
        document.getElementById("drinks").appendChild(card);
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

    if (dish.category === "drink") {
        selectedDrink = dish;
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

        document.getElementById("selected-soup").textContent =
            selectedSoup.name + " " + selectedSoup.price + "₽";

        document.getElementById("order-soup").value =
            selectedSoup.keyword;

        total = total + selectedSoup.price;

    } else {

        document.getElementById("selected-soup").textContent =
            "Блюдо не выбрано";

        document.getElementById("order-soup").value = "";
    }


    if (selectedMain !== null) {

        document.getElementById("selected-main").textContent =
            selectedMain.name + " " + selectedMain.price + "₽";

        document.getElementById("order-main").value =
            selectedMain.keyword;

        total = total + selectedMain.price;

    } else {

        document.getElementById("selected-main").textContent =
            "Блюдо не выбрано";

        document.getElementById("order-main").value = "";
    }


    if (selectedDrink !== null) {

        document.getElementById("selected-drink").textContent =
            selectedDrink.name + " " + selectedDrink.price + "₽";

        document.getElementById("order-drink").value =
            selectedDrink.keyword;

        total = total + selectedDrink.price;

    } else {

        document.getElementById("selected-drink").textContent =
            "Напиток не выбран";

        document.getElementById("order-drink").value = "";
    }



    document.getElementById("total-price").textContent =
        total + "₽";


    if (selectedSoup === null &&
        selectedMain === null &&
        selectedDrink === null) {

        document.getElementById("empty-order").hidden = false;

        document.getElementById("order-details").hidden = true;

    } else {

        document.getElementById("empty-order").hidden = true;

        document.getElementById("order-details").hidden = false;
    }
}


document.getElementById("order-form").addEventListener("reset", function() {

    selectedSoup = null;
    selectedMain = null;
    selectedDrink = null;

    const cards = document.querySelectorAll(".dish.selected");

    for (const card of cards) {
        card.classList.remove("selected");
    }

    updateOrder();
});


updateOrder();
