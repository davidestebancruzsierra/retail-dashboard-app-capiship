let currentProduct = null;
let selectedRating = 0;
let productReviews = [];

async function loadProduct() {
  const params = new URLSearchParams(window.location.search);
  const productId = parseInt(params.get("id"));

  if (!productId) {
    window.location.href = "shop.html";
    return;
  }

  const product = await getProductById(productId);
  if (!product) {
    window.location.href = "shop.html";
    return;
  }

  currentProduct = product;
  productReviews = product.reviews || [];

  const backLink = document.getElementById("back-link");
  const referrer =
    new URLSearchParams(window.location.search).get("ref") || "shop.html";
  backLink.href = referrer;

  renderProductDetail();
  renderReviews();
}

function renderProductDetail() {
  const image =
    currentProduct.images && currentProduct.images.length > 0
      ? currentProduct.images[0]
      : "assets/products/placeholder.jpg";

  document.getElementById("product-image").src = image;
  document.getElementById("product-category").textContent = currentProduct.type;
  document.getElementById("product-title").textContent = currentProduct.name;
  document.getElementById(
    "product-price"
  ).textContent = `$${currentProduct.price}`;
  document.getElementById("product-description").textContent =
    currentProduct.description;

  const ratingStars = document.getElementById("product-rating-stars");
  ratingStars.innerHTML = "⭐".repeat(
    Math.round(currentProduct.avgRating || 0)
  );

  document.getElementById("product-rating-count").textContent = `(${
    productReviews.length
  } ${productReviews.length === 1 ? "rating" : "ratings"})`;

  const stockIndicator = document.getElementById("stock-indicator");
  const stockStatus = document.getElementById("stock-status");
  const stockAmount = document.getElementById("stock-amount");

  stockAmount.textContent = `${currentProduct.stock} units available`;

  if (currentProduct.stock <= 10) {
    stockIndicator.classList.add("low");
    stockStatus.textContent = "Low Stock";
  } else if (currentProduct.stock <= 25) {
    stockIndicator.classList.add("medium");
    stockStatus.textContent = "Available";
  } else {
    stockStatus.textContent = "In Stock";
  }

  const qtyInput = document.getElementById("qty-input");
  qtyInput.max = currentProduct.stock;

  document.getElementById("qty-minus").addEventListener("click", () => {
    let qty = parseInt(qtyInput.value);
    if (qty > 1) qtyInput.value = qty - 1;
  });

  document.getElementById("qty-plus").addEventListener("click", () => {
    let qty = parseInt(qtyInput.value);
    if (qty < currentProduct.stock) qtyInput.value = qty + 1;
  });

  document
    .getElementById("add-to-cart-btn")
    .addEventListener("click", addToCartFromDetail);
}

function addToCartFromDetail() {
  const quantity = parseInt(document.getElementById("qty-input").value);

  for (let i = 0; i < quantity; i++) {
    addToCart({
      id: currentProduct.id,
      name: currentProduct.name,
      price: currentProduct.price,
      images: currentProduct.images,
    });
  }

  const btn = document.getElementById("add-to-cart-btn");
  const originalText = btn.textContent;
  btn.textContent = "✓ Added to Cart!";
  btn.style.background = "#27ae60";

  setTimeout(() => {
    btn.textContent = originalText;
    btn.style.background = "";
  }, 2000);
}

function renderReviews() {
  const reviewsList = document.getElementById("reviews-list");
  reviewsList.innerHTML = "";

  if (productReviews.length === 0) {
    reviewsList.innerHTML =
      "<p style='text-align: center; color: #999; padding: 40px 0;'>No reviews yet. Be the first to review this product!</p>";
    return;
  }

  productReviews.forEach((review) => {
    const reviewItem = document.createElement("div");
    reviewItem.className = "review-item";

    const date = new Date(review.date || Date.now()).toLocaleDateString();
    const stars = "⭐".repeat(review.rating || 0);

    reviewItem.innerHTML = `
      <div class="review-header">
        <div>
          <div class="review-author">${review.author || "Anonymous"}</div>
          <div class="review-date">${date}</div>
        </div>
        <div class="review-rating">${stars}</div>
      </div>
      <div class="review-text">${review.comment || review.text}</div>
    `;

    reviewsList.appendChild(reviewItem);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  loadProduct();

  const ratingButtons = document.querySelectorAll("#rating-selector button");
  ratingButtons.forEach((btn, index) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      selectedRating = parseInt(btn.dataset.rating);

      ratingButtons.forEach((b, i) => {
        if (i < selectedRating) {
          b.classList.add("selected");
        } else {
          b.classList.remove("selected");
        }
      });
    });
  });

  document
    .getElementById("review-form")
    .addEventListener("submit", async (e) => {
      e.preventDefault();

      if (selectedRating === 0) {
        alert("Please select a rating");
        return;
      }

      const author = document.getElementById("reviewer-name").value;
      const comment = document.getElementById("reviewer-comment").value;

      await addReview(currentProduct.id, {
        author,
        rating: selectedRating,
        comment,
        date: new Date().toISOString(),
      });

      document.getElementById("review-form").reset();
      document
        .querySelectorAll("#rating-selector button")
        .forEach((b) => b.classList.remove("selected"));
      selectedRating = 0;

      loadProduct();

      alert("Review submitted successfully!");
    });
});
