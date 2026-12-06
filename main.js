// Shared LocalStorage Helpers, Navigation, Notifications & Product Card Renderer
const STORAGE_KEYS = {
  CART: "shopease_cart",
  WISHLIST: "shopease_wishlist",
  USERS: "shopease_users",
  CURRENT_USER: "shopease_currentUser",
  ORDERS: "shopease_orders",
  NEWSLETTER: "shopease_newsletter"
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null || raw === undefined || raw === "") {
      return fallback;
    }
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch (err) {
    console.warn(`Invalid JSON in LocalStorage for key "${key}". Resetting fallback.`, err);
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.error(`Failed writing LocalStorage key "${key}":`, err);
    showToast("Storage limit or browser restriction encountered.", "error");
    return false;
  }
}

function formatMoney(amount) {
  const num = Number(amount);
  return `$${(Number.isFinite(num) ? num : 0).toFixed(2)}`;
}

function showToast(message, type = "info") {
  let container = document.getElementById("toastContainer");
  if (!container) {
    container = document.createElement("div");
    container.id = "toastContainer";
    container.className = "toast-container";
    container.setAttribute("aria-live", "polite");
    document.body.appendChild(container);
  }
  const toast = document.createElement("div");
  toast.className = `toast ${type === "success" ? "success" : ""}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(8px)";
    toast.style.transition = "all 0.2s ease";
    setTimeout(() => toast.remove(), 220);
  }, 2800);
}

function handleImageError(imgEl, fallbackSrc = "assets/images/fallback.svg") {
  if (!imgEl || imgEl.dataset.fallbackApplied === "true") return;
  imgEl.dataset.fallbackApplied = "true";
  imgEl.src = fallbackSrc;
}

function getProductById(productId) {
  if (typeof PRODUCTS === "undefined" || !Array.isArray(PRODUCTS)) return null;
  return PRODUCTS.find((p) => p.id === productId) || null;
}

function updateHeaderCounts() {
  const cart = readStorage(STORAGE_KEYS.CART, []);
  const wishlist = readStorage(STORAGE_KEYS.WISHLIST, []);
  const cartTotalQty = Array.isArray(cart)
    ? cart.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
    : 0;
  const wishCount = Array.isArray(wishlist) ? wishlist.length : 0;

  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    el.textContent = String(cartTotalQty);
  });
  document.querySelectorAll("[data-wishlist-count]").forEach((el) => {
    el.textContent = String(wishCount);
  });
}

function renderStars(rating) {
  const safeRating = Math.max(0, Math.min(5, Number(rating) || 0));
  const full = Math.round(safeRating);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

function createProductCardHTML(product) {
  if (!product || !product.id) return "";
  const wishlist = readStorage(STORAGE_KEYS.WISHLIST, []);
  const isWished = wishlist.includes(product.id);
  const fallback = product.fallbackImage || "assets/images/fallback.svg";
  const imgSrc = product.image || fallback;
  const outOfStock = Number(product.stock) <= 0;

  return `
    <article class="product-card" data-product-id="${product.id}">
      <div class="product-img-wrap">
        <a href="product-details.html?id=${encodeURIComponent(product.id)}" aria-label="View ${product.name}">
          <img
            src="${imgSrc}"
            alt="${product.name}"
            loading="lazy"
            onerror="handleImageError(this, '${fallback}')"
          />
        </a>
        ${product.discount ? `<span class="discount-badge">-${product.discount}%</span>` : ""}
        <button
          type="button"
          class="wishlist-toggle-btn ${isWished ? "active" : ""}"
          aria-label="${isWished ? "Remove from wishlist" : "Add to wishlist"}"
          onclick="toggleWishlist('${product.id}', this)"
        >${isWished ? "♥" : "♡"}</button>
      </div>
      <div class="product-body">
        <span class="product-cat">${product.category}</span>
        <h3 class="product-title">
          <a href="product-details.html?id=${encodeURIComponent(product.id)}">${product.name}</a>
        </h3>
        <div class="product-rating">
          <span class="stars">${renderStars(product.rating)}</span>
          <strong>${Number(product.rating).toFixed(1)}</strong>
          <span>(${product.reviewsCount || 0})</span>
        </div>
        <div class="product-price-row">
          <span class="current-price">${formatMoney(product.price)}</span>
          ${product.originalPrice > product.price ? `<span class="original-price">${formatMoney(product.originalPrice)}</span>` : ""}
        </div>
      </div>
      <div class="product-actions">
        <button
          type="button"
          class="btn btn-primary btn-sm"
          ${outOfStock ? "disabled" : ""}
          onclick="addToCart('${product.id}', 1)"
        >${outOfStock ? "Out of Stock" : "Add to Cart"}</button>
        <a
          href="product-details.html?id=${encodeURIComponent(product.id)}"
          class="btn btn-outline btn-sm"
        >Details</a>
      </div>
    </article>
  `;
}

function renderProductsGrid(containerId, productList, emptyMessage = "No products match your selection.") {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (!Array.isArray(productList) || productList.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <h3>Nothing Found Here</h3>
        <p>${emptyMessage}</p>
        <a href="products.html" class="btn btn-primary">Browse All Products</a>
      </div>
    `;
    return;
  }

  container.innerHTML = productList.map(createProductCardHTML).join("");
}

function initSharedChrome() {
  updateHeaderCounts();

  const hamburger = document.getElementById("hamburgerBtn");
  const navLinks = document.getElementById("navLinks");
  if (hamburger && navLinks) {
    hamburger.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      hamburger.setAttribute("aria-expanded", String(isOpen));
    });
  }

  document.querySelectorAll("[data-nav-search]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = form.querySelector("input[type='search'], input[type='text']");
      const query = (input ? input.value : "").trim();
      const target = query
        ? `products.html?search=${encodeURIComponent(query)}`
        : "products.html";
      window.location.href = target;
    });
  });

  const newsletterForm = document.getElementById("newsletterForm");
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const emailInput = document.getElementById("newsletterEmail");
      const msgEl = document.getElementById("newsletterMessage");
      const email = (emailInput ? emailInput.value : "").trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!email || !emailRegex.test(email)) {
        if (msgEl) {
          msgEl.textContent = "Please enter a valid email address.";
          msgEl.style.color = "#FFE0D2";
        }
        showToast("Please enter a valid email address.", "error");
        return;
      }

      const list = readStorage(STORAGE_KEYS.NEWSLETTER, []);
      if (!list.includes(email.toLowerCase())) {
        list.push(email.toLowerCase());
        writeStorage(STORAGE_KEYS.NEWSLETTER, list);
      }

      if (msgEl) {
        msgEl.textContent = "You're subscribed! Enjoy 15% off with code EASE15.";
        msgEl.style.color = "#FFFDFB";
      }
      emailInput.value = "";
      showToast("Subscribed to ShopEase newsletter!", "success");
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initSharedChrome();

  const page = document.body.dataset.page;
  if (page === "home" && typeof initHomePage === "function") initHomePage();
  if (page === "shop" && typeof initShopPage === "function") initShopPage();
  if (page === "details" && typeof initProductDetailsPage === "function") initProductDetailsPage();
  if (page === "cart" && typeof renderCart === "function") renderCart();
  if (page === "wishlist" && typeof renderWishlistPage === "function") renderWishlistPage();
  if (page === "checkout" && typeof initCheckoutPage === "function") initCheckoutPage();
  if (page === "order-success" && typeof initOrderSuccessPage === "function") initOrderSuccessPage();
  if (page === "auth" && typeof initAuthPage === "function") initAuthPage();
  if (page === "profile" && typeof initProfilePage === "function") initProfilePage();
  if (page === "contact" && typeof initContactPage === "function") initContactPage();
});
