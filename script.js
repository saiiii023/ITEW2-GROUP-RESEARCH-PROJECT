/* ================================
   SHOPEASE SHARED SCRIPT
   ================================ */

const STORAGE_KEYS = {
    USERS: "users",
    CURRENT_USER: "currentUser",
    PRODUCTS: "products",
    FULL_CART: "fullCart",
    SELECTED_PRODUCT: "selectedProduct",
    CHECKOUT_ITEMS: "checkoutItems",
    USER_INFO: "userInfo",
    USER_CARD_INFO: "userCardInfo",
    USER_ORDERS: "userOrders"
};

const SHIPPING_FEE = 36;

const DEFAULT_PRODUCTS = [
    {
        name: "Modern Black Jacket",
        price: 200,
        stock: 10,
        category: "Clothing",
        description: "A stylish modern jacket perfect for casual and streetwear looks.",
        image: "images/black jacket.webp"
    },
    {
        name: "Women Classy Off Shoulder",
        price: 395,
        stock: 15,
        category: "Clothing",
        description: "Elegant off-shoulder top for a classy and confident outfit.",
        image: "images/off shoulder.jpg"
    },
    {
        name: "Women Long Sleeve Top",
        price: 189,
        stock: 20,
        category: "Clothing",
        description: "Comfortable long sleeve top that works well for daily wear.",
        image: "images/long sleeve top.jpg"
    },
    {
        name: "Oversized Cotton Tee",
        price: 350,
        stock: 12,
        category: "Clothing",
        description: "Soft oversized cotton tee with a relaxed and trendy fit.",
        image: "images/oversized tee.jpg"
    },
    {
        name: "Formal Polo for Women",
        price: 450,
        stock: 8,
        category: "Clothing",
        description: "Clean and polished polo shirt great for smart casual styling.",
        image: "images/formal polo.jpg"
    },
    {
        name: "Wireless Earbuds",
        price: 799,
        stock: 18,
        category: "Electronics",
        description: "Portable wireless earbuds with clear sound and comfortable fit.",
        image: "images/earbuds.jpg"
    },
    {
        name: "Mini Bluetooth Speaker",
        price: 650,
        stock: 12,
        category: "Electronics",
        description: "Compact speaker with quality sound for music on the go.",
        image: "images/bluetooth speaker.jpg"
    },
    {
        name: "Smart Watch",
        price: 1499,
        stock: 10,
        category: "Electronics",
        description: "Track time, fitness, and notifications with this sleek smartwatch.",
        image: "images/smart watch.jpg"
    },
    {
        name: "Gaming Mouse",
        price: 550,
        stock: 20,
        category: "Electronics",
        description: "Responsive gaming mouse designed for comfort and precision.",
        image: "images/gaming mouse.jpg"
    },
    {
        name: "Mechanical Keyboard",
        price: 1299,
        stock: 9,
        category: "Electronics",
        description: "Tactile mechanical keyboard ideal for gaming and productivity.",
        image: "images/mechanical keyboard.jpg"
    },
    {
        name: "1080p Webcam",
        price: 899,
        stock: 14,
        category: "Electronics",
        description: "Sharp full HD webcam for online classes, work, and streaming.",
        image: "images/webcam.jpg"
    },
    {
        name: "Portable Power Bank",
        price: 699,
        stock: 25,
        category: "Electronics",
        description: "Reliable power bank for charging your devices anywhere.",
        image: "images/powerbank.jpg"
    },
    {
        name: "USB Headset",
        price: 850,
        stock: 16,
        category: "Electronics",
        description: "Comfortable headset with clear microphone audio for calls and gaming.",
        image: "images/usb headset.jpg"
    },
    {
        name: "LED Desk Lamp",
        price: 480,
        stock: 13,
        category: "Electronics",
        description: "Modern LED desk lamp with adjustable brightness for study sessions.",
        image: "images/led desk lamp.jpg"
    },
    {
        name: "Tablet Stand",
        price: 299,
        stock: 22,
        category: "Electronics",
        description: "Durable stand for tablets and phones, perfect for work and viewing.",
        image: "images/tablet stand.jpg"
    }
];

/* ================================
   BASIC HELPERS
   ================================ */

function getData(key, fallback) {
    return JSON.parse(localStorage.getItem(key)) || fallback;
}

function setData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function ensureProducts() {
    const savedProducts = getData(STORAGE_KEYS.PRODUCTS, null);
    if (!savedProducts || !savedProducts.length) {
        setData(STORAGE_KEYS.PRODUCTS, DEFAULT_PRODUCTS);
    }
}

function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
        toast.classList.remove("show");
    }, 2200);
}

function formatPeso(amount) {
    return `₱${Number(amount).toLocaleString()}`;
}

function createOrderId() {
    return `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
}

function getCurrentUser() {
    return getData(STORAGE_KEYS.CURRENT_USER, null);
}

function requireLogin() {
    const user = getCurrentUser();
    if (!user) {
        alert("Please login first.");
        window.location.href = "register.html";
        return null;
    }
    return user;
}

function requireAdmin() {
    const user = requireLogin();
    if (!user) return null;

    if (user.role !== "admin") {
        alert("Admin access only.");
        window.location.href = "index.html";
        return null;
    }

    return user;
}

function updateCartBadge() {
    const badge = document.getElementById("cartBadge");
    if (!badge) return;

    const cart = getData(STORAGE_KEYS.FULL_CART, []);
    const totalQty = cart.reduce((sum, item) => sum + Number(item.qty || 0), 0);
    badge.textContent = totalQty;
}

function clearInputErrorOnType(form) {
    if (!form) return;

    const elements = form.querySelectorAll("input, select, textarea");
    elements.forEach((element) => {
        element.addEventListener("input", () => element.classList.remove("input-error"));
        element.addEventListener("change", () => element.classList.remove("input-error"));
    });
}

function validateRequiredFields(fields) {
    let isValid = true;

    fields.forEach((field) => {
        if (!field.value.trim()) {
            field.classList.add("input-error");
            isValid = false;
        } else {
            field.classList.remove("input-error");
        }
    });

    return isValid;
}

/* ================================
   AUTH PAGE
   ================================ */

function initAuthPage() {
    const signupForm = document.getElementById("signupForm");
    const loginForm = document.getElementById("loginForm");
    const registerCard = document.getElementById("registerCard");
    const loginCard = document.getElementById("loginCard");
    const showRegisterBtn = document.getElementById("showRegisterBtn");
    const showLoginBtn = document.getElementById("showLoginBtn");

    if (!signupForm || !loginForm) return;

    function switchToRegister() {
        registerCard.classList.remove("hidden");
        loginCard.classList.add("hidden");
        showRegisterBtn.classList.add("active");
        showLoginBtn.classList.remove("active");
    }

    function switchToLogin() {
        loginCard.classList.remove("hidden");
        registerCard.classList.add("hidden");
        showLoginBtn.classList.add("active");
        showRegisterBtn.classList.remove("active");
    }

    showRegisterBtn.addEventListener("click", switchToRegister);
    showLoginBtn.addEventListener("click", switchToLogin);

    document.querySelectorAll(".toggle-password").forEach((button) => {
        button.addEventListener("click", () => {
            const targetId = button.dataset.target;
            const input = document.getElementById(targetId);
            const icon = button.querySelector("i");

            if (!input) return;

            input.type = input.type === "password" ? "text" : "password";
            icon.classList.toggle("fa-eye");
            icon.classList.toggle("fa-eye-slash");
        });
    });

    signupForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const regName = document.getElementById("regName").value.trim();
        const regLast = document.getElementById("regLast").value.trim();
        const regBday = document.getElementById("regBday").value;
        const regEmail = document.getElementById("regEmail").value.trim();
        const regPhone = document.getElementById("regPhone").value.trim();
        const regRole = document.getElementById("regRole").value;
        const regPass = document.getElementById("regPass").value;

        if (!regName || !regLast || !regBday || !regEmail || !regPhone || !regRole || !regPass) {
            alert("Please complete all registration fields.");
            return;
        }

        const fullName = `${regName} ${regLast}`;
        const users = getData(STORAGE_KEYS.USERS, []);

        const existingUser = users.find(
            (user) => user.fullName?.toLowerCase() === fullName.toLowerCase()
        );

        if (existingUser) {
            alert("User already exists. Please login.");
            switchToLogin();
            document.getElementById("logUser").value = existingUser.fullName || "";
            document.getElementById("logRole").value = existingUser.role || "";
            return;
        }

        const newUser = {
            id: Date.now(),
            fullName: fullName,
            bday: regBday,
            email: regEmail,
            phone: regPhone,
            role: regRole,
            password: regPass
        };

        users.push(newUser);
        setData(STORAGE_KEYS.USERS, users);
        setData(STORAGE_KEYS.CURRENT_USER, newUser);

        alert("Registration successful!");

        if (newUser.role === "admin") {
            window.location.href = "admin.html";
        } else {
            window.location.href = "index.html";
        }
    });

    loginForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const logUser = document.getElementById("logUser").value.trim();
        const logRole = document.getElementById("logRole").value;
        const logPass = document.getElementById("logPass").value;

        if (!logUser || !logRole || !logPass) {
            alert("Please complete all login fields.");
            return;
        }

        const users = getData(STORAGE_KEYS.USERS, []);

        const foundUser = users.find(
            (user) =>
                user.fullName?.toLowerCase() === logUser.toLowerCase() &&
                user.role === logRole &&
                user.password === logPass
        );

        if (!foundUser) {
            alert("Invalid login credentials.");
            return;
        }

        setData(STORAGE_KEYS.CURRENT_USER, foundUser);
        alert("Login successful!");

        if (foundUser.role === "admin") {
            window.location.href = "admin.html";
        } else {
            window.location.href = "index.html";
        }
    });
}

/* ================================
   HOME PAGE
   ================================ */

function initHomePage() {
    requireLogin();
    ensureProducts();
    updateCartBadge();

    const productGrid = document.getElementById("productGrid");
    const searchInput = document.getElementById("searchInput");
    const categoryButtons = document.querySelectorAll(".chip");

    if (!productGrid) return;

    let currentCategory = "All";
    let currentSearch = "";

    function getProducts() {
        return getData(STORAGE_KEYS.PRODUCTS, DEFAULT_PRODUCTS);
    }

    function renderProducts() {
        const products = getProducts();

        const filtered = products.filter((product) => {
            const matchesCategory =
                currentCategory === "All" || product.category === currentCategory;

            const matchesSearch =
                product.name.toLowerCase().includes(currentSearch.toLowerCase()) ||
                (product.description || "").toLowerCase().includes(currentSearch.toLowerCase());

            return matchesCategory && matchesSearch;
        });

        if (!filtered.length) {
            productGrid.innerHTML = `
                <div class="empty-state">
                    <p>No products found.</p>
                </div>
            `;
            return;
        }

        productGrid.innerHTML = filtered
            .map((product) => {
                const originalIndex = products.findIndex((item) => item.name === product.name);

                return `
                    <article class="product-card">
                        <div class="product-image-wrap">
                            <img src="${product.image || "images/logo.png"}" alt="${product.name}" />
                        </div>
                        <div class="product-card-body">
                            <span class="product-category">${product.category}</span>
                            <h3 class="product-name">${product.name}</h3>
                            <p class="product-price">${formatPeso(product.price)}</p>
                            <div class="product-actions">
                                <button class="btn btn-primary" type="button" onclick="addToCartByIndex(${originalIndex})">Add to Cart</button>
                                <button class="btn btn-secondary" type="button" onclick="viewProductByIndex(${originalIndex})">View</button>
                            </div>
                        </div>
                    </article>
                `;
            })
            .join("");
    }

    searchInput?.addEventListener("input", (event) => {
        currentSearch = event.target.value;
        renderProducts();
    });

    categoryButtons.forEach((button) => {
        button.addEventListener("click", () => {
            categoryButtons.forEach((btn) => btn.classList.remove("active"));
            button.classList.add("active");
            currentCategory = button.dataset.category;
            renderProducts();
        });
    });

    window.viewProductByIndex = function (index) {
        const products = getProducts();
        setData(STORAGE_KEYS.SELECTED_PRODUCT, products[index]);
        window.location.href = "productView.html";
    };

    window.addToCartByIndex = function (index) {
        const products = getProducts();
        const product = products[index];
        addItemToCart(product);
    };

    renderProducts();
}

/* ================================
   PRODUCT PAGE
   ================================ */

function initProductPage() {
    requireLogin();
    updateCartBadge();

    const product = getData(STORAGE_KEYS.SELECTED_PRODUCT, null);
    const detailName = document.getElementById("detailName");

    if (!detailName) return;

    const detailImage = document.getElementById("detailImage");
    const detailPrice = document.getElementById("detailPrice");
    const detailDescription = document.getElementById("detailDescription");
    const detailCategory = document.getElementById("detailCategory");
    const addToCartBtn = document.getElementById("addToCartBtn");

    if (!product) {
        detailName.textContent = "Product not found";
        detailPrice.textContent = formatPeso(0);
        detailDescription.textContent = "Please go back and select a product.";
        addToCartBtn.disabled = true;
        return;
    }

    detailName.textContent = product.name;
    detailImage.src = product.image || "images/logo.png";
    detailImage.alt = product.name;
    detailPrice.textContent = formatPeso(product.price);
    detailDescription.textContent = product.description || "A high-quality product you will love.";
    detailCategory.textContent = product.category || "General";

    addToCartBtn.addEventListener("click", () => {
        addItemToCart(product);
    });
}

/* ================================
   CART HELPERS
   ================================ */

function addItemToCart(product) {
    const cart = getData(STORAGE_KEYS.FULL_CART, []);
    const existingItem = cart.find((item) => item.name === product.name);

    if (existingItem) {
        existingItem.qty += 1;
    } else {
        cart.push({
            name: product.name,
            price: Number(product.price),
            qty: 1,
            checked: true,
            img: product.image || "images/logo.png",
            category: product.category || "General"
        });
    }

    setData(STORAGE_KEYS.FULL_CART, cart);
    updateCartBadge();
    showToast(`${product.name} added to cart.`);
}

/* ================================
   CART PAGE
   ================================ */

function initCartPage() {
    requireLogin();
    updateCartBadge();

    const cartList = document.getElementById("cartList");
    const cartTotal = document.getElementById("cartTotal");
    const selectedCount = document.getElementById("selectedCount");
    const checkoutBtn = document.getElementById("checkoutBtn");

    if (!cartList) return;

    function getCart() {
        return getData(STORAGE_KEYS.FULL_CART, []);
    }

    function saveCart(cart) {
        setData(STORAGE_KEYS.FULL_CART, cart);
        updateCartBadge();
    }

    function renderCart() {
        const cart = getCart();

        if (!cart.length) {
            cartList.innerHTML = `
                <div class="empty-state">
                    <p>Your cart is empty.</p>
                </div>
            `;
            cartTotal.textContent = formatPeso(0);
            selectedCount.textContent = "0";
            return;
        }

        let total = 0;
        let count = 0;

        cartList.innerHTML = cart
            .map((item, index) => {
                if (item.checked) {
                    total += Number(item.price) * Number(item.qty);
                    count += Number(item.qty);
                }

                return `
                    <article class="cart-item">
                        <input class="cart-check" type="checkbox" ${item.checked ? "checked" : ""} onchange="toggleCartItem(${index})" />
                        <img class="cart-thumb" src="${item.img || "images/logo.png"}" alt="${item.name}" />
                        <div class="cart-info">
                            <h3 class="cart-title">${item.name}</h3>
                            <p class="cart-meta">${item.category || "General"}</p>
                            <p class="product-price">${formatPeso(item.price)}</p>
                            <div class="qty-controls">
                                <button class="qty-btn" type="button" onclick="changeCartQty(${index}, -1)">-</button>
                                <span>${item.qty}</span>
                                <button class="qty-btn" type="button" onclick="changeCartQty(${index}, 1)">+</button>
                            </div>
                        </div>
                        <button class="remove-btn" type="button" onclick="removeCartItem(${index})">Remove</button>
                    </article>
                `;
            })
            .join("");

        cartTotal.textContent = formatPeso(total);
        selectedCount.textContent = count;
    }

    window.changeCartQty = function (index, delta) {
        const cart = getCart();
        const newQty = Number(cart[index].qty) + delta;

        if (newQty <= 0) return;

        cart[index].qty = newQty;
        saveCart(cart);
        renderCart();
    };

    window.toggleCartItem = function (index) {
        const cart = getCart();
        cart[index].checked = !cart[index].checked;
        saveCart(cart);
        renderCart();
    };

    window.removeCartItem = function (index) {
        const cart = getCart();
        cart.splice(index, 1);
        saveCart(cart);
        renderCart();
    };

    checkoutBtn?.addEventListener("click", () => {
        const cart = getCart();
        const selectedItems = cart.filter((item) => item.checked);

        if (!selectedItems.length) {
            showToast("Select items first.");
            return;
        }

        setData(STORAGE_KEYS.CHECKOUT_ITEMS, selectedItems);
        window.location.href = "checkout.html";
    });

    renderCart();
}

/* ================================
   CHECKOUT PAGE
   ================================ */

function initCheckoutPage() {
    const user = requireLogin();
    if (!user) return;

    const summaryItems = document.getElementById("summaryItems");
    const subTotal = document.getElementById("subTotal");
    const finalTotal = document.getElementById("finalTotal");
    const placeOrderBtn = document.getElementById("placeOrderBtn");
    const checkoutForm = document.getElementById("checkoutForm");

    if (!summaryItems) return;

    const checkoutItems = getData(STORAGE_KEYS.CHECKOUT_ITEMS, []);
    const savedUserInfo = getData(STORAGE_KEYS.USER_INFO, null);

    const userName = document.getElementById("userName");
    const userAddress = document.getElementById("userAddress");
    const userPhone = document.getElementById("userPhone");
    const paymentMethod = document.getElementById("paymentMethod");

    userName.value = savedUserInfo?.fullName || user.fullName || "";
    userAddress.value = savedUserInfo?.fullAddress || "";
    userPhone.value = savedUserInfo?.phoneNumber || user.phone || "";

    if (!checkoutItems.length) {
        summaryItems.innerHTML = `<p>No items selected.</p>`;
        subTotal.textContent = formatPeso(0);
        finalTotal.textContent = formatPeso(0);
        placeOrderBtn.disabled = true;
        return;
    }

    let subtotalValue = 0;

    summaryItems.innerHTML = checkoutItems
        .map((item) => {
            const itemTotal = Number(item.price) * Number(item.qty);
            subtotalValue += itemTotal;

            return `
                <div class="summary-item">
                    <span>${item.name} (x${item.qty})</span>
                    <span>${formatPeso(itemTotal)}</span>
                </div>
            `;
        })
        .join("");

    subTotal.textContent = formatPeso(subtotalValue);
    finalTotal.textContent = formatPeso(subtotalValue + SHIPPING_FEE);

    function saveDeliveryInfo() {
        const info = {
            fullName: userName.value.trim(),
            fullAddress: userAddress.value.trim(),
            phoneNumber: userPhone.value.trim()
        };

        setData(STORAGE_KEYS.USER_INFO, info);
    }

    checkoutForm?.querySelectorAll("input, select").forEach((element) => {
        element.addEventListener("input", saveDeliveryInfo);
        element.addEventListener("change", saveDeliveryInfo);
    });

    placeOrderBtn?.addEventListener("click", () => {
        const fields = [userName, userAddress, userPhone, paymentMethod];

        if (!validateRequiredFields(fields)) {
            showToast("Please complete your delivery details.");
            return;
        }

        saveDeliveryInfo();

        const orders = getData(STORAGE_KEYS.USER_ORDERS, []);
        checkoutItems.forEach((item) => {
            orders.push({
                id: createOrderId(),
                date: new Date().toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric"
                }),
                product: `${item.name} (x${item.qty})`,
                price: formatPeso(Number(item.price) * Number(item.qty)),
                status: "Processing"
            });
        });

        setData(STORAGE_KEYS.USER_ORDERS, orders);

        if (paymentMethod.value === "card") {
            window.location.href = "cardPayment.html";
        } else {
            window.location.href = "confirmCheckout.html";
        }
    });

    clearInputErrorOnType(checkoutForm);
}

/* ================================
   PAYMENT PAGE
   ================================ */

function initPaymentPage() {
    requireLogin();

    const paymentForm = document.getElementById("paymentForm");
    if (!paymentForm) return;

    const cardName = document.getElementById("cardName");
    const cardNumber = document.getElementById("cardNumber");
    const expiry = document.getElementById("expiry");
    const cvv = document.getElementById("cvv");
    const payNowBtn = document.getElementById("payNowBtn");

    const savedCard = getData(STORAGE_KEYS.USER_CARD_INFO, null);
    if (savedCard) {
        cardName.value = savedCard.holderName || "";
        cardNumber.value = savedCard.fullNumber || "";
        expiry.value = savedCard.expiryDate || "";
        cvv.value = savedCard.securityCode || "";
    }

    cardNumber.addEventListener("input", () => {
        let digits = cardNumber.value.replace(/\D/g, "").substring(0, 16);
        let parts = digits.match(/.{1,4}/g) || [];
        cardNumber.value = parts.join(" ");
    });

    expiry.addEventListener("input", () => {
        let digits = expiry.value.replace(/\D/g, "").substring(0, 4);
        if (digits.length >= 3) {
            expiry.value = `${digits.substring(0, 2)}/${digits.substring(2)}`;
        } else {
            expiry.value = digits;
        }
    });

    payNowBtn?.addEventListener("click", () => {
        const fields = [cardName, cardNumber, expiry, cvv];

        if (!validateRequiredFields(fields)) {
            showToast("Please complete card details.");
            return;
        }

        const cardInfo = {
            holderName: cardName.value.trim(),
            fullNumber: cardNumber.value.trim(),
            expiryDate: expiry.value.trim(),
            securityCode: cvv.value.trim()
        };

        setData(STORAGE_KEYS.USER_CARD_INFO, cardInfo);

        payNowBtn.textContent = "Processing...";
        payNowBtn.disabled = true;

        setTimeout(() => {
            window.location.href = "confirmCheckout.html";
        }, 1200);
    });

    clearInputErrorOnType(paymentForm);
}

/* ================================
   CONFIRM PAGE
   ================================ */

function initConfirmPage() {
    const cart = getData(STORAGE_KEYS.FULL_CART, []);
    const remaining = cart.filter((item) => !item.checked);

    setData(STORAGE_KEYS.FULL_CART, remaining);
    localStorage.removeItem(STORAGE_KEYS.CHECKOUT_ITEMS);
}

/* ================================
   PROFILE PAGE
   ================================ */

function initProfilePage() {
    const user = requireLogin();
    if (!user) return;

    const viewName = document.getElementById("viewName");
    if (!viewName) return;

    document.getElementById("viewName").textContent = user.fullName || "N/A";
    document.getElementById("viewBday").textContent = user.bday || "Not set";
    document.getElementById("viewPhone").textContent = user.phone || "Not set";
    document.getElementById("viewEmail").textContent = user.email || "Not set";
    document.getElementById("viewRole").textContent = user.role || "customer";
    document.getElementById("avatarText").textContent = (user.fullName || "U").charAt(0).toUpperCase();

    const adminBtn = document.getElementById("adminBtn");
    const historyBtn = document.getElementById("historyBtn");
    const backBtn = document.getElementById("backBtn");
    const logoutBtn = document.getElementById("logoutBtn");

    if (user.role === "admin") {
        adminBtn.style.display = "inline-flex";
    }

    adminBtn?.addEventListener("click", () => {
        window.location.href = "admin.html";
    });

    historyBtn?.addEventListener("click", () => {
        window.location.href = "orderHistory.html";
    });

    backBtn?.addEventListener("click", () => {
        window.location.href = "index.html";
    });

    logoutBtn?.addEventListener("click", () => {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
        showToast("Logged out successfully.");
        setTimeout(() => {
            window.location.href = "register.html";
        }, 500);
    });
}

/* ================================
   HISTORY PAGE
   ================================ */

function initHistoryPage() {
    requireLogin();

    const orderList = document.getElementById("orderList");
    if (!orderList) return;

    const orders = getData(STORAGE_KEYS.USER_ORDERS, []);

    if (!orders.length) {
        orderList.innerHTML = `
            <div class="empty-state">
                <p>No orders found. Time to shop!</p>
            </div>
        `;
        return;
    }

    orderList.innerHTML = [...orders]
        .reverse()
        .map(
            (order) => `
                <article class="history-card">
                    <div class="history-top">
                        <span>${order.id}</span>
                        <span>${order.date}</span>
                    </div>
                    <div class="history-product">${order.product}</div>
                    <div class="history-bottom">
                        <span class="history-price">${order.price}</span>
                        <span class="history-status">${order.status}</span>
                    </div>
                </article>
            `
        )
        .join("");
}

/* ================================
   ADMIN PAGE
   ================================ */

function initAdminPage() {
    const user = requireAdmin();
    if (!user) return;

    ensureProducts();

    const sidebarToggle = document.getElementById("sidebarToggle");
    const adminSidebar = document.getElementById("adminSidebar");
    const adminLogoutBtn = document.getElementById("adminLogoutBtn");

    const productName = document.getElementById("productName");
    const productPrice = document.getElementById("productPrice");
    const productStock = document.getElementById("productStock");
    const productCategory = document.getElementById("productCategory");
    const productDescription = document.getElementById("productDescription");
    const productImage = document.getElementById("productImage");

    const addProductBtn = document.getElementById("addProductBtn");
    const updateProductBtn = document.getElementById("updateProductBtn");
    const clearProductBtn = document.getElementById("clearProductBtn");
    const productTableBody = document.getElementById("productTableBody");
    const adminForm = document.getElementById("adminProductForm");

    let editingIndex = -1;

    sidebarToggle?.addEventListener("click", () => {
        adminSidebar.classList.toggle("show");
    });

    adminLogoutBtn?.addEventListener("click", () => {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
        window.location.href = "register.html";
    });

    function getProducts() {
        return getData(STORAGE_KEYS.PRODUCTS, DEFAULT_PRODUCTS);
    }

    function saveProducts(products) {
        setData(STORAGE_KEYS.PRODUCTS, products);
    }

    function clearForm() {
        productName.value = "";
        productPrice.value = "";
        productStock.value = "";
        productCategory.value = "";
        productDescription.value = "";
        productImage.value = "";
        editingIndex = -1;
    }

    function renderTable() {
        const products = getProducts();

        productTableBody.innerHTML = products
            .map(
                (product, index) => `
                    <tr>
                        <td>${product.name}</td>
                        <td>${formatPeso(product.price)}</td>
                        <td>${product.stock ?? 0}</td>
                        <td>${product.category}</td>
                        <td>
                            <div class="table-actions">
                                <button class="table-btn edit" type="button" onclick="editProduct(${index})">Edit</button>
                                <button class="table-btn delete" type="button" onclick="deleteProduct(${index})">Delete</button>
                            </div>
                        </td>
                    </tr>
                `
            )
            .join("");
    }

    window.editProduct = function (index) {
        const products = getProducts();
        const product = products[index];

        editingIndex = index;
        productName.value = product.name;
        productPrice.value = product.price;
        productStock.value = product.stock;
        productCategory.value = product.category;
        productDescription.value = product.description || "";
        showToast("Product loaded for editing.");
    };

    window.deleteProduct = function (index) {
        const products = getProducts();
        products.splice(index, 1);
        saveProducts(products);
        renderTable();
        showToast("Product deleted.");
    };

    addProductBtn?.addEventListener("click", () => {
        const fields = [productName, productPrice, productStock, productCategory, productDescription];

        if (!validateRequiredFields(fields)) {
            showToast("Please complete all product fields.");
            return;
        }

        const products = getProducts();

        function saveNewProduct(imageData = "images/logo.png") {
            products.push({
                name: productName.value.trim(),
                price: Number(productPrice.value),
                stock: Number(productStock.value),
                category: productCategory.value,
                description: productDescription.value.trim(),
                image: imageData || "images/logo.png"
            });

            saveProducts(products);
            clearForm();
            renderTable();
            showToast("Product added.");
        }

        if (productImage.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => saveNewProduct(event.target.result);
            reader.readAsDataURL(productImage.files[0]);
        } else {
            saveNewProduct();
        }
    });

    updateProductBtn?.addEventListener("click", () => {
        if (editingIndex === -1) {
            showToast("Select a product to update.");
            return;
        }

        const fields = [productName, productPrice, productStock, productCategory, productDescription];

        if (!validateRequiredFields(fields)) {
            showToast("Please complete all product fields.");
            return;
        }

        const products = getProducts();

        function saveUpdatedProduct(imageData) {
            products[editingIndex] = {
                ...products[editingIndex],
                name: productName.value.trim(),
                price: Number(productPrice.value),
                stock: Number(productStock.value),
                category: productCategory.value,
                description: productDescription.value.trim(),
                image: imageData || products[editingIndex].image || "images/logo.png"
            };

            saveProducts(products);
            clearForm();
            renderTable();
            showToast("Product updated.");
        }

        if (productImage.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => saveUpdatedProduct(event.target.result);
            reader.readAsDataURL(productImage.files[0]);
        } else {
            saveUpdatedProduct();
        }
    });

    clearProductBtn?.addEventListener("click", clearForm);

    function updateDateTime() {
        const now = new Date();
        const months = [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"
        ];

        document.getElementById("dayNumber").textContent = now.getDate();
        document.getElementById("monthName").textContent = months[now.getMonth()];
        document.getElementById("yearText").textContent = now.getFullYear();
        document.getElementById("timeText").textContent = now.toLocaleTimeString();
    }

    clearInputErrorOnType(adminForm);
    renderTable();
    updateDateTime();
    setInterval(updateDateTime, 1000);
}

/* ================================
   PAGE ROUTER
   ================================ */

document.addEventListener("DOMContentLoaded", () => {
    ensureProducts();
    updateCartBadge();

    const page = document.body.dataset.page;

    switch (page) {
        case "auth":
            initAuthPage();
            break;
        case "home":
            initHomePage();
            break;
        case "product":
            initProductPage();
            break;
        case "cart":
            initCartPage();
            break;
        case "checkout":
            initCheckoutPage();
            break;
        case "payment":
            initPaymentPage();
            break;
        case "confirm":
            initConfirmPage();
            break;
        case "profile":
            initProfilePage();
            break;
        case "history":
            initHistoryPage();
            break;
        case "admin":
            initAdminPage();
            break;
        default:
            break;
    }
});