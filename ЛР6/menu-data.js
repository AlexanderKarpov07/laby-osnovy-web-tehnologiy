const menu = [
    {
        keyword: "tomato_soup",
        name: "Томатный суп",
        price: 250,
        category: "soup",
        count: "350 г",
        image: "images/soup1.jpg",
        kind: "veg"
    },
    {
        keyword: "mushroom_soup",
        name: "Грибной крем-суп",
        price: 270,
        category: "soup",
        count: "350 г",
        image: "images/soup2.jpg",
        kind: "veg"
    },
    {
        keyword: "chicken_soup",
        name: "Куриный суп с домашней лапшой",
        price: 230,
        category: "soup",
        count: "350 г",
        image: "images/soup3.jpg",
        kind: "meat"
    },
    {
        keyword: "ramen",
        name: "Рамен с курицей",
        price: 375,
        category: "soup",
        count: "425 г",
        image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=500&h=500&fit=crop",
        kind: "meat"
    },
    {
        keyword: "tom_yam",
        name: "Том ям с креветками",
        price: 650,
        category: "soup",
        count: "500 г",
        image: "https://images.unsplash.com/photo-1555126634-323283e090fa?w=500&h=500&fit=crop",
        kind: "fish"
    },
    {
        keyword: "fish_soup",
        name: "Норвежский рыбный суп",
        price: 360,
        category: "soup",
        count: "330 г",
        image: "https://images.unsplash.com/photo-1547592180-85f173990554?w=500&h=500&fit=crop",
        kind: "fish"
    },
    {
        keyword: "chicken_cutlet",
        name: "Куриная котлета с картофельным пюре",
        price: 380,
        category: "main",
        count: "400 г",
        image: "images/main1.jpg",
        kind: "meat"
    },
    {
        keyword: "lasagna",
        name: "Лазанья",
        price: 420,
        category: "main",
        count: "350 г",
        image: "images/main2.jpg",
        kind: "meat"
    },
    {
        keyword: "fried_potatoes",
        name: "Жареный картофель с грибами",
        price: 320,
        category: "main",
        count: "350 г",
        image: "images/main3.jpg",
        kind: "veg"
    },
    {
        keyword: "mushroom_pasta",
        name: "Паста с грибами",
        price: 340,
        category: "main",
        count: "320 г",
        image: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=500&h=500&fit=crop",
        kind: "veg"
    },
    {
        keyword: "fish_cutlet",
        name: "Рыбная котлета с рисом",
        price: 320,
        category: "main",
        count: "300 г",
        image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=500&h=500&fit=crop",
        kind: "fish"
    },
    {
        keyword: "salmon_vegetables",
        name: "Лосось с овощами",
        price: 490,
        category: "main",
        count: "300 г",
        image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=500&h=500&fit=crop",
        kind: "fish"
    },
    {
        keyword: "tuna_salad",
        name: "Салат с тунцом",
        price: 480,
        category: "salad",
        count: "250 г",
        image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop",
        kind: "fish"
    },
    {
        keyword: "caesar_salad",
        name: "Цезарь с курицей",
        price: 370,
        category: "salad",
        count: "220 г",
        image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&h=500&fit=crop",
        kind: "meat"
    },
    {
        keyword: "greek_salad",
        name: "Греческий салат",
        price: 330,
        category: "salad",
        count: "250 г",
        image: "https://images.unsplash.com/photo-1547592180-85f173990554?w=500&h=500&fit=crop",
        kind: "veg"
    },
    {
        keyword: "caprese",
        name: "Капрезе с моцареллой",
        price: 350,
        category: "salad",
        count: "235 г",
        image: "https://images.unsplash.com/photo-1608897013039-887f21d8c804?w=500&h=500&fit=crop",
        kind: "veg"
    },
    {
        keyword: "fries_ketchup",
        name: "Картофель фри с кетчупом",
        price: 260,
        category: "salad",
        count: "235 г",
        image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500&h=500&fit=crop",
        kind: "veg"
    },
    {
        keyword: "fries_sauce",
        name: "Картофель фри с сырным соусом",
        price: 280,
        category: "salad",
        count: "235 г",
        image: "https://images.unsplash.com/photo-1572441713132-51c75654db73?w=500&h=500&fit=crop",
        kind: "veg"
    },
    {
        keyword: "orange_juice",
        name: "Апельсиновый сок",
        price: 120,
        category: "drink",
        count: "300 мл",
        image: "images/drink1.jpg",
        kind: "cold"
    },
    {
        keyword: "apple_juice",
        name: "Яблочный сок",
        price: 90,
        category: "drink",
        count: "300 мл",
        image: "images/drink2.jpg",
        kind: "cold"
    },
    {
        keyword: "carrot_juice",
        name: "Морковный сок",
        price: 110,
        category: "drink",
        count: "300 мл",
        image: "images/drink3.jpg",
        kind: "cold"
    },
    {
        keyword: "cappuccino",
        name: "Капучино",
        price: 180,
        category: "drink",
        count: "300 мл",
        image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=500&h=500&fit=crop",
        kind: "hot"
    },
    {
        keyword: "green_tea",
        name: "Зелёный чай",
        price: 100,
        category: "drink",
        count: "300 мл",
        image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=500&h=500&fit=crop",
        kind: "hot"
    },
    {
        keyword: "black_tea",
        name: "Чёрный чай",
        price: 90,
        category: "drink",
        count: "300 мл",
        image: "https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?w=500&h=500&fit=crop",
        kind: "hot"
    },
    {
        keyword: "cheesecake",
        name: "Чизкейк",
        price: 240,
        category: "dessert",
        count: "125 г",
        image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=500&h=500&fit=crop",
        kind: "small"
    },
    {
        keyword: "chocolate_cheesecake",
        name: "Шоколадный чизкейк",
        price: 260,
        category: "dessert",
        count: "125 г",
        image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500&h=500&fit=crop",
        kind: "small"
    },
    {
        keyword: "chocolate_cake",
        name: "Шоколадный торт",
        price: 270,
        category: "dessert",
        count: "140 г",
        image: "https://images.unsplash.com/photo-1519869325930-281384150729?w=500&h=500&fit=crop",
        kind: "small"
    },
    {
        keyword: "baklava",
        name: "Пахлава",
        price: 220,
        category: "dessert",
        count: "300 г",
        image: "https://images.unsplash.com/photo-1519915028121-7d3463d20b13?w=500&h=500&fit=crop",
        kind: "medium"
    },
    {
        keyword: "donuts_three",
        name: "Пончики (3 штуки)",
        price: 410,
        category: "dessert",
        count: "350 г",
        image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=500&h=500&fit=crop",
        kind: "medium"
    },
    {
        keyword: "donuts_six",
        name: "Пончики (6 штук)",
        price: 650,
        category: "dessert",
        count: "700 г",
        image: "https://images.unsplash.com/photo-1509474520651-53cf6a80536f?w=500&h=500&fit=crop",
        kind: "large"
    }
];
