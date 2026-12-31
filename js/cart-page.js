import { getCart, saveCart, updateCartBadge } from "./cart.js";

const cartList = document.querySelector("#cart-list");
const cartLayout = document.querySelector("#cart-layout");
const cartEmpty = document.querySelector("#cart-empty");
const itemsCount = document.querySelector("#cart-items-count");
const summaryItems = document.querySelector("#summary-items");
const summarySubtotal = document.querySelector("#summary-subtotal");
const summaryTotal = document.querySelector("#summary-total");
const checkoutButton = document.querySelector("#checkout-button");

const priceFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
});

let products = [];

async function loadProducts() {
  const response = await fetch("../featured.json");

  if (!response.ok) {
    throw new Error(`Product request failed with status ${response.status}.`);
  }

  products = await response.json();
}

function getCartLines() {
  return getCart()
    .map((entry) => {
      const product = products.find((item) => item.id === entry.id);
      return product ? { product, quantity: entry.quantity } : null;
    })
    .filter((line) => line !== null);
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function createCartRow({ product, quantity }) {
  const price = Number(product.price);

  const row = createElement("article", "cart-row");
  row.dataset.id = product.id;

  const image = createElement("img", "cart-row-image");
  image.src = product.image;
  image.alt = product.alt;

  const info = createElement("div");
  const category = createElement("p", "cart-row-category", product.category);
  const name = createElement("h3", "cart-row-name", product.name);
  const unitPrice = createElement(
    "p",
    "cart-row-price",
    priceFormatter.format(price),
  );

  const controls = createElement("div", "cart-row-controls");
  const stepper = createElement("div", "quantity-stepper");

  const minus = createElement("button");
  minus.type = "button";
  minus.dataset.action = "decrease";
  minus.dataset.id = product.id;
  minus.innerHTML = '<i class="fa-solid fa-minus"></i>';

  const amount = createElement("span", "quantity-value", quantity);

  const plus = createElement("button");
  plus.type = "button";
  plus.dataset.action = "increase";
  plus.dataset.id = product.id;
  plus.disabled = quantity >= product.quantity;
  plus.innerHTML = '<i class="fa-solid fa-plus"></i>';

  const remove = createElement("button", "cart-remove");
  remove.type = "button";
  remove.dataset.action = "remove";
  remove.dataset.id = product.id;
  remove.innerHTML = '<i class="fa-regular fa-trash-can"></i> Remove';

  const total = createElement(
    "p",
    "cart-row-total",
    priceFormatter.format(price * quantity),
  );

  stepper.append(minus, amount, plus);
  controls.append(stepper, remove);
  info.append(category, name, unitPrice, controls);
  row.append(image, info, total);
  return row;
}

function renderSummary(lines) {
  const itemTotal = lines.reduce((sum, line) => sum + line.quantity, 0);
  const money = lines.reduce(
    (sum, line) => sum + Number(line.product.price) * line.quantity,
    0,
  );

  itemsCount.textContent = `${itemTotal} ${itemTotal === 1 ? "item" : "items"}`;
  summaryItems.textContent = itemTotal;
  summarySubtotal.textContent = priceFormatter.format(money);
  summaryTotal.textContent = priceFormatter.format(money);
  checkoutButton.disabled = lines.length === 0;
}

function renderCart() {
  const lines = getCartLines();
  const isEmpty = lines.length === 0;

  cartLayout.hidden = isEmpty;
  cartEmpty.hidden = !isEmpty;
  cartList.replaceChildren(...lines.map(createCartRow));
  renderSummary(lines);
  updateCartBadge();
}

function updateQuantity(id, change) {
  const cart = getCart();
  const entry = cart.find((item) => item.id === id);
  const product = products.find((item) => item.id === id);
  if (!entry || !product) return;

  entry.quantity += change;
  if (entry.quantity > product.quantity) entry.quantity = product.quantity;

  saveCart(cart.filter((item) => item.quantity > 0));
  renderCart();
}

function removeItem(id, row) {
  row.classList.add("is-removing");

  setTimeout(() => {
    saveCart(getCart().filter((item) => item.id !== id));
    renderCart();
  }, 260);
}

cartList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  if (action === "increase") updateQuantity(id, 1);
  if (action === "decrease") updateQuantity(id, -1);
  if (action === "remove") removeItem(id, button.closest(".cart-row"));
});

// Skeleton Loading
function createSkeletonRow() {
  const row = createElement("article", "cart-row");
  const info = createElement("div");

  info.append(
    createElement("span", "cart-skeleton skeleton-category"),
    createElement("span", "cart-skeleton skeleton-title"),
    createElement("span", "cart-skeleton skeleton-price"),
    createElement("span", "cart-skeleton skeleton-stepper"),
  );

  row.append(
    createElement("div", "cart-skeleton skeleton-image"),
    info,
    createElement("span", "cart-skeleton skeleton-total"),
  );
  return row;
}

function showSkeletons(count) {
  const rows = [];

  for (let i = 0; i < count; i++) {
    rows.push(createSkeletonRow());
  }

  cartList.replaceChildren(...rows);

  checkoutButton.disabled = true;
}

// Initialize cart
async function init() {
  if (getCart().length === 0) {
    renderCart();
    return;
  }

  cartEmpty.hidden = true;
  cartLayout.hidden = false;
  showSkeletons(Math.min(getCart().length, 4));

  try {
    await loadProducts();
    renderCart();
  } catch (error) {
    console.error(error);
    cartList.replaceChildren(
      createElement(
        "p",
        "cart-error",
        "Your cart could not be loaded. Please refresh the page.",
      ),
    );
    checkoutButton.disabled = true;
    updateCartBadge();
  }
}

init();
