const CART_KEY = "worthly-cart";

export function getCart() {
  return JSON.parse(localStorage.getItem(CART_KEY)) || [];
}

export function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

export function addToCart(product) {
  const cart = getCart();
  const existing = cart.find((item) => item.id === product.id);

  if (existing) {
    if (existing.quantity >= product.quantity) return false;
    existing.quantity++;
  } else {
    cart.push({ id: product.id, quantity: 1 });
  }

  saveCart(cart);
  return true;
}

export function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.quantity, 0);
}

export function updateCartBadge() {
  const badge = document.querySelector("#cart-count");
  if (badge) badge.textContent = getCartCount();
}
