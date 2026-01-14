let allProducts = [];
let currentCategory = "food";

async function loadProducts() {
  allProducts = await getAllProducts();
  displayProductsByCategory("food");
}

function displayProductsByCategory(category) {
  currentCategory = category;
  const filtered = allProducts.filter((p) => p.group === category);
  renderCards(filtered);
}

function renderCards(products) {
  const cardsContainer = document.getElementById("tabpanel-cards");
  if (!cardsContainer) return;

  cardsContainer.innerHTML = "";

  if (products.length === 0) {
    cardsContainer.innerHTML = "<p>No products available</p>";
    return;
  }

  products.forEach((product) => {
    const article = document.createElement("article");
    article.className = "card";
    article.style.cursor = "pointer";

    const image =
      product.images && product.images.length > 0
        ? product.images[0]
        : "assets/products/placeholder.jpg";

    const ratingStars =
      product.avgRating > 0
        ? `<div class="rating">${"⭐".repeat(
            Math.round(product.avgRating)
          )}</div>`
        : "<div class='rating'>No ratings</div>";

    let stockColor = "#27ae60";
    let stockStatus = "In Stock";
    if (product.stock <= 10) {
      stockColor = "#e74c3c";
      stockStatus = "Low Stock";
    } else if (product.stock <= 25) {
      stockColor = "#f39c12";
      stockStatus = "Available";
    }

    article.innerHTML = `
      <button class="cartBtn" onclick="event.stopPropagation(); addToCart({id: ${
        product.id
      }, name: '${product.name}', price: ${
      product.price
    }, images: ${JSON.stringify(product.images)}})" aria-label="Add to cart">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6h15l-2 8H8L6 2H3" stroke-linecap="round" stroke-linejoin="round"></path>
          <path d="M9 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm9 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" stroke-linecap="round" stroke-linejoin="round"></path>
          <path d="M10 10h6" stroke-linecap="round"></path>
          <path d="M13 7v6" stroke-linecap="round"></path>
        </svg>
      </button>
      <div class="cardTop">
        <div class="titleRow">
          <div class="productHeader">
            <p class="productNameWithType">${
              product.name
            } <span class="categoryBadge">${product.type}</span></p>
          </div>
          <div class="priceBox">
            <p class="price">$${product.price}</p>
          </div>
        </div>
        ${ratingStars}
        <div class="stockContainer">
          <div class="stockBar">
            <div class="stockFill" style="width: ${Math.min(
              (product.stock / 100) * 100,
              100
            )}%; background-color: ${stockColor};"></div>
          </div>
          <p class="stockText" style="color: ${stockColor}; font-weight: 600; font-size: 12px;">
            ${product.stock} units · ${stockStatus}
          </p>
        </div>
      </div>
      <div class="imgBox">
        <img src="${image}" alt="${
      product.name
    }" loading="lazy" onerror="this.style.display='none'; this.parentElement.textContent='Sin imagen';">
      </div>
    `;

    article.addEventListener("click", () => {
      window.location.href = `product-detail.html?id=${product.id}&ref=pricing.html`;
    });

    cardsContainer.appendChild(article);
  });
}

document.addEventListener("DOMContentLoaded", function () {
  loadProducts();

  const tabs = document.querySelectorAll(".tab");
  tabs.forEach((tab) => {
    tab.addEventListener("click", function () {
      tabs.forEach((t) => {
        t.setAttribute("aria-selected", "false");
        t.setAttribute("tabindex", "-1");
      });
      this.setAttribute("aria-selected", "true");
      this.setAttribute("tabindex", "0");
      this.focus();

      const category = this.getAttribute("data-key");
      displayProductsByCategory(category);
    });

    tab.addEventListener("keydown", function (e) {
      const tabsList = Array.from(tabs);
      const currentIndex = tabsList.indexOf(this);

      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        const nextIndex = (currentIndex + 1) % tabsList.length;
        tabsList[nextIndex].focus();
        tabsList[nextIndex].click();
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        const prevIndex =
          (currentIndex - 1 + tabsList.length) % tabsList.length;
        tabsList[prevIndex].focus();
        tabsList[prevIndex].click();
      }
    });
  });
});
