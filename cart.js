// Shopping Cart State, Calculations & Rendering
const FREE_DELIVERY_THRESHOLD = 100;
const STANDARD_DELIVERY_FEE = 8.0;

function getCart() {
  const cart = readStorage(STORAGE_KEYS.CART, []);
  return Array.isArray(cart) ? cart : [];
}

function saveCart(cart) {
  writeStorage(STORAGE_KEYS.CART, cart);
  updateCartCount();
}

function updateCartCount() {
  updateHeaderCounts();
}

function addToCart(productId, quantity = 1, options = {}) {
  const product = getProductById(productId);
  if (!product) {
    showToast("Product not found.", "error");
    return false;
  }

  const stock = Math.max(0, Number(product.stock) || 0);
  if (stock <= 0) {
    showToast(`${product.name} is currently out of stock.`, "error");
    return false;
  }

  const addQty = Math.max(1, Math.floor(Number(quantity) || 1));
  const cart = getCart();
  const existingIndex = cart.findIndex((item) => item.productId === productId);

  if (existingIndex >= 0) {
    const currentQty = Number(cart[existingIndex].quantity) || 0;
    const nextQty = currentQty + addQty;
    if (nextQty > stock) {
      cart[existingIndex].quantity = stock;
      saveCart(cart);
      showToast(`Adjusted to max available stock (${stock}) for ${product.name}.`, "error");
      if (document.body.dataset.page === "cart") renderCart();
      return true;
    }
    cart[existingIndex].quantity = nextQty;
    if (options.color) cart[existingIndex].color = options.color;
    if (options.size) cart[existingIndex].size = options.size;
  } else {
    if (addQty > stock) {
      showToast(`Only ${stock} units available in stock.`, "error");
      return false;
    }
    cart.push({
      productId: product.id,
      quantity: addQty,
      color: options.color || (product.colors && product.colors[0]) || "Default",
      size: options.size || (product.sizes && product.sizes[0]) || "Standard"
    });
  }

  saveCart(cart);
  showToast(`Added "${product.name}" to cart!`, "success");
  if (document.body.dataset.page === "cart") renderCart();
  return true;
}

function removeFromCart(productId) {
  const cart = getCart().filter((item) => item.productId !== productId);
  saveCart(cart);
  showToast("Item removed from cart.");
  if (document.body.dataset.page === "cart") renderCart();
  if (document.body.dataset.page === "checkout") renderCheckoutSummary();
}

function updateQuantity(productId, newQuantity) {
  const qty = Math.floor(Number(newQuantity));
  if (Number.isNaN(qty) || qty < 1) {
    showToast("Quantity must be at least 1. Use Remove to delete an item.", "error");
    if (document.body.dataset.page === "cart") renderCart();
    return false;
  }

  const product = getProductById(productId);
  const maxStock = product ? Math.max(0, Number(product.stock) || 0) : 99;
  if (maxStock > 0 && qty > maxStock) {
    showToast(`Cannot exceed available stock (${maxStock}).`, "error");
    if (document.body.dataset.page === "cart") renderCart();
    return false;
  }

  const cart = getCart();
  const idx = cart.findIndex((item) => item.productId === productId);
  if (idx === -1) return false;

  cart[idx].quantity = qty;
  saveCart(cart);
  if (document.body.dataset.page === "cart") renderCart();
  if (document.body.dataset.page === "checkout") renderCheckoutSummary();
  return true;
}

function calculateSubtotal(cartItems = getCart()) {
  if (!Array.isArray(cartItems)) return 0;
  return cartItems.reduce((sum, item) => {
    const product = getProductById(item.productId);
    if (!product) return sum;
    return sum + Number(product.price) * (Number(item.quantity) || 0);
  }, 0);
}

function calculateDeliveryCharge(subtotal) {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
}

function calculateTotal(cartItems = getCart()) {
  const subtotal = calculateSubtotal(cartItems);
  const delivery = calculateDeliveryCharge(subtotal);
  return {
    subtotal,
    delivery,
    total: subtotal + delivery
  };
}

function renderCart() {
  const itemsContainer = document.getElementById("cartItemsContainer");
  const summaryContainer = document.getElementById("cartSummaryContainer");
  if (!itemsContainer || !summaryContainer) return;

  const cart = getCart();
  const validItems = cart
    .map((entry) => ({ ...entry, product: getProductById(entry.productId) }))
    .filter((entry) => entry.product !== null);

  if (validItems.length === 0) {
    itemsContainer.innerHTML = `
      <div class="empty-state">
        <h3>Your Shopping Cart is Empty</h3>
        <p>Explore our latest collections and add items you love.</p>
        <a href="products.html" class="btn btn-primary">Continue Shopping</a>
      </div>
    `;
    summaryContainer.innerHTML = `
      <div class="summary-card">
        <h3 style="margin-bottom: 14px;">Order Summary</h3>
        <div class="summary-row"><span>Subtotal</span><span>$0.00</span></div>
        <div class="summary-row"><span>Delivery</span><span>$0.00</span></div>
        <div class="summary-total"><span>Total</span><span>$0.00</span></div>
        <a href="products.html" class="btn btn-outline btn-block" style="margin-top: 16px;">Browse Products</a>
      </div>
    `;
    return;
  }

  itemsContainer.innerHTML = validItems.map(({ product, quantity, color, size }) => {
    const lineTotal = Number(product.price) * Number(quantity);
    const fallback = product.fallbackImage || "assets/images/fallback.svg";
    return `
      <article class="cart-item-card">
        <a href="product-details.html?id=${encodeURIComponent(product.id)}">
          <img
            src="${product.image || fallback}"
            alt="${product.name}"
            onerror="handleImageError(this, '${fallback}')"
          />
        </a>
        <div>
          <span class="product-cat">${product.category}</span>
          <h3 class="product-title" style="margin: 2px 0 6px;">
            <a href="product-details.html?id=${encodeURIComponent(product.id)}">${product.name}</a>
          </h3>
          <p style="font-size: 0.84rem; color: var(--muted-grey);">
            ${color ? `Color: ${color}` : ""} ${size ? `• Size: ${size}` : ""} • Stock: ${product.stock}
          </p>
          <p style="font-weight: 700; margin-top: 6px;">
            ${formatMoney(product.price)} each • <span style="color: var(--coral);">Subtotal: ${formatMoney(lineTotal)}</span>
          </p>
          <div style="display: flex; align-items: center; gap: 12px; margin-top: 10px; flex-wrap: wrap;">
            <div class="qty-box">
              <button type="button" aria-label="Decrease quantity" onclick="updateQuantity('${product.id}', ${quantity - 1})">-</button>
              <span>${quantity}</span>
              <button type="button" aria-label="Increase quantity" onclick="updateQuantity('${product.id}', ${quantity + 1})">+</button>
            </div>
            <button type="button" class="btn btn-outline btn-sm" onclick="removeFromCart('${product.id}')">Remove</button>
          </div>
        </div>
        <div style="text-align: right; font-weight: 800; font-size: 1.05rem;">
          ${formatMoney(lineTotal)}
        </div>
      </article>
    `;
  }).join("");

  const { subtotal, delivery, total } = calculateTotal(validItems);
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  summaryContainer.innerHTML = `
    <div class="summary-card">
      <h3 style="margin-bottom: 14px;">Order Summary</h3>
      <p style="font-size: 0.85rem; color: var(--emerald); font-weight: 600; margin-bottom: 14px;">
        ${remainingForFree > 0
          ? `Add ${formatMoney(remainingForFree)} more for FREE standard delivery!`
          : "You unlocked FREE standard delivery!"}
      </p>
      <div class="summary-row"><span>Subtotal</span><strong>${formatMoney(subtotal)}</strong></div>
      <div class="summary-row"><span>Delivery Charge</span><strong>${delivery === 0 ? "FREE" : formatMoney(delivery)}</strong></div>
      <div class="summary-total"><span>Total</span><span>${formatMoney(total)}</span></div>
      <a href="checkout.html" class="btn btn-primary btn-block" style="margin-top: 18px;">Proceed to Checkout</a>
      <a href="products.html" class="btn btn-outline btn-block" style="margin-top: 10px;">Continue Shopping</a>
    </div>
  `;
}
