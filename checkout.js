// Checkout & Order Confirmation Logic (Demo Orders Only)
function renderCheckoutSummary() {
  const container = document.getElementById("checkoutSummary");
  if (!container) return;

  const cart = getCart();
  const validItems = cart
    .map((entry) => ({ ...entry, product: getProductById(entry.productId) }))
    .filter((entry) => entry.product !== null);

  if (validItems.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>Your Cart is Empty</h3>
        <p>Add items to your cart before placing an order.</p>
        <a href="products.html" class="btn btn-primary">Go to Shop</a>
      </div>
    `;
    return;
  }

  const { subtotal, delivery, total } = calculateTotal(validItems);
  const itemsHtml = validItems.map(({ product, quantity, color, size }) => {
    const fallback = product.fallbackImage || "assets/images/fallback.svg";
    return `
      <div style="display: flex; gap: 12px; align-items: center; padding-bottom: 12px; margin-bottom: 12px; border-bottom: 1px solid var(--border-color);">
        <img
          src="${product.image || fallback}"
          alt="${product.name}"
          style="width: 58px; height: 58px; object-fit: cover; border-radius: 8px; background: var(--light-pink);"
          onerror="handleImageError(this, '${fallback}')"
        />
        <div style="flex: 1;">
          <strong style="font-size: 0.92rem; display: block;">${product.name}</strong>
          <span style="font-size: 0.8rem; color: var(--muted-grey);">
            Qty: ${quantity} × ${formatMoney(product.price)} ${color ? `(${color}, ${size})` : ""}
          </span>
        </div>
        <strong>${formatMoney(product.price * quantity)}</strong>
      </div>
    `;
  }).join("");

  container.innerHTML = `
    <h3 style="margin-bottom: 16px;">Order Summary</h3>
    ${itemsHtml}
    <div class="summary-row"><span>Subtotal</span><strong>${formatMoney(subtotal)}</strong></div>
    <div class="summary-row"><span>Delivery Charge</span><strong>${delivery === 0 ? "FREE" : formatMoney(delivery)}</strong></div>
    <div class="summary-total"><span>Total Amount</span><span>${formatMoney(total)}</span></div>
  `;
}

function initCheckoutPage() {
  renderCheckoutSummary();

  const user = typeof getCurrentUser === "function" ? getCurrentUser() : null;
  if (user) {
    const nameInput = document.getElementById("chkName");
    const emailInput = document.getElementById("chkEmail");
    if (nameInput && !nameInput.value) nameInput.value = user.name || "";
    if (emailInput && !emailInput.value) emailInput.value = user.email || "";
  }

  const form = document.getElementById("checkoutForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const alertBox = document.getElementById("checkoutAlert");

    const cart = getCart();
    const validItems = cart
      .map((entry) => ({ ...entry, product: getProductById(entry.productId) }))
      .filter((entry) => entry.product !== null);

    if (validItems.length === 0) {
      showAuthAlert(alertBox, "Your cart is empty. Please add products before placing an order.");
      return;
    }

    const fullName = (document.getElementById("chkName")?.value || "").trim();
    const email = (document.getElementById("chkEmail")?.value || "").trim();
    const phone = (document.getElementById("chkPhone")?.value || "").trim();
    const address = (document.getElementById("chkAddress")?.value || "").trim();
    const city = (document.getElementById("chkCity")?.value || "").trim();
    const state = (document.getElementById("chkState")?.value || "").trim();
    const postalCode = (document.getElementById("chkPostal")?.value || "").trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!fullName || !email || !phone || !address || !city || !state || !postalCode) {
      showAuthAlert(alertBox, "Please fill in all required customer and shipping fields.");
      return;
    }
    if (!emailRegex.test(email)) {
      showAuthAlert(alertBox, "Please enter a valid email address.");
      return;
    }
    if (phone.replace(/\D/g, "").length < 7) {
      showAuthAlert(alertBox, "Please enter a valid phone number.");
      return;
    }

    const { subtotal, delivery, total } = calculateTotal(validItems);
    const orderId = `SE-ORD-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

    const orderRecord = {
      orderId,
      createdAt: new Date().toISOString(),
      status: "Confirmed (Demo)",
      customer: { fullName, email, phone, address, city, state, postalCode },
      userEmail: user ? user.email : email.toLowerCase(),
      items: validItems.map(({ product, quantity, color, size }) => ({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity,
        color,
        size,
        image: product.image,
        fallbackImage: product.fallbackImage || "assets/images/fallback.svg"
      })),
      subtotal,
      delivery,
      total
    };

    const orders = readStorage(STORAGE_KEYS.ORDERS, []);
    orders.unshift(orderRecord);
    writeStorage(STORAGE_KEYS.ORDERS, orders);
    writeStorage("shopease_lastOrder", orderRecord);

    saveCart([]);
    window.location.href = `order-success.html?orderId=${encodeURIComponent(orderId)}`;
  });
}

function initOrderSuccessPage() {
  const container = document.getElementById("orderConfirmationCard");
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const queryOrderId = params.get("orderId");
  const orders = readStorage(STORAGE_KEYS.ORDERS, []);
  const lastOrder = readStorage("shopease_lastOrder", null);

  const order =
    (queryOrderId && orders.find((o) => o.orderId === queryOrderId)) ||
    lastOrder ||
    orders[0] ||
    null;

  if (!order) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>No Recent Demo Order Found</h3>
        <p>Start shopping to place a demo order and view your confirmation receipt.</p>
        <a href="products.html" class="btn btn-primary">Shop Now</a>
      </div>
    `;
    return;
  }

  const rowsHtml = (order.items || []).map((item) => `
    <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--border-color);">
      <div>
        <strong>${item.name}</strong>
        <div style="font-size: 0.84rem; color: var(--muted-grey);">Qty: ${item.quantity} × ${formatMoney(item.price)}</div>
      </div>
      <strong>${formatMoney(item.price * item.quantity)}</strong>
    </div>
  `).join("");

  container.innerHTML = `
    <div class="summary-card" style="max-width: 720px; margin: 0 auto;">
      <span class="floating-pill" style="margin-bottom: 12px; display: inline-block;">Order Confirmed</span>
      <h2 style="font-size: 1.75rem; font-weight: 800; margin-bottom: 6px;">Thank you, ${order.customer.fullName}!</h2>
      <p style="color: var(--muted-grey); margin-bottom: 18px;">
        Demo Order ID: <strong style="color: var(--coral);">${order.orderId}</strong> • Placed on ${new Date(order.createdAt).toLocaleString()}
      </p>
      <div style="background: var(--light-pink); padding: 14px 16px; border-radius: var(--radius-sm); margin-bottom: 18px; font-size: 0.9rem;">
        <strong>Shipping To:</strong> ${order.customer.address}, ${order.customer.city}, ${order.customer.state} ${order.customer.postalCode} • ${order.customer.email}
      </div>
      <h3 style="margin-bottom: 8px;">Purchased Items</h3>
      ${rowsHtml}
      <div class="summary-row" style="margin-top: 14px;"><span>Subtotal</span><strong>${formatMoney(order.subtotal)}</strong></div>
      <div class="summary-row"><span>Delivery</span><strong>${order.delivery === 0 ? "FREE" : formatMoney(order.delivery)}</strong></div>
      <div class="summary-total"><span>Total Paid (Demo)</span><span>${formatMoney(order.total)}</span></div>
      <div style="display: flex; gap: 12px; flex-wrap: wrap; margin-top: 22px;">
        <a href="profile.html" class="btn btn-primary">View Order History</a>
        <a href="products.html" class="btn btn-outline">Continue Shopping</a>
      </div>
    </div>
  `;
}
