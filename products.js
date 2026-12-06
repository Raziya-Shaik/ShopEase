// Homepage Sections, Shop Filtering/Sorting/Search & Product Details Logic
let shopState = {
  search: "",
  category: "All Products",
  minPrice: null,
  maxPrice: null,
  sortBy: "popular"
};

function initHomePage() {
  if (typeof PRODUCTS === "undefined") return;

  const catGrid = document.getElementById("homeCategoriesGrid");
  if (catGrid && typeof CATEGORIES !== "undefined") {
    catGrid.innerHTML = CATEGORIES.map((cat) => {
      const count = PRODUCTS.filter((p) => p.category === cat.slug).length;
      return `
        <a href="products.html?category=${encodeURIComponent(cat.slug)}" class="category-card">
          <img
            src="${cat.image}"
            alt="${cat.name}"
            onerror="handleImageError(this, 'assets/images/fallback.svg')"
          />
          <h3>${cat.name}</h3>
          <span>${count} items</span>
        </a>
      `;
    }).join("");
  }

  const trending = PRODUCTS.filter((p) => p.trending).slice(0, 8);
  renderProductsGrid("trendingProductsGrid", trending);

  const arrivals = [...PRODUCTS]
    .sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded))
    .slice(0, 4);
  renderProductsGrid("newArrivalsGrid", arrivals);

  const reviewsGrid = document.getElementById("customerReviewsGrid");
  if (reviewsGrid && typeof CUSTOMER_REVIEWS !== "undefined") {
    reviewsGrid.innerHTML = CUSTOMER_REVIEWS.map((rev) => `
      <article class="review-card">
        <div class="stars">${renderStars(rev.rating)}</div>
        <p>"${rev.comment}"</p>
        <div class="reviewer-meta">
          <strong>${rev.name}</strong>
          <span>${rev.location} • ${rev.product}</span>
        </div>
      </article>
    `).join("");
  }
}

function getFilteredAndSortedProducts() {
  if (typeof PRODUCTS === "undefined" || !Array.isArray(PRODUCTS)) return [];

  let list = PRODUCTS.filter((item) => {
    if (shopState.category && shopState.category !== "All Products") {
      if (item.category.toLowerCase() !== shopState.category.toLowerCase()) {
        return false;
      }
    }

    if (shopState.search) {
      const q = shopState.search.toLowerCase();
      const matchName = (item.name || "").toLowerCase().includes(q);
      const matchCat = (item.category || "").toLowerCase().includes(q);
      const matchDesc = (item.description || "").toLowerCase().includes(q);
      if (!matchName && !matchCat && !matchDesc) return false;
    }

    if (shopState.minPrice !== null && Number(item.price) < shopState.minPrice) {
      return false;
    }

    if (shopState.maxPrice !== null && Number(item.price) > shopState.maxPrice) {
      return false;
    }

    return true;
  });

  switch (shopState.sortBy) {
    case "price-asc":
      list.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      list.sort((a, b) => b.price - a.price);
      break;
    case "rating-desc":
      list.sort((a, b) => b.rating - a.rating);
      break;
    case "newest":
      list.sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded));
      break;
    case "popular":
    default:
      list.sort((a, b) => (b.reviewsCount || 0) - (a.reviewsCount || 0));
      break;
  }

  return list;
}

function updateShopView() {
  const filtered = getFilteredAndSortedProducts();
  const countEl = document.getElementById("resultsCount");
  if (countEl) {
    const label = filtered.length === 1 ? "product" : "products";
    countEl.textContent = `Showing ${filtered.length} ${label}`;
  }

  document.querySelectorAll(".cat-filter-btn").forEach((btn) => {
    const isActive = btn.dataset.category === shopState.category;
    btn.classList.toggle("active", isActive);
  });

  const emptyMsg = shopState.search
    ? `No products matched "${shopState.search}" with your active filters.`
    : "No products matched your selected category or price range.";

  renderProductsGrid("shopProductsGrid", filtered, emptyMsg);
}

function initShopPage() {
  const params = new URLSearchParams(window.location.search);
  const urlCategory = params.get("category");
  const urlSearch = params.get("search");

  if (urlCategory) {
    const validCat = ["All Products", ...CATEGORIES.map((c) => c.slug)].find(
      (c) => c.toLowerCase() === urlCategory.toLowerCase()
    );
    if (validCat) shopState.category = validCat;
  }
  if (urlSearch) {
    shopState.search = urlSearch.trim();
  }

  const searchInput = document.getElementById("shopSearchInput");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const minPriceInput = document.getElementById("minPriceInput");
  const maxPriceInput = document.getElementById("maxPriceInput");
  const applyPriceBtn = document.getElementById("applyPriceBtn");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");
  const sortSelect = document.getElementById("sortSelect");

  if (searchInput) {
    searchInput.value = shopState.search;
    searchInput.addEventListener("input", () => {
      shopState.search = searchInput.value.trim();
      updateShopView();
    });
  }

  if (clearSearchBtn) {
    clearSearchBtn.addEventListener("click", () => {
      shopState.search = "";
      if (searchInput) searchInput.value = "";
      updateShopView();
    });
  }

  document.querySelectorAll(".cat-filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      shopState.category = btn.dataset.category || "All Products";
      updateShopView();
    });
  });

  if (applyPriceBtn) {
    applyPriceBtn.addEventListener("click", () => {
      const minVal = minPriceInput && minPriceInput.value !== "" ? Number(minPriceInput.value) : null;
      const maxVal = maxPriceInput && maxPriceInput.value !== "" ? Number(maxPriceInput.value) : null;

      if (minVal !== null && (Number.isNaN(minVal) || minVal < 0)) {
        showToast("Minimum price must be 0 or higher.", "error");
        return;
      }
      if (maxVal !== null && (Number.isNaN(maxVal) || maxVal < 0)) {
        showToast("Maximum price must be 0 or higher.", "error");
        return;
      }
      if (minVal !== null && maxVal !== null && minVal > maxVal) {
        showToast("Minimum price cannot exceed maximum price.", "error");
        return;
      }

      shopState.minPrice = minVal;
      shopState.maxPrice = maxVal;
      updateShopView();
    });
  }

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener("click", () => {
      shopState = {
        search: "",
        category: "All Products",
        minPrice: null,
        maxPrice: null,
        sortBy: "popular"
      };
      if (searchInput) searchInput.value = "";
      if (minPriceInput) minPriceInput.value = "";
      if (maxPriceInput) maxPriceInput.value = "";
      if (sortSelect) sortSelect.value = "popular";
      updateShopView();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      shopState.sortBy = sortSelect.value;
      updateShopView();
    });
  }

  updateShopView();
}

function initProductDetailsPage() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const container = document.getElementById("productDetailsContainer");
  if (!container) return;

  const product = getProductById(id);
  if (!product) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>Product Not Found</h3>
        <p>We couldn't find a product matching ID "${id || "unknown"}".</p>
        <a href="products.html" class="btn btn-primary">Back to All Products</a>
      </div>
    `;
    return;
  }

  let selectedColor = (product.colors && product.colors[0]) || "Default";
  let selectedSize = (product.sizes && product.sizes[0]) || "Standard";
  let qty = 1;
  const maxStock = Math.max(0, Number(product.stock) || 0);
  const wishlist = readStorage(STORAGE_KEYS.WISHLIST, []);
  const isWished = wishlist.includes(product.id);
  const fallback = product.fallbackImage || "assets/images/fallback.svg";

  container.innerHTML = `
    <div class="details-grid">
      <div class="details-gallery">
        <img
          src="${product.image || fallback}"
          alt="${product.name}"
          onerror="handleImageError(this, '${fallback}')"
        />
      </div>
      <div>
        <span class="section-tag">${product.category}</span>
        <h1 style="font-size: 2rem; font-weight: 800; margin-bottom: 10px;">${product.name}</h1>
        <div class="product-rating" style="margin-bottom: 14px;">
          <span class="stars">${renderStars(product.rating)}</span>
          <strong>${Number(product.rating).toFixed(1)}</strong>
          <span>(${product.reviewsCount} verified reviews)</span>
          <span>• SKU: ${product.id}</span>
        </div>

        <div class="product-price-row" style="margin-bottom: 18px;">
          <span class="current-price" style="font-size: 1.75rem;">${formatMoney(product.price)}</span>
          ${product.originalPrice > product.price ? `<span class="original-price" style="font-size: 1.05rem;">${formatMoney(product.originalPrice)}</span>` : ""}
          ${product.discount ? `<span class="floating-pill">Save ${product.discount}%</span>` : ""}
        </div>

        <p style="color: var(--muted-grey); margin-bottom: 18px;">${product.description}</p>

        <div style="background: var(--light-pink); padding: 14px 16px; border-radius: var(--radius-sm); border: 1px solid var(--border-color); margin-bottom: 20px; font-size: 0.9rem;">
          <strong>Specifications:</strong> ${product.specifications || "Standard ShopEase quality specs"}
        </div>

        ${product.colors && product.colors.length ? `
          <div class="form-group">
            <label>Color: <strong id="selectedColorLabel">${selectedColor}</strong></label>
            <div class="option-chips" id="colorChips">
              ${product.colors.map((c, idx) => `
                <button type="button" class="chip-btn ${idx === 0 ? "active" : ""}" data-color="${c}">${c}</button>
              `).join("")}
            </div>
          </div>
        ` : ""}

        ${product.sizes && product.sizes.length ? `
          <div class="form-group">
            <label>Size / Option: <strong id="selectedSizeLabel">${selectedSize}</strong></label>
            <div class="option-chips" id="sizeChips">
              ${product.sizes.map((s, idx) => `
                <button type="button" class="chip-btn ${idx === 0 ? "active" : ""}" data-size="${s}">${s}</button>
              `).join("")}
            </div>
          </div>
        ` : ""}

        <p style="font-size: 0.9rem; font-weight: 600; color: ${maxStock > 0 ? "var(--emerald)" : "var(--danger)"}; margin-bottom: 16px;">
          ${maxStock > 0 ? `In Stock (${maxStock} units available)` : "Currently Out of Stock"}
        </p>

        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-bottom: 20px;">
          <div class="qty-box">
            <button type="button" id="decDetailQty" aria-label="Decrease quantity">-</button>
            <span id="detailQtyVal">${qty}</span>
            <button type="button" id="incDetailQty" aria-label="Increase quantity">+</button>
          </div>
          <button
            type="button"
            id="detailAddCartBtn"
            class="btn btn-primary"
            ${maxStock <= 0 ? "disabled" : ""}
          >${maxStock <= 0 ? "Out of Stock" : "Add to Cart"}</button>
          <button
            type="button"
            id="detailWishBtn"
            class="btn btn-outline"
          >${isWished ? "♥ In Wishlist" : "♡ Add to Wishlist"}</button>
          <a href="products.html" class="btn btn-secondary">Continue Shopping</a>
        </div>
      </div>
    </div>
  `;

  document.querySelectorAll("#colorChips .chip-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#colorChips .chip-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedColor = btn.dataset.color;
      const lbl = document.getElementById("selectedColorLabel");
      if (lbl) lbl.textContent = selectedColor;
    });
  });

  document.querySelectorAll("#sizeChips .chip-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#sizeChips .chip-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedSize = btn.dataset.size;
      const lbl = document.getElementById("selectedSizeLabel");
      if (lbl) lbl.textContent = selectedSize;
    });
  });

  const qtyEl = document.getElementById("detailQtyVal");
  document.getElementById("decDetailQty")?.addEventListener("click", () => {
    if (qty > 1) {
      qty -= 1;
      if (qtyEl) qtyEl.textContent = String(qty);
    }
  });

  document.getElementById("incDetailQty")?.addEventListener("click", () => {
    if (maxStock <= 0) {
      showToast("This product is out of stock.", "error");
      return;
    }
    if (qty >= maxStock) {
      showToast(`Only ${maxStock} units available in stock.`, "error");
      return;
    }
    qty += 1;
    if (qtyEl) qtyEl.textContent = String(qty);
  });

  document.getElementById("detailAddCartBtn")?.addEventListener("click", () => {
    addToCart(product.id, qty, { color: selectedColor, size: selectedSize });
  });

  document.getElementById("detailWishBtn")?.addEventListener("click", (e) => {
    toggleWishlist(product.id);
    const updatedList = readStorage(STORAGE_KEYS.WISHLIST, []);
    const nowWished = updatedList.includes(product.id);
    e.currentTarget.textContent = nowWished ? "♥ In Wishlist" : "♡ Add to Wishlist";
  });

  const related = PRODUCTS
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);
  renderProductsGrid("relatedProductsGrid", related);
}
