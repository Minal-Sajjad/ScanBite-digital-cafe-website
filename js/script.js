
/* =====================================
   SCANBITE - DIGITAL CAFE WEBSITE
   ===================================== */

/* IMAGE PATH */

const IMAGE_PATH = "images/";

function getImage(filename) {
    return IMAGE_PATH + filename;
}

/* MENU DATA */

const MENU = {
    "Hot Drinks": {
        image: "karak-chai.jpg",
        items: [
            ["Karak Chai",150], ["Kashmiri Chai",250],
            ["Green Tea",180], ["Cappuccino",450],
            ["Latte",500], ["Hot Chocolate",480]
        ]
    },
    "Cold Drinks": {
        image: "iced-coffee.jpg",
        items: [
            ["Iced Coffee",480], ["Cold Coffee",500],
            ["Mint Margarita",300], ["Mango Shake",350],
            ["Oreo Shake",450], ["Lemonade",250]
        ]
    },
    "Breakfast": {
        image: "halwa-puri.jpg",
        items: [
            ["Halwa Puri",400], ["Omelette Paratha",350],
            ["Pancakes",500]
        ]
    },
    "Snacks": {
        image: "fries.jpg",
        items: [
            ["Fries",300], ["Loaded Fries",550],
            ["Nuggets",450], ["Chicken Wings",600]
        ]
    },
    "Burgers & Sandwiches": {
        image: "zinger-burger.jpg",
        items: [
            ["Zinger Burger",650], ["Beef Burger",750],
            ["Club Sandwich",700], ["Chicken Sandwich",600]
        ]
    },
    "Pizza & Pasta": {
        image: "fajita-pizza.jpg",
        items: [
            ["Fajita Pizza",1100], ["Tikka Pizza",1100],
            ["Alfredo Pasta",850]
        ]
    },
    "Desserts": {
        image: "brownie.jpg",
        items: [
            ["Brownie",350], ["Cheesecake",550],
            ["Gulab Jamun",250], ["Ice Cream",300]
        ]
    }
};

const DEALS = [
    ["Chai + Sandwich",699],
    ["Burger + Fries + Drink",1199],
    ["Pizza + 2 Drinks",1499]
];

/* FOOD IMAGE MAPPING */

function foodImage(name) {
    const images = {
        "Karak Chai":"karak-chai.jpg",
        "Kashmiri Chai":"kashmiri-chai.jpg",
        "Green Tea":"green-tea.jpg",
        "Cappuccino":"cappuccino.jpg",
        "Latte":"latte.jpg",
        "Hot Chocolate":"hot-chocolate.jpg",

        "Iced Coffee":"iced-coffee.jpg",
        "Cold Coffee":"cold-coffee.jpg",
        "Mint Margarita":"mint-margarita.jpg",
        "Mango Shake":"mango-shake.jpg",
        "Oreo Shake":"oreo-shake.jpg",
        "Lemonade":"lemonade.jpg",

        "Halwa Puri":"halwa-puri.jpg",
        "Omelette Paratha":"omelette-paratha.jpg",
        "Pancakes":"pancakes.jpg",

        "Fries":"fries.jpg",
        "Loaded Fries":"loaded-fries.jpg",
        "Nuggets":"nuggets.jpg",
        "Chicken Wings":"chicken-wings.jpg",

        "Zinger Burger":"zinger-burger.jpg",
        "Beef Burger":"beef-burger.jpg",
        "Club Sandwich":"club-sandwich.jpg",
        "Chicken Sandwich":"chicken-sandwich.jpg",

        "Fajita Pizza":"fajita-pizza.jpg",
        "Tikka Pizza":"tikka-pizza.jpg",
        "Alfredo Pasta":"alfredo-pasta.jpg",

        "Brownie":"brownie.jpg",
        "Cheesecake":"cheesecake.jpg",
        "Gulab Jamun":"gulab-jamun.jpg",
        "Ice Cream":"ice-cream.jpg"
    };

    return images[name] || "hero.jpg";
}

const DEAL_IMAGES = {
    "Chai + Sandwich":"deal-chai-sandwich.jpg",
    "Burger + Fries + Drink":"deal-burger-fries-drink.jpg",
    "Pizza + 2 Drinks":"deal-pizza-2-drinks.jpg"
};

/* BASIC FUNCTIONS */

const $ = selector => document.querySelector(selector);

const read = (key,fallback) => {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
};

const save = (key,value) => {
    localStorage.setItem(key,JSON.stringify(value));
};

const money = amount =>
    "Rs. " + Number(amount).toLocaleString("en-PK");

const escapeHTML = value =>
    String(value).replace(/[&<>"']/g,char => ({
        "&":"&amp;",
        "<":"&lt;",
        ">":"&gt;",
        '"':"&quot;",
        "'":"&#39;"
    })[char]);

function notify(message) {
    let toast = $("#toast");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toast";
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.style.display = "block";

    clearTimeout(window.toastTimer);

    window.toastTimer = setTimeout(() => {
        toast.style.display = "none";
    },2500);
}

/* CART FUNCTIONS */

function getCart() {
    return read("scanbite_cart",[]);
}

function getTotal(cart) {
    return cart.reduce((sum,item) =>
        sum + Number(item.price) * Number(item.qty),0
    );
}

function getFood(name) {
    for (const [category,data] of Object.entries(MENU)) {
        const item = data.items.find(food => food[0] === name);

        if (item) {
            return {
                name:item[0],
                price:item[1],
                category,
                image:foodImage(item[0])
            };
        }
    }

    const deal = DEALS.find(item => item[0] === name);

    if (deal) {
        return {
            name:deal[0],
            price:deal[1],
            category:"Deals",
            image:DEAL_IMAGES[deal[0]]
        };
    }

    return null;
}

function addToCart(name,price,image) {
    const cart = getCart();

    const existing = cart.find(item =>
        item.name === name && item.price === price
    );

    if (existing) {
        existing.qty++;
    } else {
        cart.push({name,price,image,qty:1});
    }

    save("scanbite_cart",cart);
    updateCartCount();
    notify(name + " added to your cart!");
}

function updateCartCount() {
    const count = $("#cartCount");

    if (count) {
        count.textContent = getCart().reduce(
            (sum,item) => sum + item.qty,0
        );
    }
}

function updateQuantity(index,change) {
    const cart = getCart();

    if (!cart[index]) return;

    cart[index].qty += change;

    if (cart[index].qty <= 0) {
        cart.splice(index,1);
    }

    save("scanbite_cart",cart);
    showCart();
}

/* HEADER AND FOOTER */

function createLayout(title,content,activePage) {
    document.title = title + " | ScanBite";

    document.body.innerHTML = `
        <header>
            <a class="logo" href="index.html">ScanBite</a>

            <nav>
                <a href="login.html">Login</a>
                <a href="index.html">Home</a>
                <a href="menu.html">Menu</a>
                <a href="deals.html">Deals</a>
                <a href="scan.html">Table</a>
                <a href="cart.html">Cart (<span id="cartCount">0</span>)</a>
                <a href="status.html">Track Order</a>
                <a href="history.html">History</a>
                <a href="about.html">Help</a>
            </nav>
        </header>

        <main>${content}</main>

        <footer>
            <h2>ScanBite</h2>
            <p>Scan. Order. Enjoy.</p>
            <p>Fresh food, beautiful moments.</p>
            <p>© 2026 ScanBite Cafe. All rights reserved.</p>
        </footer>

        <div id="toast" role="status"></div>
    `;

    document.querySelectorAll("nav a").forEach(link => {
        if (link.getAttribute("href") === activePage + ".html") {
            link.classList.add("active");
        }
    });

    updateCartCount();
}

/* IMAGE ERROR HANDLING */

function imageHTML(filename,alt,className="") {
    return `
        <img
            src="${getImage(escapeHTML(filename))}"
            alt="${escapeHTML(alt)}"
            class="${className}"
            loading="lazy"
            onerror="this.onerror=null;this.src='${getImage("hero.jpg")}'"
        >
    `;
}

/* FOOD CARDS */

function foodCard(name,price,image) {
    const safeName = escapeHTML(name);

    return `
        <article class="card">
            ${imageHTML(image,name)}

            <div class="card-content">
                <h3>${safeName}</h3>
                <p class="price">${money(price)}</p>

                <a class="btn alt"
                   href="item.html?item=${encodeURIComponent(name)}">
                    View Details
                </a>

                <button class="btn"
                    onclick='addToCart(
                        ${JSON.stringify(name)},
                        ${price},
                        ${JSON.stringify(image)}
                    )'>
                    Add to Cart
                </button>
            </div>
        </article>
    `;
}

function showFoodItems(items) {
    return items.map(item => {
        const food = getFood(item[0]);

        return foodCard(item[0],item[1],food.image);
    }).join("");
}

/* LOGIN PAGE */

function loginPage() {
    document.title = "Login | ScanBite";

    document.body.innerHTML = `
        <section class="auth-page">

            <div class="auth-image">
                <div class="auth-image-content">
                    <a href="login.html" class="logo">ScanBite</a>
                    <h1>Good Food.<br>Great Moments.</h1>
                    <p>Discover delicious flavours and enjoy a beautiful digital cafe experience.</p>
                    <span>SCAN. ORDER. ENJOY.</span>
                </div>
            </div>

            <div class="auth-content">
                <form id="loginForm">
                    <p class="auth-small">WELCOME TO SCANBITE</p>
                    <h1>Welcome Back!</h1>
                    <p class="auth-description">Login to continue your cafe experience.</p>

                    <label for="email">Email Address</label>
                    <input type="email" id="email" placeholder="Enter your email" required>

                    <label for="password">Password</label>
                    <input type="password" id="password" placeholder="Enter your password" minlength="6" required>

                    <button class="btn auth-submit" type="submit">Login / Create Account</button>

                    <div class="auth-divider"><span>OR</span></div>

                    <button class="btn alt guest-btn" type="button" id="guest">
                        Continue as Guest
                    </button>

                    <p class="auth-note">New to ScanBite? Enter your details to continue.</p>
                </form>
            </div>

        </section>

        <div id="toast" role="status"></div>
    `;

    $("#loginForm").addEventListener("submit",event => {
        event.preventDefault();

        sessionStorage.setItem("scanbite_user",$("#email").value.trim());
        sessionStorage.setItem("scanbite_logged_in","yes");

        location.href = "index.html";
    });

    $("#guest").addEventListener("click",() => {
        sessionStorage.setItem("scanbite_user","Guest");
        sessionStorage.setItem("scanbite_logged_in","yes");

        location.href = "index.html";
    });
}

/* HOME PAGE */

function homePage() {
    const popular = [
        ["Cappuccino",450],
        ["Zinger Burger",650],
        ["Loaded Fries",550],
        ["Cheesecake",550]
    ];

    createLayout("Home",`
        <section class="hero">
            <p>WELCOME TO SCANBITE CAFE</p>
            <h1>Scan. Order. Enjoy.</h1>
            <p>Discover delicious flavours and order your favourite food directly from your table.</p>

            <div class="hero-buttons">
                <a class="btn" href="scan.html">Order Now</a>
                <a class="btn alt" href="menu.html">Explore Menu</a>
            </div>
        </section>

        <h2>Our Categories</h2>

        <div class="grid">
            ${Object.entries(MENU).map(([name,data]) => `
                <a href="menu.html" class="category">
                    ${imageHTML(data.image,name)}
                    <h3>${escapeHTML(name)}</h3>
                </a>
            `).join("")}
        </div>

        <h2>Popular Favourites</h2>
        <div class="grid">${showFoodItems(popular)}</div>

        <h2>Special Deals</h2>
        <div class="grid">${showFoodItems(DEALS)}</div>
    `,"index");
}

/* TABLE SELECTION */

function scanPage() {
    createLayout("Select Table",`
        <h1>Select Your Table</h1>

        <div class="box">
            <h2>Welcome to ScanBite</h2>
            <p>Select your table number to start ordering.</p>

            <form id="tableForm">
                <label for="table">Table Number</label>

                <select id="table" required>
                    <option value="">Choose your table</option>
                    ${Array.from({length:12},(_,i) =>
                        `<option value="${i+1}">Table ${i+1}</option>`
                    ).join("")}
                </select>

                <button class="btn">Continue to Menu</button>
            </form>
        </div>
    `,"scan");

    $("#tableForm").addEventListener("submit",event => {
        event.preventDefault();
        save("scanbite_table",$("#table").value);
        location.href = "menu.html";
    });
}

/* MENU PAGE */

function menuPage() {
    createLayout("Our Menu",`
        <h1>Explore Our Menu</h1>
        <p>Freshly prepared favourites for every craving.</p>

        <label for="foodSearch">Search Food</label>
        <input type="search" id="foodSearch" placeholder="Search your favourite food...">

        <label for="foodCategory">Choose Category</label>
        <select id="foodCategory">
            <option value="All">All Categories</option>
            ${Object.keys(MENU).map(name =>
                `<option value="${escapeHTML(name)}">${escapeHTML(name)}</option>`
            ).join("")}
        </select>

        <div class="grid" id="foodGrid"></div>
    `,"menu");

    function renderMenu() {
        const query = $("#foodSearch").value.toLowerCase();
        const category = $("#foodCategory").value;

        let results = [];

        Object.entries(MENU).forEach(([name,data]) => {
            if (category !== "All" && category !== name) return;

            data.items.forEach(item => {
                if (item[0].toLowerCase().includes(query)) {
                    results.push({
                        name:item[0],
                        price:item[1],
                        image:foodImage(item[0])
                    });
                }
            });
        });

        $("#foodGrid").innerHTML = results.length
            ? results.map(item => foodCard(item.name,item.price,item.image)).join("")
            : "<p>No food found. Try another search.</p>";
    }

    $("#foodSearch").addEventListener("input",renderMenu);
    $("#foodCategory").addEventListener("change",renderMenu);

    renderMenu();
}

/* ITEM DETAILS */

function itemPage() {
    const name = new URLSearchParams(location.search).get("item");
    const food = getFood(name) || getFood("Cappuccino");

    createLayout("Food Details",`
        <h1>Customize Your Food</h1>

        <div class="box item-details">
            ${imageHTML(food.image,food.name)}

            <h2>${escapeHTML(food.name)}</h2>
            <p class="price">${money(food.price)}</p>

            <form id="itemForm">
                <label for="quantity">Quantity</label>
                <input type="number" id="quantity" min="1" max="20" value="1" required>

                <label for="instructions">Special Instructions</label>
                <textarea id="instructions" maxlength="100" placeholder="Less sugar, extra cheese..."></textarea>

                <button class="btn">Add to Cart</button>
            </form>
        </div>
    `,"item");

    $("#itemForm").addEventListener("submit",event => {
        event.preventDefault();

        const qty = Number($("#quantity").value);
        const note = $("#instructions").value.trim();

        if (qty < 1 || qty > 20) return;

        const cartName = note ? food.name + " (" + note + ")" : food.name;
        const cart = getCart();

        const existing = cart.find(item =>
            item.name === cartName && item.price === food.price
        );

        if (existing) {
            existing.qty += qty;
        } else {
            cart.push({
                name:cartName,
                price:food.price,
                image:food.image,
                qty
            });
        }

        save("scanbite_cart",cart);
        updateCartCount();
        notify("Item added successfully!");
    });
}

/* DEALS PAGE */

function dealsPage() {
    createLayout("Special Deals",`
        <h1>Special Cafe Deals</h1>
        <p>Enjoy more flavours with our special combos.</p>
        <div class="grid">${showFoodItems(DEALS)}</div>
    `,"deals");
}

/* CART PAGE */

function showCart() {
    const cart = getCart();

    createLayout("Shopping Cart",`
        <h1>Your Shopping Cart</h1>

        <div id="cartItems">
            ${cart.length ? cart.map((item,index) => `
                <div class="cart-item">
                    ${imageHTML(item.image || "hero.jpg",item.name)}

                    <div class="cart-item-info">
                        <h3>${escapeHTML(item.name)}</h3>
                        <p class="price">${money(item.price * item.qty)}</p>
                        <p>Quantity: ${item.qty}</p>

                        <button class="btn alt" onclick="updateQuantity(${index},-1)">−</button>
                        <button class="btn alt" onclick="updateQuantity(${index},1)">+</button>
                        <button class="btn" onclick="updateQuantity(${index},-${item.qty})">Remove</button>
                    </div>
                </div>
            `).join("") : `
                <div class="box">
                    <p>Your cart is empty.</p>
                    <a class="btn" href="menu.html">Explore Menu</a>
                </div>
            `}
        </div>

        ${cart.length ? `
            <div class="cart-total">
                <h2>Total: ${money(getTotal(cart))}</h2>
                <a class="btn" href="checkout.html">Proceed to Checkout</a>
            </div>
        ` : ""}
    `,"cart");
}

/* CHECKOUT PAGE */

function checkoutPage() {
    const cart = getCart();

    if (!cart.length) {
        createLayout("Checkout",`
            <h1>Checkout</h1>
            <div class="box">
                <p>Your cart is empty. Add items before checkout.</p>
                <a class="btn" href="menu.html">Explore Menu</a>
            </div>
        `,"checkout");
        return;
    }

    createLayout("Checkout",`
        <h1>Complete Your Order</h1>

        <div class="box">
            <h2>Order Summary</h2>

            ${cart.map(item => `
                <div class="summary-row">
                    <p>${escapeHTML(item.name)} × ${item.qty}</p>
                    <p>${money(item.price * item.qty)}</p>
                </div>
            `).join("")}

            <h2>Total: ${money(getTotal(cart))}</h2>
        </div>

        <form id="checkoutForm">
            <label for="customerName">Your Name</label>
            <input type="text" id="customerName" maxlength="60" required>

            <label for="payment">Payment Method</label>
            <select id="payment">
                <option>Cash at Table</option>
                <option>Card (Demo)</option>
                <option>Mobile Wallet (Demo)</option>
            </select>

            <button class="btn">Place My Order</button>
        </form>
    `,"checkout");

    $("#checkoutForm").addEventListener("submit",event => {
        event.preventDefault();

        if (!read("scanbite_table",null)) {
            notify("Please select your table first.");
            return;
        }

        const orders = read("scanbite_orders",[]);

        const order = {
            id:"SB" + Date.now(),
            name:$("#customerName").value.trim(),
            table:read("scanbite_table",""),
            payment:$("#payment").value,
            items:cart,
            total:getTotal(cart),
            time:Date.now()
        };

        orders.unshift(order);

        save("scanbite_orders",orders);
        save("scanbite_cart",[]);

        location.href = "status.html";
    });
}

/* ORDER STATUS */

function statusPage() {
    const orders = read("scanbite_orders",[]);
    const order = orders[0];

    createLayout("Track Order",`
        <h1>Track Your Order</h1>

        ${order ? `
            <div class="box">
                <h2>Order ${escapeHTML(order.id)}</h2>
                <p>Table: ${escapeHTML(order.table)}</p>
                <p>Total: ${money(order.total)}</p>
                <p>Payment: ${escapeHTML(order.payment)}</p>

                <h2>Order Progress</h2>

                <ol class="steps">
                    <li class="done">✓ Order Received</li>
                    <li class="done">✓ Preparing Your Food</li>
                    <li>Waiting for Ready Status</li>
                </ol>

                <p>Demo order tracking: Status is simulated.</p>
            </div>
        ` : `
            <div class="box">
                <p>No order found yet.</p>
                <a class="btn" href="menu.html">Order Now</a>
            </div>
        `}

        <button class="btn alt" id="waiter">Call Waiter</button>
    `,"status");

    $("#waiter").addEventListener("click",() => {
        notify("Waiter request sent (Demo).");
    });
}

/* ORDER HISTORY */

function historyPage() {
    const orders = read("scanbite_orders",[]);

    createLayout("Order History",`
        <h1>Your Order History</h1>

        <div class="grid">
            ${orders.length ? orders.map(order => `
                <div class="card">
                    <div class="card-content">
                        <h3>${escapeHTML(order.id)}</h3>
                        <p>${new Date(order.time).toLocaleString()}</p>
                        <p>${order.items.map(item =>
                            escapeHTML(item.name) + " × " + item.qty
                        ).join(", ")}</p>
                        <p class="price">${money(order.total)}</p>
                    </div>
                </div>
            `).join("") : "<p>No previous orders.</p>"}
        </div>

        <div class="box">
            <h2>Rate Your Experience</h2>

            <form id="ratingForm">
                <label for="rating">Your Rating</label>

                <select id="rating" required>
                    <option value="">Select Rating</option>
                    <option>Excellent</option>
                    <option>Very Good</option>
                    <option>Good</option>
                    <option>Average</option>
                </select>

                <button class="btn">Submit Rating</button>
            </form>
        </div>
    `,"history");

    $("#ratingForm").addEventListener("submit",event => {
        event.preventDefault();

        const ratings = read("scanbite_ratings",[]);
        ratings.push({
            rating:$("#rating").value,
            time:Date.now()
        });

        save("scanbite_ratings",ratings);
        notify("Thank you for your feedback!");
        event.target.reset();
    });
}

/* ABOUT PAGE */

function aboutPage() {
    createLayout("About ScanBite",`
        <h1>About ScanBite</h1>

        <div class="box">
            <h2>Scan. Order. Enjoy.</h2>
            <p>ScanBite is a digital cafe ordering experience designed to make ordering simple and convenient.</p>

            <h2>How It Works</h2>

            <ol class="steps">
                <li>Select your table.</li>
                <li>Explore your food menu.</li>
                <li>Add your favourite items to cart.</li>
                <li>Complete checkout.</li>
                <li>Track your order.</li>
            </ol>
        </div>

        <div class="box">
            <h2>Contact & Help</h2>

            <form id="contactForm">
                <label for="contactName">Your Name</label>
                <input id="contactName" required>

                <label for="message">Your Message</label>
                <textarea id="message" required></textarea>

                <button class="btn">Send Message</button>
            </form>
        </div>
    `,"about");

    $("#contactForm").addEventListener("submit",event => {
        event.preventDefault();
        notify("Message received (Demo).");
        event.target.reset();
    });
}

/* PAGE ROUTER */

const currentPage = location.pathname
    .split("/")
    .pop()
    .replace(".html","") || "index";

const pages = {
    index:homePage,
    login:loginPage,
    scan:scanPage,
    menu:menuPage,
    item:itemPage,
    deals:dealsPage,
    cart:showCart,
    checkout:checkoutPage,
    status:statusPage,
    history:historyPage,
    about:aboutPage
};

/* LOGIN MUST OPEN FIRST */

if (
    currentPage === "index" &&
    sessionStorage.getItem("scanbite_logged_in") !== "yes"
) {
    location.replace("login.html");
} else {
    (pages[currentPage] || homePage)();
}
