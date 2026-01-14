let dashboardData = null;
let allProducts = [];
let editingProductId = null;

async function loadDashboard() {
  dashboardData = await getDashboardStats();
  allProducts = await getAllProducts();

  if (dashboardData) {
    updateStats();
    createCharts();
  }

  displayProducts();
  displayKeywords();
}

function updateStats() {
  const totalSales = dashboardData.totalSales || 0;
  const totalRevenue = dashboardData.totalRevenue || 0;
  const avgOrderValue =
    totalSales > 0 ? (totalRevenue / totalSales).toFixed(2) : 0;

  document.getElementById("stat-sales").textContent = totalSales;
  document.getElementById("stat-products").textContent = allProducts.length;
  document.getElementById(
    "stat-revenue"
  ).textContent = `$${totalRevenue.toFixed(2)}`;
  document.getElementById("stat-avg").textContent = `$${avgOrderValue}`;
}

function createCharts() {
  const categoryRevenue = dashboardData.categoryRevenue || {};
  createChart(
    "chart-revenue",
    "Revenue by Category",
    Object.keys(categoryRevenue),
    Object.values(categoryRevenue),
    "doughnut"
  );

  const orderLabels = ["Week 1", "Week 2", "Week 3", "Week 4"];
  const orderData = [5, 8, 12, dashboardData.totalSales || 0];
  createChart(
    "chart-orders",
    "Orders Over Time",
    orderLabels,
    orderData,
    "line"
  );

  const topProducts = allProducts.slice(0, 5);
  const stockLabels = topProducts.map((p) => p.name);
  const stockData = topProducts.map((p) => p.stock);
  createChart("chart-stock", "Stock Levels", stockLabels, stockData, "bar");

  const categories = [
    "food",
    "pharmacy",
    "groceries",
    "travel",
    "souvenirs",
    "emergency",
  ];
  const categoryCount = categories.map(
    (cat) => allProducts.filter((p) => p.group === cat).length
  );
  createChart(
    "chart-distribution",
    "Products by Category",
    categories.map((c) => c.toUpperCase()),
    categoryCount,
    "pie"
  );
}

function createChart(canvasId, label, labels, data, type) {
  const ctx = document.getElementById(canvasId).getContext("2d");

  const colors = [
    "#e74c3c",
    "#3498db",
    "#2ecc71",
    "#f39c12",
    "#9b59b6",
    "#1abc9c",
    "#34495e",
    "#e67e22",
    "#95a5a6",
    "#c0392b",
  ];

  new Chart(ctx, {
    type: type,
    data: {
      labels: labels,
      datasets: [
        {
          label: label,
          data: data,
          backgroundColor: colors.slice(0, labels.length),
          borderColor: "#fff",
          borderWidth: 2,
          tension: 0.4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          position: type === "line" ? "bottom" : "right",
        },
      },
      scales:
        type === "line"
          ? {
              y: { beginAtZero: true },
            }
          : {},
    },
  });
}

function displayProducts() {
  const tbody = document.getElementById("products-tbody");
  tbody.innerHTML = "";

  allProducts.forEach((product) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${product.id}</td>
      <td>${product.name}</td>
      <td>$${product.price}</td>
      <td>${product.stock}</td>
      <td>${product.group}</td>
      <td>
        <div class="product-actions">
          <button class="btn-edit" onclick="editProduct(${product.id})">Edit</button>
          <button class="btn-delete" onclick="deleteProductConfirm(${product.id})">Delete</button>
        </div>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function editProduct(productId) {
  const product = allProducts.find((p) => p.id === productId);
  if (!product) return;

  editingProductId = productId;
  document.getElementById("form-name").value = product.name;
  document.getElementById("form-type").value = product.type;
  document.getElementById("form-price").value = product.price;
  document.getElementById("form-stock").value = product.stock;
  document.getElementById("form-category").value = product.group;
  document.getElementById("form-description").value = product.description || "";

  document
    .querySelector(".product-form")
    .scrollIntoView({ behavior: "smooth" });
}

async function saveProduct() {
  const name = document.getElementById("form-name").value.trim();
  const type = document.getElementById("form-type").value.trim();
  const price = parseFloat(document.getElementById("form-price").value);
  const stock = parseInt(document.getElementById("form-stock").value);
  const category = document.getElementById("form-category").value;
  const description = document.getElementById("form-description").value.trim();

  if (!name || !type || !price || stock < 0 || !category) {
    alert("Please fill in all required fields");
    return;
  }

  const productData = {
    name,
    type,
    price,
    stock,
    group: category,
    description,
  };

  let result;
  if (editingProductId) {
    result = await updateProduct(editingProductId, productData);
    if (result) {
      alert("✅ Product updated successfully!");
    } else {
      alert("❌ Error updating product");
    }
  } else {
    result = await createProduct(productData);
    if (result) {
      alert("✅ Product created successfully!");
    } else {
      alert("❌ Error creating product");
    }
  }

  cancelEditForm();
  loadDashboard();
}

async function deleteProductConfirm(productId) {
  const product = allProducts.find((p) => p.id === productId);
  if (!confirm(`Delete "${product.name}"?`)) return;

  const result = await deleteProduct(productId);
  if (result) {
    alert("✅ Product deleted successfully!");
    loadDashboard();
  } else {
    alert("❌ Error deleting product");
  }
}

function cancelEditForm() {
  editingProductId = null;
  document.getElementById("form-name").value = "";
  document.getElementById("form-type").value = "";
  document.getElementById("form-price").value = "";
  document.getElementById("form-stock").value = "";
  document.getElementById("form-category").value = "";
  document.getElementById("form-description").value = "";
}

function displayKeywords() {
  const keywordsList = dashboardData.topKeywords || [];
  const container = document.getElementById("keywords-list");
  container.innerHTML = "";

  if (keywordsList.length === 0) {
    container.innerHTML = "<p>No review keywords yet</p>";
    return;
  }

  keywordsList.forEach((item) => {
    const badge = document.createElement("div");
    badge.className = "keyword-badge";
    badge.innerHTML = `<strong>${item.word}</strong>${item.count} mentions`;
    container.appendChild(badge);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  loadDashboard();

  const tabs = document.querySelectorAll(".dashboard-tab");
  const tabContents = document.querySelectorAll(".tab-content");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const tabName = tab.getAttribute("data-tab");

      tabs.forEach((t) => t.classList.remove("active"));
      tabContents.forEach((tc) => tc.classList.remove("active"));

      tab.classList.add("active");
      document.getElementById(tabName).classList.add("active");
    });
  });

  document
    .getElementById("btn-save-product")
    .addEventListener("click", saveProduct);
  document
    .getElementById("btn-cancel-form")
    .addEventListener("click", cancelEditForm);
});
