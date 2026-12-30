const slidesElement = document.querySelector("#hero-slides");
const dotsElement = document.querySelector("#slider-dots");
const captionElement = document.querySelector("#slide-caption");
const categoryGrid = document.querySelector("#category-grid");
const productGrid = document.querySelector("#product-grid");
const bagCount = document.querySelector("#bag-count");
const accountDialog = document.querySelector("#account-dialog");

const nairaFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
});

const heroImages = [
  {
    src: "./assets/back-to-school.png",
    alt: "Returning for a new term",
    caption: "For bright beginnings",
  },
  {
    src: "./assets/clothing.png",
    alt: "Formal and casual wears",
    caption: "For getting dressed",
  },
  {
    src: "./assets/shoes.png",
    alt: "A red sneaker",
    caption: "Comfort made for you",
  },
  {
    src: "./assets/stationeries.jpg",
    alt: "Colorful pencils and school supplies",
    caption: "For making and learning",
  },
];

let activeSlide = 0;
let itemCount = 0;
let slideTimer;

let featuredProducts = [];

function renderSlides() {
  heroImages.forEach((image, index) => {
    const slide = document.createElement("img");
    slide.className = `hero-slide${index === activeSlide ? " is-active" : ""}`;
    slide.src = image.src;
    slide.alt = image.alt;
    slidesElement.append(slide);

    const dot = document.createElement("button");
    dot.className = `slider-dot${index === activeSlide ? " is-active" : ""}`;
    dot.type = "button";
    dotsElement.append(dot);
  });
  captionElement.textContent = heroImages[activeSlide].caption;
}

function showSlide(index) {
  activeSlide = (index + heroImages.length) % heroImages.length;
  document.querySelectorAll(".hero-slide").forEach((slide, slideIndex) => {
    slide.classList.toggle("is-active", slideIndex === activeSlide);
  });
  document.querySelectorAll(".slider-dot").forEach((dot, dotIndex) => {
    dot.classList.toggle("is-active", dotIndex === activeSlide);
  });
  captionElement.textContent = heroImages[activeSlide].caption;
  startSlideTimer();
}

function startSlideTimer() {
  window.clearInterval(slideTimer);
  slideTimer = window.setInterval(() => showSlide(activeSlide + 1), 3000);
}

async function renderProducts() {
  try {
    const response = await fetch("./featured.json");

    if (!response.ok) {
      throw new Error("Couldn't load featured products");
    }

    featuredProducts = await response.json();

    productGrid.innerHTML = featuredProducts
      .slice(0, 4)
      .map(
        (product) => `
    <article class="product-card">
      <div class="product-image-wrap">
        <img src="${product.image}" alt="${product.alt}">
      </div>
      <div class="product-details">
        <div>
          <h3 class="product-name">${product.name}</h3>
          <p class="product-category">${product.category}</p>
          <p class="product-price">${nairaFormatter.format(product.price)}</p>
        </div>
      </div>
    </article>
  `,
      )
      .join("");
  } catch (error) {
    console.log(error);
  }
}

document
  .querySelector("#slide-previous")
  .addEventListener("click", () => showSlide(activeSlide - 1));
document
  .querySelector("#slide-next")
  .addEventListener("click", () => showSlide(activeSlide + 1));
document.querySelectorAll("[data-account]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector("#account-heading").textContent =
      button.dataset.account;
    accountDialog.showModal();
  });
});
document
  .querySelector("#dialog-close")
  .addEventListener("click", () => accountDialog.close());

renderSlides();
renderProducts();
startSlideTimer();
document.querySelector("#year").textContent = new Date().getFullYear();
