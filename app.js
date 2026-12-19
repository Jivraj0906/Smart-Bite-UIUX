const foods = [
 {id:1,name:"Dal, Rice & Salad",price:60,category:"Meals",emoji:"🍛",description:"Yellow dal, steamed rice and fresh cucumber-tomato salad.",availability:"Available",healthy:true},
 {id:2,name:"Chapati & Vegetables",price:55,category:"Meals",emoji:"🥗",description:"Chapati served with seasonal vegetable curry.",availability:"Available",healthy:true},
 {id:3,name:"Veg Sandwich",price:40,category:"Snacks",emoji:"🥪",description:"Toasted vegetable sandwich with a light filling.",availability:"Few left",healthy:false},
 {id:4,name:"Masala Dosa",price:65,category:"Meals",emoji:"🥞",description:"Crispy dosa with potato filling and chutney.",availability:"Sold out",healthy:false},
 {id:5,name:"Fruit Bowl",price:35,category:"Healthy",emoji:"🍎",description:"Seasonal fruit pieces served fresh.",availability:"Available",healthy:true},
 {id:6,name:"Fresh Juice",price:50,category:"Drinks",emoji:"🥤",description:"Refreshing fruit juice.",availability:"Available",healthy:true}
];
let cart = {};
let category = "All";
let currentFood = foods[0];
let detailQuantity = 1;
let paymentMethod = "upi";
let orderNumber = "A024";
let orderStatus = 1;
let lastOrder = null;
const $ = id => document.getElementById(id);
const money = amount => "₹" + amount;
const quantityInCart = () => Object.values(cart).reduce((sum, qty) => sum + qty, 0);
const totalInCart = () => foods.reduce((sum, food) => sum + food.price * (cart[food.id] || 0), 0);
const pageIds = ["home","menu","details","cart","payment","confirmation","tracking","profile","settings","error"];
const pageTitles = {home:"Good afternoon, Student",menu:"Food Menu",details:"Food Details",cart:"Your Cart",payment:"Payment",confirmation:"Order confirmed",tracking:"Order Tracking",profile:"Profile",settings:"Settings",error:"Payment status"};

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.style.display = "block";
  clearTimeout(window.toastTimeout);
  window.toastTimeout = setTimeout(() => toast.style.display = "none", 2300);
}
function navigate(page) {
  pageIds.forEach(id => $(id + "Page").classList.toggle("active", id === page));
  document.querySelectorAll("[data-page]").forEach(button => button.classList.toggle("active", button.dataset.page === page));
  $("pageHeading").textContent = pageTitles[page] || "SmartBite";
  if (page === "menu") renderMenu();
  if (page === "details") renderDetails();
  if (page === "cart") renderCart();
  if (page === "payment") renderPayment();
  if (page === "confirmation") renderConfirmation();
  if (page === "tracking") renderTracking();
  if (page === "profile") renderProfile();
  updateCartCount();
  window.scrollTo({top:0,behavior:"smooth"});
}
function renderCategoryButtons(targetId) {
  const categories = ["All","Meals","Snacks","Healthy","Drinks"];
  $(targetId).innerHTML = categories.map(item =>
    `<button class="chip ${category === item ? "active" : ""}" data-category="${item}">${item}</button>`
  ).join("");
}
function foodCard(food) {
  const unavailable = food.availability === "Sold out";
  return `<article class="food-card">
    <div class="food-art">${food.emoji}</div>
    ${food.healthy ? '<span class="tag">Healthy option</span>' : ""}
    <div class="food-name">${food.name}</div>
    <p class="food-description">${food.description}</p>
    <span class="badge ${unavailable ? "sold" : ""}">${food.availability}</span>
    <div class="food-bottom"><span class="price">${money(food.price)}</span>
    <button class="button ${unavailable ? "outline" : "primary"} small-button" data-add="${food.id}" ${unavailable ? "disabled" : ""}>${unavailable ? "Unavailable" : (cart[food.id] ? "Added ✓" : "Add to Cart")}</button></div>
    <button class="button outline small-button full gap-top" data-details="${food.id}">View details</button>
  </article>`;
}
function renderHome() {
  renderCategoryButtons("homeCategories");
  $("popularFoods").innerHTML = foods.filter(food => food.availability !== "Sold out").slice(0,3).map(foodCard).join("");
}
function renderMenu() {
  renderCategoryButtons("menuCategories");
  const query = ($("searchInput").value || "").toLowerCase().trim();
  const healthyOnly = $("healthyPreference").checked;
  const vegetarianOnly = $("vegPreference").checked;
  const filtered = foods.filter(food => {
    const matchesCategory = category === "All" || food.category === category || (category === "Healthy" && food.healthy);
    const matchesSearch = `${food.name} ${food.description} ${food.category}`.toLowerCase().includes(query);
    return matchesCategory && matchesSearch && (!healthyOnly || food.healthy) && (!vegetarianOnly || food.id !== 4);
  });
  $("menuCount").textContent = `${filtered.length} items · sample prices`;
  $("foodGrid").innerHTML = filtered.length ? filtered.map(foodCard).join("") : '<div class="empty">No items found. Try another search.</div>';
}
function setCategory(value) {
  category = value;
  renderCategoryButtons("homeCategories");
  renderMenu();
}
function addToCart(id, qty = 1) {
  const food = foods.find(item => item.id === id);
  if (!food || food.availability === "Sold out") return;
  cart[id] = Math.min(10, (cart[id] || 0) + qty);
  updateCartCount();
  renderHome();
  renderMenu();
  showToast(food.name + " added to cart");
}
function openDetails(id) {
  currentFood = foods.find(item => item.id === id);
  detailQuantity = 1;
  navigate("details");
}
function renderDetails() {
  const food = currentFood;
  $("detailsContent").innerHTML = `
    <button class="button outline small-button" data-page="menu">← Back to Menu</button>
    <div class="columns" style="margin-top:18px">
      <div class="food-art" style="height:260px;font-size:100px">${food.emoji}</div>
      <div><span class="badge ${food.availability === "Sold out" ? "sold" : ""}">${food.availability}</span>
      ${food.healthy ? '<span class="tag">Healthy option</span>' : ""}
      <h2 style="margin-top:14px">${food.name}</h2><p class="muted">${food.description}</p>
      <div class="price" style="font-size:26px">${money(food.price)}</div><p class="muted small">Regular portion · illustrative price</p>
      <h3>Quantity</h3><div class="quantity-actions"><button class="button outline" data-detail-qty="-1">−</button><b id="detailQuantity">${detailQuantity}</b><button class="button outline" data-detail-qty="1">+</button></div>
      <button class="button primary full gap-top" data-add-detail="${food.id}" ${food.availability === "Sold out" ? "disabled" : ""}>Add to Cart · ${money(food.price * detailQuantity)}</button></div>
    </div>`;
}
function updateCartCount() {
  $("cartCount").textContent = quantityInCart();
  document.querySelectorAll(".mobile-nav [data-page='cart']").forEach(button => {
    button.innerHTML = `▣<small>Cart (${quantityInCart()})</small>`;
  });
}
function renderCart() {
  const items = foods.filter(food => cart[food.id]);
  $("cartItemsCount").textContent = `${quantityInCart()} item${quantityInCart() === 1 ? "" : "s"}`;
  $("cartItems").innerHTML = items.length ? items.map(food => `
    <div class="cart-row"><div class="mini-art">${food.emoji}</div><div class="cart-row-content"><strong>${food.name}</strong><small>${money(food.price)} each</small>
    <div class="quantity-actions"><button class="button outline" data-qty="${food.id}" data-delta="-1">−</button><b>${cart[food.id]}</b><button class="button outline" data-qty="${food.id}" data-delta="1">+</button><button class="button outline" data-remove="${food.id}">Remove</button></div></div><b>${money(food.price * cart[food.id])}</b></div>`).join("") :
    '<div class="empty"><div style="font-size:40px">🛒</div><h3>Your cart is empty</h3><p>Add food from the menu to start a demo order.</p><button class="button primary" data-page="menu">Browse Menu</button></div>';
  $("cartSummary").innerHTML = `<div class="summary-line"><span>Subtotal</span><b>${money(totalInCart())}</b></div><div class="summary-line"><span>Service fee</span><b>₹0</b></div><div class="summary-line total"><span>Total</span><b>${money(totalInCart())}</b></div>`;
  $("checkoutButton").disabled = items.length === 0;
}
function changeQuantity(id, delta) {
  cart[id] = Math.max(0, Math.min(10, (cart[id] || 0) + delta));
  if (!cart[id]) delete cart[id];
  renderCart(); updateCartCount(); renderHome();
}
function renderPayment() {
  $("paymentSummary").innerHTML = foods.filter(food => cart[food.id]).map(food =>
    `<div class="summary-line"><span>${food.name} × ${cart[food.id]}</span><b>${money(food.price * cart[food.id])}</b></div>`
  ).join("") + `<div class="summary-line total"><span>Total amount</span><b>${money(totalInCart())}</b></div>`;
  document.querySelectorAll("input[name='payment']").forEach(radio => {
    radio.onchange = () => {
      paymentMethod = radio.value;
      document.querySelectorAll(".payment-choice").forEach(label => label.classList.toggle("selected", label.contains(radio)));
    };
  });
}
function renderConfirmation() {
  $("orderNumber").textContent = orderNumber;
  $("confirmationItems").innerHTML = foods.filter(food => lastOrder && lastOrder[food.id]).map(food =>
    `<div class="summary-line"><span>${food.name} × ${lastOrder[food.id]}</span><b>${money(food.price * lastOrder[food.id])}</b></div>`
  ).join("") + `<div class="summary-line total"><span>Total</span><b>${money(orderTotal())}</b></div>`;
}
function orderTotal() {
  return foods.reduce((sum, food) => sum + food.price * ((lastOrder && lastOrder[food.id]) || 0), 0);
}
const stages = ["Order confirmed","Preparing","Ready for Pickup","Collected"];
function renderTracking() {
  $("trackingNumber").textContent = orderNumber;
  $("progress").innerHTML = stages.map((stage, index) => `
    <div class="progress-step ${index < orderStatus ? "done" : index === orderStatus ? "current" : ""}">
      <div class="progress-dot">${index < orderStatus ? "✓" : index + 1}</div>
      <div><b>${stage}</b><p>${["Queued · payment confirmed","Kitchen staff are preparing your meal","Your number appears on the board",`Show ${orderNumber} at Counter 2`][index]}</p></div>
    </div>`).join("");
  $("trackingItems").innerHTML = foods.filter(food => lastOrder && lastOrder[food.id]).map(food =>
    `<div class="cart-row"><div class="mini-art">${food.emoji}</div><div class="cart-row-content"><strong>${food.name}</strong><small>Qty ${lastOrder[food.id]}</small></div><b>${money(food.price * lastOrder[food.id])}</b></div>`
  ).join("") || '<p class="muted">Place a demo order to see order details.</p>';
  $("advanceStatus").disabled = orderStatus >= 3;
  $("advanceStatus").textContent = orderStatus >= 3 ? "Order Collected ✓" : "Demo: Advance Order Status";
}
function renderProfile() {
  $("orderHistory").innerHTML = lastOrder ? `<div class="cart-row"><div class="mini-art">🧾</div><div class="cart-row-content"><strong>Order ${orderNumber}</strong><small>${stages[orderStatus]} · demo order</small></div><b>${money(orderTotal())}</b></div>` : '<p class="muted">Demo orders will appear here after placing an order.</p>';
}
document.addEventListener("click", event => {
  const pageButton = event.target.closest("[data-page]");
  if (pageButton) { event.preventDefault(); navigate(pageButton.dataset.page); return; }
  const categoryButton = event.target.closest("[data-category]");
  if (categoryButton) { setCategory(categoryButton.dataset.category); return; }
  const addButton = event.target.closest("[data-add]");
  if (addButton) { addToCart(Number(addButton.dataset.add)); return; }
  const detailsButton = event.target.closest("[data-details]");
  if (detailsButton) { openDetails(Number(detailsButton.dataset.details)); return; }
  const detailQtyButton = event.target.closest("[data-detail-qty]");
  if (detailQtyButton) { detailQuantity = Math.max(1, Math.min(5, detailQuantity + Number(detailQtyButton.dataset.detailQty))); renderDetails(); return; }
  const addDetailButton = event.target.closest("[data-add-detail]");
  if (addDetailButton) { addToCart(Number(addDetailButton.dataset.addDetail), detailQuantity); navigate("cart"); return; }
  const qtyButton = event.target.closest("[data-qty]");
  if (qtyButton) { changeQuantity(Number(qtyButton.dataset.qty), Number(qtyButton.dataset.delta)); return; }
  const removeButton = event.target.closest("[data-remove]");
  if (removeButton) { delete cart[Number(removeButton.dataset.remove)]; renderCart(); updateCartCount(); renderHome(); return; }
});
$("searchInput").addEventListener("input", renderMenu);
$("checkoutButton").addEventListener("click", () => { if (quantityInCart()) navigate("payment"); });
$("payButton").addEventListener("click", () => {
  if (!quantityInCart()) { navigate("menu"); showToast("Your cart is empty"); return; }
  if (paymentMethod === "card") {
    $("errorReference").textContent = "R" + Math.floor(100 + Math.random() * 900);
    $("errorAmount").textContent = money(totalInCart());
    navigate("error");
    return;
  }
  lastOrder = {...cart};
  orderNumber = "A" + Math.floor(100 + Math.random() * 900);
  orderStatus = paymentMethod === "counter" ? 0 : 1;
  cart = {};
  updateCartCount();
  navigate("confirmation");
  showToast(paymentMethod === "counter" ? "Demo order created — pay at counter" : "Demo payment confirmed");
});
$("retryButton").addEventListener("click", () => {
  document.querySelector("input[name='payment'][value='upi']").checked = true;
  paymentMethod = "upi";
  navigate("payment");
  showToast("Check your payment status before retrying");
});
$("advanceStatus").addEventListener("click", () => {
  orderStatus = Math.min(3, orderStatus + 1);
  renderTracking(); renderProfile();
  showToast("Demo order status updated");
});
$("healthyPreference").addEventListener("change", () => { renderMenu(); showToast("Preference updated"); });
$("vegPreference").addEventListener("change", () => { renderMenu(); showToast("Preference updated"); });
$("saveSettings").addEventListener("click", () => {
  const name = $("studentName").value.trim() || "Student";
  $("pageHeading").textContent = "Good afternoon, " + name;
  showToast("Settings saved in this demo");
});
renderHome();
renderCategoryButtons("menuCategories");
renderMenu();
updateCartCount();
