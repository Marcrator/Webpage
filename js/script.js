// ================= GLOBALS =================
const ADMIN_EMAIL = "admin@gmail.com"; // Admin email
let currentUser = null;
let cart = [];
const mainContent = document.getElementById("mainContent");

// ================= EXPOSE FUNCTIONS GLOBALLY =================
window.showLogin = showLogin;
window.showRegister = showRegister;
window.showShop = showShop;
window.showDashboard = showDashboard;
window.showOrders = showOrders;
window.logout = logout;
window.showAdmin = showAdmin;
window.addToCart = addToCart;

// ================= HEADER UI =================
function updateHeaderUI() {
  const isLoggedIn = currentUser !== null;
  const isAdmin = currentUser?.email === ADMIN_EMAIL;

  const ids = [
    "loginBtn",
    "registerBtn",
    "shopBtn",
    "dashboardBtn",
    "ordersBtn",
    "logoutBtn",
    "adminBtn"
  ];

  ids.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;

    if (id === "loginBtn" || id === "registerBtn") {
      el.style.display = isLoggedIn ? "none" : "inline-block";
    } else if (id === "adminBtn") {
      el.style.display = isAdmin ? "inline-block" : "none";
    } else {
      el.style.display = isLoggedIn ? "inline-block" : "none";
    }
  });
}

// ================= BACKEND FETCH FUNCTIONS =================
async function getProducts() {
  try {
    const res = await fetch("http://localhost:3001/api/products");
    if (!res.ok) throw new Error("Failed to fetch products");
    return await res.json();
  } catch (err) {
    alert(err.message);
    return [];
  }
}

async function getUsers() {
  try {
    const res = await fetch("http://localhost:3001/api/users");
    if (!res.ok) throw new Error("Failed to fetch users");
    return await res.json();
  } catch (err) {
    alert(err.message);
    return [];
  }
}

// ================= LOGIN / REGISTER =================
async function showLogin() {
  if (currentUser) return alert("Already logged in. Logout first.");
  mainContent.innerHTML = `
    <div style="display:flex;justify-content:center;align-items:center;height:calc(100vh - 70px);">
      <div class="login-card">
        <h2>Login</h2>
        <input id="loginEmail" placeholder="Email">
        <input id="loginPass" type="password" placeholder="Password">
        <button onclick="login()">Login</button>
      </div>
    </div>
  `;
}

async function login() {
  const email = document.getElementById("loginEmail").value.trim();
  const pass = document.getElementById("loginPass").value.trim();
  if (!email || !pass) return alert("Fill all fields");

  try {
    const res = await fetch("http://localhost:3001/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: pass })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    currentUser = data;
    updateHeaderUI();
    showShop();
  } catch (err) {
    alert(err.message);
  }
}

async function showRegister() {
  if (currentUser) return alert("Logout first to register");
  mainContent.innerHTML = `
    <div style="display:flex;justify-content:center;align-items:center;height:calc(100vh - 70px);">
      <div class="login-card">
        <h2>Register</h2>
        <input id="regName" placeholder="Name">
        <input id="regEmail" placeholder="Email">
        <input id="regPass" type="password" placeholder="Password">
        <button onclick="register()">Register</button>
      </div>
    </div>
  `;
}

async function register() {
  const name = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim();
  const password = document.getElementById("regPass").value.trim();
  if (!name || !email || !password) return alert("Fill all fields");

  try {
    const res = await fetch("http://localhost:3001/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    alert(data.message);
    showLogin();
  } catch (err) {
    alert(err.message);
  }
}

// ================= LOGOUT =================
function logout() {
  if (!currentUser) return;
  if (!confirm("Are you sure you want to log out?")) return;
  currentUser = null;
  cart = [];
  updateHeaderUI();
  showLogin();
}

// ================= SHOP =================
async function showShop() {
  if (!currentUser) return alert("Login first");
  mainContent.innerHTML = `
    <h2>Shop</h2>
    <input id="searchInput" placeholder="Search..." oninput="renderProducts()">
    <div id="productList" style="display:flex;flex-wrap:wrap;gap:15px;justify-content:center;"></div>
  `;
  renderProducts();
}

async function renderProducts() {
  const search = document.getElementById("searchInput")?.value.toLowerCase() || "";
  const list = document.getElementById("productList");
  if (!list) return;

  const products = await getProducts();
  const filtered = products.filter(p => p.name.toLowerCase().includes(search));

  list.innerHTML = "";
  filtered.forEach(p => {
    const div = document.createElement("div");
    div.className = "product-card";
    div.innerHTML = `
      <img src="${p.image}">
      <h3>${p.name}</h3>
      <div class="price">₱${p.price.toLocaleString()}</div>
      <div class="actions"></div>
    `;
    const actions = div.querySelector(".actions");

    if (currentUser?.email === ADMIN_EMAIL) {
      const delBtn = document.createElement("button");
      delBtn.textContent = "Delete";
      delBtn.onclick = async () => {
        await fetch(`http://localhost:3001/api/products/${p.id}`, { method: "DELETE" });
        renderProducts();
      };
      actions.appendChild(delBtn);
    } else {
      const cartBtn = document.createElement("button");
      cartBtn.textContent = "Add to Cart";
      cartBtn.onclick = () => addToCart(p);
      actions.appendChild(cartBtn);
    }

    list.appendChild(div);
  });
}

// ================= CART =================
function addToCart(product) {
  cart.push(product);
  alert("Added to cart");
}

function showDashboard() {
  if (!currentUser) return alert("Login first");
  let total = 0;
  let html = `<div class="card" style="max-width:500px;margin:auto;"><h2>Your Cart</h2>`;
  if (cart.length === 0) html += "<p>Cart is empty</p>";

  cart.forEach((p, i) => {
    total += p.price;
    html += `
      <div style="display:flex;gap:10px;align-items:center;">
        <img src="${p.image}" style="width:80px;height:80px;object-fit:cover;">
        <div style="flex:1">
          <strong>${p.name}</strong>
          <p>₱${p.price}</p>
        </div>
        <button onclick="removeFromCart(${i})">Remove</button>
      </div>
    `;
  });

  html += `<hr><h3>Total: ₱${total}</h3>
           <button onclick="checkout()">Checkout</button></div>`;
  mainContent.innerHTML = html;
}

function removeFromCart(i) {
  cart.splice(i, 1);
  showDashboard();
}

// ================= CHECKOUT =================
async function checkout() {
  if (cart.length === 0) return alert("Cart empty");
  mainContent.innerHTML = `
    <div class="card" style="max-width:500px;margin:auto;text-align:center;">
      <h2>Processing your order...</h2>
      <div class="loader"></div>
    </div>
  `;

  const order = {
    user: currentUser.email,
    items: cart,
    status: "Preparing"
  };

  try {
    await fetch("http://localhost:3001/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order)
    });
    cart = [];
    setTimeout(() => showOrders(), 1500);
  } catch (err) {
    alert(err.message);
  }
}

// ================= ORDERS =================
async function showOrders() {
  if (!currentUser) return alert("Login first");

  const res = await fetch("http://localhost:3001/api/orders");
  const allOrders = await res.json();
  const myOrders = allOrders.filter(o => o.user === currentUser.email);

  let html = `<div class="card" style="max-width:500px;margin:auto;"><h2>My Orders</h2>`;
  if (myOrders.length === 0) html += "<p>No orders yet</p>";
  myOrders.forEach((o, i) => {
    html += `<p>Order #${i + 1} — <b>${o.status}</b></p>`;
  });
  html += `<button onclick="showShop()">Back</button></div>`;
  mainContent.innerHTML = html;
}

// ================= ADMIN =================
async function showAdmin() {
  if (!currentUser?.email || currentUser.email !== ADMIN_EMAIL) return alert("Access denied");

  mainContent.innerHTML = `
    <div class="card" style="max-width:500px;margin:auto;">
      <h2>Admin – Add Product</h2>
      <input id="prodName" placeholder="Product name">
      <input id="prodPrice" type="number" placeholder="Price">
      <input id="prodImage" placeholder="Image path (images/xxx.jpg)">
      <button onclick="addProduct()">Add Product</button>
    </div>
  `;
}

async function addProduct() {
  const name = document.getElementById("prodName").value.trim();
  const price = document.getElementById("prodPrice").value;
  const image = document.getElementById("prodImage").value.trim();
  if (!name || !price || !image) return alert("Fill all fields");

  try {
    await fetch("http://localhost:3001/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, price: Number(price), image })
    });
    alert("Product added successfully!");
    showShop();
  } catch (err) {
    alert(err.message);
  }
}

// ================= INIT =================
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("loginBtn")?.addEventListener("click", showLogin);
  document.getElementById("registerBtn")?.addEventListener("click", showRegister);
  document.getElementById("shopBtn")?.addEventListener("click", showShop);
  document.getElementById("dashboardBtn")?.addEventListener("click", showDashboard);
  document.getElementById("ordersBtn")?.addEventListener("click", showOrders);
  document.getElementById("logoutBtn")?.addEventListener("click", logout);
  document.getElementById("adminBtn")?.addEventListener("click", showAdmin);

  updateHeaderUI();
  showLogin();
});
