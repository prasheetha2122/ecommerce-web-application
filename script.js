
let products = [];
let cart = [];

const productList = document.getElementById("product-list");
const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");

// Load Products
async function loadProducts() {
    try {
        const response = await fetch("/api/products");
        products = await response.json();
        displayProducts();
    } catch (error) {
        productList.innerHTML = "<p>Unable to load products.</p>";
    }
}

// Load My Orders
async function loadOrders() {
    const orderList = document.getElementById("order-list");

    try {
        const response = await fetch("/api/orders");

        if (!response.ok) {
            orderList.innerHTML = "<p>Please log in to view your orders.</p>";
            return;
        }

        const orders = await response.json();

        if (orders.length === 0) {
            orderList.innerHTML = "<p>You have not placed any orders yet.</p>";
            return;
        }

        orderList.innerHTML = "";

        orders.forEach(order => {
            const orderDiv = document.createElement("div");
            orderDiv.className = "order-card";

            const orderDate = new Date(order.createdAt).toLocaleDateString();

            let itemsHTML = "";

            order.items.forEach(item => {
                const productName = item.product
                    ? item.product.name
                    : "Product unavailable";

                itemsHTML += `<p>${productName} × ${item.quantity}</p>`;
            });

            orderDiv.innerHTML = `
                <h3>Order #${order._id}</h3>
                <p>Date: ${orderDate}</p>
                ${itemsHTML}
                <h4>Total: ₹${order.totalAmount}</h4>
                <p>Status: ${order.status}</p>
            `;

            orderList.appendChild(orderDiv);
        });

    } catch (error) {
        orderList.innerHTML = "<p>Unable to load orders.</p>";
    }
}

// Admin: Load Products for Management
async function loadAdminProducts() {
    const adminProductList = document.getElementById("admin-product-list");

    try {
        const response = await fetch("/api/products");
        const adminProducts = await response.json();

        adminProductList.innerHTML = "";

        adminProducts.forEach(product => {
            const card = document.createElement("div");
            card.className = "product-card";

            const name = document.createElement("h4");
            name.textContent = product.name;

            const price = document.createElement("p");
            price.textContent = `Price: ₹${product.price}`;

            const stock = document.createElement("p");
            stock.textContent = `Stock: ${product.stock}`;

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.addEventListener("click", () => {
                editProduct(product);
            });

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.addEventListener("click", () => {
                deleteProduct(product._id);
            });

            card.append(name, price, stock, editButton, deleteButton);
            adminProductList.appendChild(card);
        });

    } catch (error) {
        adminProductList.textContent = "Unable to load products.";
    }
}
// Admin: Edit Product
async function editProduct(product) {
    const name = prompt("Enter product name:", product.name);
    if (name === null) return;

    const description = prompt("Enter description:", product.description);
    if (description === null) return;

    const priceInput = prompt("Enter price:", product.price);
    if (priceInput === null) return;

    const image = prompt("Enter image URL:", product.image);
    if (image === null) return;

    const stockInput = prompt("Enter stock:", product.stock);
    if (stockInput === null) return;

    const price = Number(priceInput);
    const stock = Number(stockInput);

    if (!name.trim() || !description.trim() ||
        !Number.isFinite(price) || price <= 0 ||
        !Number.isInteger(stock) || stock < 0) {
        alert("Please enter valid details.");
        return;
    }

    try {
        const response = await fetch(`/api/products/${product._id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
                description,
                price,
                image,
                stock
            })
        });

        const data = await response.json();
        alert(data.message);

        if (response.ok) {
            await loadProducts();
            await loadAdminProducts();
        }
    } catch (error) {
        alert("Unable to update product.");
    }
}
// Admin: Delete Product
async function deleteProduct(productId) {
    const confirmDelete = confirm("Are you sure you want to delete this product?");
    if (!confirmDelete) return;

    try {
        const response = await fetch(`/api/products/${productId}`, {
            method: "DELETE"
        });

        const data = await response.json();
        alert(data.message);

        if (response.ok) {
            await loadProducts();
            await loadAdminProducts();
        }
    } catch (error) {
        alert("Unable to delete product.");
    }
}
// Admin: Load All Customer Orders
async function loadAdminOrders() {
    console.log("LOAD ADMIN ORDERS STARTED");
    const adminOrderList = document.getElementById("admin-order-list");

    try {
        const response = await fetch("/api/admin/orders");
        console.log("Admin orders response status:", response.status);

        if (!response.ok) {
            adminOrderList.textContent = "Unable to load orders.";
            return;
        }

        const orders = await response.json();
        console.log("Orders received:", orders);
console.log("Number of orders:", orders.length);
        adminOrderList.innerHTML = "";

        if (orders.length === 0) {
            adminOrderList.textContent = "No customer orders yet.";
            return;
        }

        orders.forEach(order => {
            const card = document.createElement("div");
            card.className = "order-card";

            let itemsHTML = "";

            order.items.forEach(item => {
                const productName = item.product
                    ? item.product.name
                    : "Product unavailable";

                itemsHTML += `<p>${productName} × ${item.quantity}</p>`;
            });

           card.innerHTML = `
    <h3>Order #${order._id}</h3>
    <p>Customer: ${order.user ? order.user.name : "Unknown"}</p>
    <p>Email: ${order.user ? order.user.email : "Unknown"}</p>
    ${itemsHTML}
    <h4>Total: ₹${order.totalAmount}</h4>
    <p>Status: ${order.status}</p>

    <select class="order-status">
        <option value="Pending">Pending</option>
        <option value="Processing">Processing</option>
        <option value="Shipped">Shipped</option>
        <option value="Delivered">Delivered</option>
        <option value="Cancelled">Cancelled</option>
    </select>

    <button class="update-status">Update Status</button>
`;

            const statusSelect = card.querySelector(".order-status");
statusSelect.value = order.status;

card.querySelector(".update-status").addEventListener("click", async () => {
    const newStatus = statusSelect.value;

    try {
        const response = await fetch(`/api/admin/orders/${order._id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ status: newStatus })
        });

        const data = await response.json();
        alert(data.message);

        if (response.ok) {
            await loadAdminOrders();
        }
    } catch (error) {
        alert("Unable to update order status.");
    }
});
adminOrderList.appendChild(card);



        });

    } catch (error) {
        adminOrderList.textContent = "Unable to load customer orders.";
    }
}
// Display Products
function displayProducts() {
    productList.innerHTML = "";

    products.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";

        card.innerHTML = `
            <img src="${product.image}" alt="Product">
            <h3>${product.name}</h3>
            <p>${product.description}</p>
            <h3>₹${product.price}</h3>
            <button>Add to Cart</button>
        `;

        card.querySelector("button").addEventListener("click", () => {
            addToCart(product._id);
        });

        productList.appendChild(card);
    });
}

// Add to Cart
function addToCart(productId) {
    const product = products.find(item => item._id === productId);

    if (!product) return;

    const existingItem = cart.find(item => item._id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    displayCart();
}

// Display Cart
function displayCart() {
    cartItems.innerHTML = "";

    let total = 0;

    if (cart.length === 0) {
        cartItems.innerHTML = "<p>Your cart is empty.</p>";
    }

    cart.forEach(item => {
        total += item.price * item.quantity;

        const div = document.createElement("div");

        div.innerHTML = `
            <p>${item.name} × ${item.quantity}
            — ₹${item.price * item.quantity}</p>
            <button>Remove</button>
        `;

        div.querySelector("button").addEventListener("click", () => {
            cart = cart.filter(product => product._id !== item._id);
            displayCart();
        });

        cartItems.appendChild(div);
    });

    cartTotal.textContent = `Total: ₹${total}`;
}

// Registration
document.getElementById("register-form").addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("register-name").value;
    const email = document.getElementById("register-email").value;
    const password = document.getElementById("register-password").value;

    try {
        const response = await fetch("/api/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();

        document.getElementById("auth-message").textContent = data.message;

        if (response.ok) {
            document.getElementById("register-form").reset();
        }

    } catch (error) {
        document.getElementById("auth-message").textContent =
            "Something went wrong. Please try again.";
    }
});

// Admin: Add Product
document.getElementById("add-product-form").addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("product-name").value;
    const description = document.getElementById("product-description").value;
    const price = Number(document.getElementById("product-price").value);
    const image = document.getElementById("product-image").value;
    const stock = Number(document.getElementById("product-stock").value);

    try {
        const response = await fetch("/api/products", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
                description,
                price,
                image,
                stock
            })
        });

        const data = await response.json();

        document.getElementById("admin-message").textContent = data.message;

        if (response.ok) {
            document.getElementById("add-product-form").reset();
            await loadProducts();
            await loadAdminProducts();
        }

    } catch (error) {
        document.getElementById("admin-message").textContent =
            "Unable to add product. Please try again.";
    }
});

// Login
document.getElementById("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;

    try {
        const response = await fetch("/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        document.getElementById("auth-message").textContent = data.message;

        if (response.ok) {
            document.getElementById("login-form").reset();
            await checkLogin();
            await loadOrders();
        }

    } catch (error) {
        document.getElementById("auth-message").textContent =
            "Something went wrong. Please try again.";
    }
});

// Check Logged-in User
async function checkLogin() {
    try {
        const response = await fetch("/api/me");

        if (response.ok) {
            const user = await response.json();

const adminDashboard = document.getElementById("admin-dashboard");

if (user.role === "admin") {
    adminDashboard.style.display = "block";

    await loadAdminProducts();
    await loadAdminOrders();

} else {
    adminDashboard.style.display = "none";
}


            document.getElementById("account-content").innerHTML = `
                <h3>Welcome, ${user.name}!</h3>
                <p>Email: ${user.email}</p>
                <p>Role: ${user.role}</p>
                <button id="logout-button">Logout</button>
            `;

            document.getElementById("logout-button")
                .addEventListener("click", async () => {
                    const result = await fetch("/api/logout", {
                        method: "POST"
                    });

                    if (result.ok) {
                        window.location.reload();
                    }
                });
        }

    } catch (error) {
        console.log("Unable to check login.");
    }
}

// Place Order
document.getElementById("checkout-button").addEventListener("click", async () => {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    try {
        const response = await fetch("/api/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                items: cart.map(item => ({
                    productId: item._id,
                    quantity: item.quantity
                }))
            })
        });

        const data = await response.json();

        if (response.ok) {
            alert(data.message);
            cart = [];
            displayCart();
            await loadProducts();
            await loadOrders();
        } else {
            alert(data.message);
        }

    } catch (error) {
        alert("Unable to place order. Please try again.");
    }
});

// Start Website
loadProducts();
displayCart();
checkLogin();
loadOrders();
