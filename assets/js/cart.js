const CART_KEY = "capiship_cart";

// Get cart from localStorage
function getCart() {
  const cart = localStorage.getItem(CART_KEY);
  return cart ? JSON.parse(cart) : [];
}

// Save cart to localStorage
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartUI();
  window.dispatchEvent(new Event("cartUpdated"));
}

// Add product to cart
function addToCart(product) {
  let cart = getCart();

  // Check if product already exists in cart
  const existingItem = cart.find((item) => item.id === product.id);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.images ? product.images[0] : "",
      quantity: 1,
    });
  }

  saveCart(cart);
  showNotification(`✅ ${product.name} added to cart`);
}

// Remove product from cart
function removeFromCart(productId) {
  let cart = getCart();
  cart = cart.filter((item) => item.id !== productId);
  saveCart(cart);
}

// Update product quantity
function updateQuantity(productId, quantity) {
  let cart = getCart();
  const item = cart.find((item) => item.id === productId);

  if (item) {
    if (quantity <= 0) {
      removeFromCart(productId);
    } else {
      item.quantity = quantity;
      saveCart(cart);
    }
  }
}

// Get cart total
function getCartTotal() {
  const cart = getCart();
  return cart.reduce((total, item) => total + item.price * item.quantity, 0);
}

// Get total number of items in cart
function getCartItemCount() {
  const cart = getCart();
  return cart.reduce((count, item) => count + item.quantity, 0);
}

// Clear cart
function clearCart() {
  localStorage.removeItem(CART_KEY);
  updateCartUI();
}

// Update cart UI (executed when changes happen)
function updateCartUI() {
  const count = getCartItemCount();

  // Update cart badge in header
  const cartBadge = document.getElementById("cart-count");
  if (cartBadge) {
    cartBadge.textContent = count;
    cartBadge.style.display = count > 0 ? "inline-block" : "none";
  }

  if (document.getElementById("cart-items")) {
    renderCartPage();
  }
}

// Render cart page (if it exists)
function renderCartPage() {
  const cart = getCart();
  const cartItemsContainer = document.getElementById("cart-items");
  const totalContainer = document.getElementById("cart-total");

  if (!cartItemsContainer) return;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML =
      '<p class="empty-cart">🛒 Your cart is empty</p>';
    if (totalContainer) totalContainer.innerHTML = "<p>Total: $0.00</p>";
    return;
  }

  cartItemsContainer.innerHTML = cart
    .map(
      (item) => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}" class="cart-item-image">
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <p>Price: $${item.price.toFixed(2)}</p>
      </div>
      <div class="cart-item-quantity">
        <button onclick="updateQuantity(${item.id}, ${
        item.quantity - 1
      })">-</button>
        <input type="number" value="${
          item.quantity
        }" onchange="updateQuantity(${item.id}, parseInt(this.value))">
        <button onclick="updateQuantity(${item.id}, ${
        item.quantity + 1
      })">+</button>
      </div>
      <p class="cart-item-subtotal">$${(item.price * item.quantity).toFixed(
        2
      )}</p>
      <button onclick="removeFromCart(${
        item.id
      })" class="btn-remove">🗑️ Remove</button>
    </div>
  `
    )
    .join("");

  if (totalContainer) {
    const total = getCartTotal();
    totalContainer.innerHTML = `
      <div class="cart-summary">
        <h3>Total: $${total.toFixed(2)}</h3>
        <button onclick="checkout()" class="btn btn-primary">Checkout</button>
      </div>
    `;
  }
}

// Process checkout
async function checkout() {
  const cart = getCart();

  if (cart.length === 0) {
    alert("Your cart is empty");
    return;
  }

  const total = getCartTotal();

  // Show confirmation
  if (!confirm(`Confirm purchase for $${total.toFixed(2)}?`)) {
    return;
  }

  // Process the purchase
  const result = await processCheckout(cart, total);

  if (result && result.success) {
    alert(`✅ Purchase completed successfully!\nID: ${result.saleId}`);
    clearCart();
    window.location.href = "index.html"; // Redirect to home
  } else {
    alert("❌ Purchase error: " + (result?.message || "Please try again"));
  }
}

// Show temporary notification
function showNotification(message) {
  const notification = document.createElement("div");
  notification.className = "notification";
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.remove();
  }, 3000);
}

// Initialize cart when page loads
document.addEventListener("DOMContentLoaded", () => {
  updateCartUI();
});
