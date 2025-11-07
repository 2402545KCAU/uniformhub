// script.js
// Simple e-commerce behavior (product listing, cart, mock payments, policy modal)

const products = [
  { id: 1, name: "School Shirt", price: 800, img: "https://via.placeholder.com/600x400?text=School+Shirt" },
  { id: 2, name: "School Trousers", price: 1200, img: "https://via.placeholder.com/600x400?text=Trousers" },
  { id: 3, name: "Blazer", price: 2500, img: "https://via.placeholder.com/600x400?text=Blazer" },
  { id: 4, name: "Sweater", price: 1500, img: "https://via.placeholder.com/600x400?text=Sweater" },
  { id: 5, name: "Uniform Dress", price: 1600, img: "https://via.placeholder.com/600x400?text=Dress" },
];

const cart = [];
const DELIVERY_FEE = 200;

function $(id) { return document.getElementById(id); }

function renderProducts() {
  const list = $("product-list");
  list.innerHTML = "";
  products.forEach(p => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <img src="${p.img}" alt="${p.name}">
      <div class="product-title">${p.name}</div>
      <div class="product-price">KSh ${p.price}</div>
      <div style="margin-top:8px;display:flex;gap:8px;">
        <button class="btn" onclick="addToCart(${p.id})">Add to cart</button>
        <button class="btn" style="background:var(--accent);color:#111" onclick="quickView(${p.id})">Quick view</button>
      </div>
    `;
    list.appendChild(card);
  });
}

function addToCart(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;
  const found = cart.find(c => c.id === id);
  if (found) found.qty++;
  else cart.push({ ...product, qty: 1 });
  showToast(`${product.name} added to cart`);
  renderCart();
}

function quickView(id) {
  const p = products.find(x => x.id === id);
  alert(`${p.name}\n\nPrice: KSh ${p.price}\n\nDescription: Quality uniform item.`);
}

function renderCart() {
  const items = $("cart-items");
  const empty = $("cart-empty");
  items.innerHTML = "";
  if (cart.length === 0) {
    empty.style.display = "block";
  } else {
    empty.style.display = "none";
    cart.forEach(item => {
      const li = document.createElement("li");
      li.className = "cart-item";
      li.innerHTML = `
        <div>
          <div style="font-weight:700">${item.name}</div>
          <div class="muted">KSh ${item.price} &middot; Qty: ${item.qty}</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end">
          <div style="font-weight:700">KSh ${item.price * item.qty}</div>
          <div style="display:flex;gap:6px">
            <button onclick="changeQty(${item.id}, -1)" style="padding:6px;border-radius:6px">-</button>
            <button onclick="changeQty(${item.id}, 1)" style="padding:6px;border-radius:6px">+</button>
            <button onclick="removeItem(${item.id})" style="padding:6px;border-radius:6px;background:#ef4444;color:white">Remove</button>
          </div>
        </div>
      `;
      items.appendChild(li);
    });
  }
  updateTotals();
}

function changeQty(id, delta) {
  const it = cart.find(x => x.id === id);
  if (!it) return;
  it.qty += delta;
  if (it.qty <= 0) removeItem(id);
  renderCart();
}

function removeItem(id) {
  const idx = cart.findIndex(x => x.id === id);
  if (idx >= 0) cart.splice(idx, 1);
  renderCart();
}

function updateTotals() {
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  $("subtotal").textContent = subtotal;
  $("delivery").textContent = cart.length ? DELIVERY_FEE : 0;
  const total = subtotal + (cart.length ? DELIVERY_FEE : 0);
  $("total").textContent = total;
}

// Mock payments
function payWithMpesa() {
  const name = $("buyerName").value.trim();
  const phone = $("buyerPhone").value.trim();
  if (!name || !phone) {
    setOrderMessage("Please enter name and phone to continue (M-Pesa).", "error");
    return;
  }
  const total = $("total").textContent;
  setOrderMessage(`Initiating simulated M-Pesa STK push of KSh ${total} to ${phone}...`, "info");
  // Simulate delay for STK push
  setTimeout(() => {
    setOrderMessage(`Payment confirmed via M-Pesa (simulated). Order placed. Thank you, ${name}!`, "success");
    clearCart();
  }, 1800);
}

function payWithPaypal() {
  const name = $("buyerName").value.trim() || "Customer";
  const total = $("total").textContent;
  setOrderMessage(`Redirecting to PayPal (simulated). Amount: KSh ${total} (~USD ${(total/150).toFixed(2)})`, "info");
  setTimeout(() => {
    setOrderMessage(`PayPal payment captured (simulated). Order placed. Thank you, ${name}!`, "success");
    clearCart();
  }, 1400);
}

function setOrderMessage(msg, type="info") {
  const el = $("orderMessage");
  el.textContent = msg;
  el.className = "order-message " + (type || "");
}

// Clear cart after successful order
function clearCart() {
  cart.length = 0;
  renderCart();
}

// Modal (policy)
const policyBtn = document.getElementById("policyBtn");
const policyModal = document.getElementById("policyModal");
const closeModal = document.getElementById("closeModal");

policyBtn.addEventListener("click", ()=> openModal());
closeModal.addEventListener("click", ()=> closeModalFn());
policyModal.addEventListener("click", (e) => { if (e.target === policyModal) closeModalFn(); });

function openModal() {
  policyModal.setAttribute("aria-hidden", "false");
}
function closeModalFn() {
  policyModal.setAttribute("aria-hidden", "true");
}

// small UI helpers
function showToast(text) {
  const t = document.createElement("div");
  t.textContent = text;
  t.style.position = "fixed";
  t.style.right = "20px";
  t.style.bottom = "20px";
  t.style.background = "rgba(3,105,105,0.95)";
  t.style.color = "white";
  t.style.padding = "10px 14px";
  t.style.borderRadius = "8px";
  t.style.boxShadow = "0 8px 30px rgba(2,6,23,0.2)";
  document.body.appendChild(t);
  setTimeout(()=> t.remove(), 1800);
}

// initial render
document.addEventListener("DOMContentLoaded", () => {
  renderProducts();
  renderCart();
  $("year").textContent = new Date().getFullYear();

  // wire payment buttons
  $("mpesaPay").addEventListener("click", payWithMpesa);
  $("paypalPay").addEventListener("click", payWithPaypal);
});
function addToCart(name, price) {
  alert(`${name} (KSh ${price}) added to cart!`);
}
