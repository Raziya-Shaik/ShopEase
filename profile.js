// Customer Profile & Order History Renderer
function initProfilePage() {
  const container = document.getElementById("profileContent");
  if (!container) return;

  const user = typeof getCurrentUser === "function" ? getCurrentUser() : null;
  if (!user) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>You Are Not Signed In</h3>
        <p>Sign in with your demo account to view your profile details and order history.</p>
        <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
          <a href="login.html" class="btn btn-primary">Sign In</a>
          <a href="register.html" class="btn btn-outline">Create Account</a>
        </div>
      </div>
    `;
    return;
  }

  const orders = readStorage(STORAGE_KEYS.ORDERS, []);
  const userOrders = orders.filter(
    (o) => !o.userEmail || o.userEmail.toLowerCase() === user.email.toLowerCase() || o.customer?.email?.toLowerCase() === user.email.toLowerCase()
  );
  const wishlistIds = readStorage(STORAGE_KEYS.WISHLIST, []);

  const ordersHtml = userOrders.length === 0
    ? `<p style="color: var(--muted-grey);">No demo orders placed yet. <a href="products.html" style="color: var(--coral); font-weight: 600;">Start shopping</a>.</p>`
    : userOrders.map((ord) => `
      <div style="border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 16px; margin-bottom: 14px; background: var(--soft-white);">
        <div style="display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-bottom: 10px;">
          <div>
            <strong>Order #${ord.orderId}</strong>
            <span style="font-size: 0.84rem; color: var(--muted-grey); margin-left: 8px;">${new Date(ord.createdAt).toLocaleDateString()}</span>
          </div>
          <span class="floating-pill">${ord.status || "Confirmed"}</span>
        </div>
        <ul style="list-style: none; font-size: 0.9rem; margin-bottom: 10px;">
          ${(ord.items || []).map((it) => `<li>• ${it.name} × ${it.quantity} (${formatMoney(it.price * it.quantity)})</li>`).join("")}
        </ul>
        <div style="font-weight: 800; color: var(--warm-grey);">Order Total: ${formatMoney(ord.total)}</div>
      </div>
    `).join("");

  container.innerHTML = `
    <div class="cart-layout">
      <div>
        <div class="summary-card" style="margin-bottom: 24px;">
          <span class="section-tag">Account Details</span>
          <h2 style="font-size: 1.6rem; font-weight: 800; margin-bottom: 12px;">${user.name}</h2>
          <p style="margin-bottom: 6px;"><strong>Email:</strong> ${user.email}</p>
          <p style="margin-bottom: 6px;"><strong>Account ID:</strong> ${user.id}</p>
          <p style="font-size: 0.84rem; color: var(--muted-grey); margin-top: 10px;">
            Demo session stored locally in your browser (not for production security).
          </p>
          <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-top: 18px;">
            <a href="wishlist.html" class="btn btn-secondary btn-sm">My Wishlist (${wishlistIds.length})</a>
            <button type="button" class="btn btn-outline btn-sm" onclick="logoutUser()">Logout</button>
          </div>
        </div>
      </div>
      <div class="summary-card">
        <h3 style="margin-bottom: 16px;">Order History (${userOrders.length})</h3>
        ${ordersHtml}
      </div>
    </div>
  `;
}

function initContactPage() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const alertBox = document.getElementById("contactAlert");
    const name = (document.getElementById("cntName")?.value || "").trim();
    const email = (document.getElementById("cntEmail")?.value || "").trim();
    const subject = (document.getElementById("cntSubject")?.value || "").trim();
    const message = (document.getElementById("cntMessage")?.value || "").trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || !email || !subject || !message) {
      showAuthAlert(alertBox, "Please complete all fields before sending your message.");
      return;
    }
    if (!emailRegex.test(email)) {
      showAuthAlert(alertBox, "Please provide a valid email address.");
      return;
    }

    showAuthAlert(alertBox, "Thanks for reaching out! Our ShopEase support team will reply within 24 hours.", "success");
    showToast("Message sent successfully!", "success");
    form.reset();
  });
}
