// API Helper - Functions to consume the backend
const API_URL = "http://localhost:3000/api";

// --- PRODUCTS ---

// Get all products
async function getAllProducts() {
  try {
    const res = await fetch(`${API_URL}/products`);
    if (!res.ok) throw new Error("Error fetching products");
    return await res.json();
  } catch (error) {
    console.error("Error in getAllProducts:", error);
    return [];
  }
}

// Get a product by ID
async function getProductById(id) {
  try {
    const res = await fetch(`${API_URL}/products/${id}`);
    if (!res.ok) throw new Error("Product not found");
    return await res.json();
  } catch (error) {
    console.error("Error in getProductById:", error);
    return null;
  }
}

// Get products by category (group)
async function getProductsByCategory(group) {
  try {
    const res = await fetch(`${API_URL}/products/category/${group}`);
    if (!res.ok) throw new Error("Error fetching category");
    return await res.json();
  } catch (error) {
    console.error("Error in getProductsByCategory:", error);
    return [];
  }
}

// Search products
async function searchProducts(query) {
  try {
    const res = await fetch(`${API_URL}/search?q=${encodeURIComponent(query)}`);
    if (!res.ok) throw new Error("Search error");
    return await res.json();
  } catch (error) {
    console.error("Error in searchProducts:", error);
    return [];
  }
}

// --- REVIEWS ---

// Add a review to a product
async function addReview(productId, rating, comment) {
  try {
    const res = await fetch(`${API_URL}/products/${productId}/reviews`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        rating: Number(rating),
        comment,
      }),
    });

    if (!res.ok) throw new Error("Error adding review");
    return await res.json();
  } catch (error) {
    console.error("Error in addReview:", error);
    return null;
  }
}

// --- CART & CHECKOUT ---

// Process checkout
async function processCheckout(cart, total) {
  try {
    const res = await fetch(`${API_URL}/cart/checkout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        cart,
        total,
      }),
    });

    if (!res.ok) throw new Error("Checkout error");
    return await res.json();
  } catch (error) {
    console.error("Error in processCheckout:", error);
    return null;
  }
}

// --- DASHBOARD (ADMIN) ---

// Get dashboard statistics
async function getDashboardStats() {
  try {
    const res = await fetch(`${API_URL}/dashboard/stats`);
    if (!res.ok) throw new Error("Error fetching statistics");
    return await res.json();
  } catch (error) {
    console.error("Error in getDashboardStats:", error);
    return null;
  }
}

// --- ADMIN OPERATIONS ---

// Create product (admin)
async function createProduct(productData) {
  try {
    const res = await fetch(`${API_URL}/products`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(productData),
    });

    if (!res.ok) throw new Error("Error creating product");
    return await res.json();
  } catch (error) {
    console.error("Error in createProduct:", error);
    return null;
  }
}

// Update product (admin)
async function updateProduct(id, productData) {
  try {
    const res = await fetch(`${API_URL}/products/${id}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(productData),
    });

    if (!res.ok) throw new Error("Error updating product");
    return await res.json();
  } catch (error) {
    console.error("Error in updateProduct:", error);
    return null;
  }
}

// Delete product (admin)
async function deleteProduct(id) {
  try {
    const res = await fetch(`${API_URL}/products/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!res.ok) throw new Error("Error deleting product");
    return await res.json();
  } catch (error) {
    console.error("Error in deleteProduct:", error);
    return null;
  }
}

// --- REVIEW OPERATIONS ---

// Add review to a product
async function addReview(productId, review) {
  try {
    const res = await fetch(`${API_URL}/products/${productId}/reviews`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        author: review.author,
        rating: review.rating,
        comment: review.comment,
        date: review.date || new Date().toISOString(),
      }),
    });

    if (!res.ok) throw new Error("Error adding review");
    return await res.json();
  } catch (error) {
    console.error("Error in addReview:", error);
    return null;
  }
}

// Get reviews for a product
async function getProductReviews(productId) {
  try {
    const product = await getProductById(productId);
    return product ? product.reviews || [] : [];
  } catch (error) {
    console.error("Error in getProductReviews:", error);
    return [];
  }
}

// Get review statistics
async function getReviewStats(productId) {
  try {
    const res = await fetch(`${API_URL}/products/${productId}/reviews/stats`);
    if (!res.ok) throw new Error("Error fetching statistics");
    return await res.json();
  } catch (error) {
    console.error("Error in getReviewStats:", error);
    return null;
  }
}
