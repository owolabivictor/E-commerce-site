import { addToCart, updateCartBadge } from "./cart.js";

const searchInput = document.querySelector("#store-search");
const categoryNav = document.querySelector("#category-nav");
const productGrid = document.querySelector("#product-grid");
const catalogHeading = document.querySelector("#catalog-heading");
const catalogEyebrow = document.querySelector("#catalog-eyebrow");
const productCount = document.querySelector("#product-count");
const catalogStatus = document.querySelector("#catalog-status");
const catalogError = document.querySelector("#catalog-error");
const emptyResults = document.querySelector("#empty-results");
const productOverlay = document.querySelector("#product-overlay");
const overlayImage = document.querySelector("#product-overlay-image");
const overlayCategory = document.querySelector("#product-overlay-category");
const overlayName = document.querySelector("#product-overlay-name");
const overlayDescription = document.querySelector(
  "#product-overlay-description",
);
const overlayPrice = document.querySelector("#product-overlay-price");
const overlayAddButton = document.querySelector("#product-overlay-add");
const overlayCloseButton = document.querySelector("#product-overlay-close");

const priceFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
});

let products = [];
let categoryGroups = [];
let activeCategory = "all";
let selectedProduct;
let overlayTimer;

function addProductToCart(product, button) {
  clearTimeout(button.resetTimer);

  const added = addToCart(product);
  updateCartBadge();

  button.textContent = added ? "Added" : "Limit reached";
  button.classList.toggle("is-added", added);

  button.resetTimer = window.setTimeout(() => {
    button.textContent = "Add to Cart";
    button.classList.remove("is-added");
  }, 1200);
}

function openProductDetails(product) {
  clearTimeout(overlayTimer);
  selectedProduct = product;
  overlayImage.src = product.image;
  overlayImage.alt = product.alt;
  overlayCategory.textContent = product.category;
  overlayName.textContent = product.name;
  overlayDescription.textContent = product.alt;
  overlayPrice.textContent = priceFormatter.format(Number(product.price));
  clearTimeout(overlayAddButton.resetTimer);
  overlayAddButton.textContent = "Add to Cart";
  overlayAddButton.classList.remove("is-added");
  productOverlay.hidden = false;
  document.body.classList.add("product-overlay-open");
  requestAnimationFrame(() => {
    if (!productOverlay.hidden) productOverlay.classList.add("is-visible");
  });
}

function closeProductDetails() {
  productOverlay.classList.remove("is-visible");
  document.body.classList.remove("product-overlay-open");
  overlayTimer = window.setTimeout(() => {
    productOverlay.hidden = true;
  }, 250);
}

function showCatalogError(message) {
  catalogError.textContent = message;
  catalogError.hidden = false;
  catalogStatus.textContent = "";
}

function isInvalidProduct(product) {
  return (
    !product ||
    typeof product.name !== "string" ||
    typeof product.category !== "string" ||
    !product.category.trim() ||
    !Number.isFinite(Number(product.price)) ||
    !Number.isInteger(product.quantity) ||
    product.quantity <= 0 ||
    product.quantity === 0 ||
    typeof product.image !== "string" ||
    typeof product.alt !== "string"
  );
}

function groupProductsByCategory() {
  const groups = new Map();

  products.forEach((product) => {
    const categoryName = product.category.trim();
    const categoryKey = categoryName.toLocaleLowerCase();

    if (!groups.has(categoryKey)) {
      groups.set(categoryKey, {
        name: categoryName,
        products: [],
      });
    } else {
      product.category = groups.get(categoryKey).name;
    }

    groups.get(categoryKey).products.push(product);
  });

  categoryGroups = [...groups.values()];
}

function buildCategoryNavigation() {
  const options = [
    { name: "All", key: "all" },
    ...categoryGroups.map((group) => ({
      name: group.name,
      key: group.name.toLocaleLowerCase(),
    })),
  ];

  categoryNav.replaceChildren(
    ...options.map((option) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = option.name;
      button.classList.toggle("is-active", option.key === activeCategory);
      button.addEventListener("click", () => {
        activeCategory = option.key;
        categoryNav.querySelectorAll("button").forEach((categoryButton) => {
          categoryButton.classList.toggle(
            "is-active",
            categoryButton === button,
          );
        });
        renderCatalog();
      });
      return button;
    }),
  );
}

function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "store-product-card";
  card.addEventListener("click", (event) => {
    if (!event.target.closest("button")) openProductDetails(product);
  });

  const image = document.createElement("img");
  image.className = "store-product-image";
  image.src = product.image;
  image.alt = product.alt;
  image.loading = "lazy";

  const details = document.createElement("div");
  details.className = "store-product-details";

  const category = document.createElement("p");
  category.className = "store-product-category";
  category.textContent = product.category;

  const name = document.createElement("h3");
  name.className = "store-product-name";
  name.textContent = product.name;

  const bottom = document.createElement("div");
  bottom.className = "store-product-bottom";

  const price = document.createElement("p");
  price.className = "store-product-price";
  price.textContent = priceFormatter.format(Number(product.price));

  const addButton = document.createElement("button");
  addButton.className = "store-add-button";
  addButton.type = "button";
  addButton.textContent = "Add to Cart";
  addButton.addEventListener("click", () => {
    addProductToCart(product, addButton);
  });

  bottom.append(price, addButton);
  details.append(category, name, bottom);
  card.append(image, details);
  return card;
}

overlayAddButton.addEventListener("click", () => {
  addProductToCart(selectedProduct, overlayAddButton);
});

overlayCloseButton.addEventListener("click", closeProductDetails);

productOverlay.addEventListener("click", (event) => {
  if (event.target === productOverlay) closeProductDetails();
});

function matchesSearch(product, searchTerm) {
  const searchableText = [product.name, product.category, product.alt]
    .join(" ")
    .toLocaleLowerCase();

  return searchableText.includes(searchTerm);
}

function renderCatalog() {
  const searchTerm = searchInput.value.trim().toLocaleLowerCase();
  const selectedGroup = categoryGroups.find(
    (group) => group.name.toLocaleLowerCase() === activeCategory,
  );
  const activeProducts = selectedGroup ? selectedGroup.products : products;
  const filteredProducts = activeProducts.filter((product) =>
    matchesSearch(product, searchTerm),
  );

  productGrid.replaceChildren(
    ...filteredProducts.map((product) => createProductCard(product)),
  );
  catalogHeading.textContent = selectedGroup ? selectedGroup.name : "All";
  catalogEyebrow.textContent = selectedGroup
    ? "Shop by category"
    : "The complete collection";
  productCount.textContent = `${filteredProducts.length} products`;
  emptyResults.hidden = filteredProducts.length > 0;
  catalogStatus.textContent = `Showing ${filteredProducts.length} of ${activeProducts.length} products in ${selectedGroup ? selectedGroup.name : "All"}`;
}

async function loadProducts() {
  try {
    const response = await fetch("../featured.json");
    if (!response.ok) {
      throw new Error(`Product request failed with status ${response.status}.`);
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("The featured products file must contain a list.");
    }

    products = data.filter((product) => {
      const invalid = isInvalidProduct(product);
      return invalid ? null : product;
    });
    groupProductsByCategory();
    buildCategoryNavigation();
    renderCatalog();
  } catch (error) {
    console.error(error);
    showCatalogError(
      "Products could not be loaded. Please refresh the page and try again.",
    );
  }
}

searchInput.addEventListener("input", renderCatalog);
loadProducts();
updateCartBadge();
