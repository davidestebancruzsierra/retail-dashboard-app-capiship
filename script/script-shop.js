let allProducts = [];
let filteredProducts = [];

async function loadShopProducts() {
  allProducts = await getAllProducts();
  filteredProducts = [...allProducts];
  renderProducts();
  updateProductCount();
}

function applyFilters() {
  const searchQuery = document
    .getElementById("search-input")
    .value.toLowerCase();
  const category = document
    .getElementById("category-filter")
    .value.toLowerCase();
  const minPrice = parseFloat(document.getElementById("price-min").value) || 0;
  const maxPrice =
    parseFloat(document.getElementById("price-max").value) || Infinity;

  filteredProducts = allProducts.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery) ||
      product.description.toLowerCase().includes(searchQuery);

    const matchesCategory =
      !category || product.group.toLowerCase() === category;

    const matchesPrice = product.price >= minPrice && product.price <= maxPrice;

    return matchesSearch && matchesCategory && matchesPrice;
  });

  sortProducts();
  renderProducts();
  updateProductCount();
}

function sortProducts() {
  const sortValue = document.getElementById("sort-select").value;

  switch (sortValue) {
    case "price-low":
      filteredProducts.sort((a, b) => a.price - b.price);
      break;
    case "price-high":
      filteredProducts.sort((a, b) => b.price - a.price);
      break;
    case "name":
      filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "rating":
      filteredProducts.sort((a, b) => b.avgRating - a.avgRating);
      break;
  }
}

function renderProducts() {
  const container = document.getElementById("shop-products");
  container.innerHTML = "";

  if (filteredProducts.length === 0) {
    container.innerHTML =
      '<p style="grid-column: 1/-1; text-align: center; padding: 40px;">No products found. Try adjusting your filters.</p>';
    return;
  }

  filteredProducts.forEach((product) => {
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

    const card = document.createElement("article");
    card.className = "card";
    card.style.cursor = "pointer";
    card.innerHTML = `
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
    }" loading="lazy" onerror="this.style.display='none'; this.parentElement.textContent='No image available';">
      </div>
    `;

    card.addEventListener("click", () => {
      window.location.href = `product-detail.html?id=${product.id}&ref=shop.html`;
    });

    container.appendChild(card);
  });
}

function updateProductCount() {
  document.getElementById("product-count").textContent =
    filteredProducts.length;
}

function resetFilters() {
  document.getElementById("search-input").value = "";
  document.getElementById("price-min").value = "";
  document.getElementById("price-max").value = "";
  document.getElementById("category-filter").value = "";
  document.getElementById("sort-select").value = "";
  filteredProducts = [...allProducts];
  renderProducts();
  updateProductCount();
}

document.addEventListener("DOMContentLoaded", () => {
  loadShopProducts();

  document
    .getElementById("apply-filters")
    .addEventListener("click", applyFilters);

  document
    .getElementById("search-input")
    .addEventListener("input", applyFilters);

  document
    .getElementById("category-filter")
    .addEventListener("change", applyFilters);

  document.getElementById("price-min").addEventListener("input", applyFilters);
  document.getElementById("price-max").addEventListener("input", applyFilters);

  document.getElementById("sort-select").addEventListener("change", () => {
    sortProducts();
    renderProducts();
  });

  document
    .getElementById("reset-filters")
    .addEventListener("click", resetFilters);
});
