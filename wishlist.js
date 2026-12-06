// Wishlist Management & Rendering
function getWishlist() {
  const list = readStorage(STORAGE_KEYS.WISHLIST, []);
  return Array.isArray(list) ? list : [];
}

function saveWishlist(list) {
  const unique = [...new Set(list)];
  writeStorage(STORAGE_KEYS.WISHLIST, unique);
  updateHeaderCounts();
}

function toggleWishlist(productId, btnEl = null) {
  const product = getProductById(productId);
  if (!product) {
    showToast("Product not found.", "error");
    return;
  }

  const list = getWishlist();
  const exists = list.includes(productId);
  let nextList;

  if (exists) {
    nextList = list.filter((id) => id !== productId);
    showToast(`Removed "${product.name}" from wishlist.`);
  } else {
    nextList = [...list, productId];
    showToast(`Saved "${product.name}" to wishlist!`, "success");
  }

  saveWishlist(nextList);

  if (btnEl) {
    btnEl.classList.toggle("active", !exists);
    btnEl.textContent = !exists ? "♥" : "♡";
    btnEl.setAttribute("aria-label", !exists ? "Remove from wishlist" : "Add to wishlist");
  }

  if (document.body.dataset.page === "wishlist") {
    renderWishlistPage();
  }
}

function moveWishlistToCart(productId) {
  const added = addToCart(productId, 1);
  if (added) {
    const nextList = getWishlist().filter((id) => id !== productId);
    saveWishlist(nextList);
    if (document.body.dataset.page === "wishlist") {
      renderWishlistPage();
    }
  }
}

function renderWishlistPage() {
  const container = document.getElementById("wishlistGrid");
  if (!container) return;

  const ids = getWishlist();
  const items = ids.map(getProductById).filter(Boolean);

  if (items.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <h3>Your Wishlist is Empty</h3>
        <p>Tap the heart icon on any product to save it for later.</p>
        <a href="products.html" class="btn btn-primary">Explore Products</a>
      </div>
    `;
    return;
  }

  container.innerHTML = items.map((product) => {
    const fallback = product.fallbackImage || "assets/images/fallback.svg";
    const outOfStock = Number(product.stock) <= 0;
    return `
      <article class="product-card">
        <div class="product-img-wrap">
          <a href="product-details.html?id=${encodeURIComponent(product.id)}">
            <img
              src="${product.image || fallback}"
              alt="${product.name}"
              onerror="handleImageError(this, '${fallback}')"
            />
          </a>
          ${product.discount ? `<span class="discount-badge">-${product.discount}%</span>` : ""}
        </div>
        <div class="product-body">
          <span class="product-cat">${product.category}</span>
          <h3 class="product-title">
            <a href="product-details.html?id=${encodeURIComponent(product.id)}">${product.name}</a>
          </h3>
          <div class="product-price-row">
            <span class="current-price">${formatMoney(product.price)}</span>
            ${product.originalPrice > product.price ? `<span class="original-price">${formatMoney(product.originalPrice)}</span>` : ""}
          </div>
        </div>
        <div class="product-actions" style="grid-template-columns: 1fr 1fr;">
          <button
            type="button"
            class="btn btn-primary btn-sm"
            ${outOfStock ? "disabled" : ""}
            onclick="moveWishlistToCart('${product.id}')"
          >${outOfStock ? "Out of Stock" : "Move to Cart"}</button>
          <button
            type="button"
            class="btn btn-outline btn-sm"
            onclick="toggleWishlist('${product.id}')"
          >Remove</button>
        </div>
      </article>
    `;
  }).join("");
}
