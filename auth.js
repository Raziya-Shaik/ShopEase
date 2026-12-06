// Demo Authentication & Session Management (LocalStorage)
function getUsers() {
  const users = readStorage(STORAGE_KEYS.USERS, []);
  return Array.isArray(users) ? users : [];
}

function getCurrentUser() {
  return readStorage(STORAGE_KEYS.CURRENT_USER, null);
}

function logoutUser() {
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  showToast("You have been signed out.");
  window.location.href = "login.html";
}

function showAuthAlert(el, message, type = "error") {
  if (!el) return;
  el.className = `alert ${type === "success" ? "alert-success" : "alert-error"}`;
  el.textContent = message;
  el.style.display = "block";
}

function initAuthPage() {
  document.querySelectorAll(".password-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.target;
      const input = document.getElementById(targetId);
      if (!input) return;
      const isPassword = input.type === "password";
      input.type = isPassword ? "text" : "password";
      btn.textContent = isPassword ? "Hide" : "Show";
    });
  });

  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const alertBox = document.getElementById("authAlert");
      const name = (document.getElementById("regName")?.value || "").trim();
      const email = (document.getElementById("regEmail")?.value || "").trim().toLowerCase();
      const password = document.getElementById("regPassword")?.value || "";
      const confirm = document.getElementById("regConfirmPassword")?.value || "";
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!name || name.length < 2) {
        showAuthAlert(alertBox, "Please enter your full name (at least 2 characters).");
        return;
      }
      if (!email || !emailRegex.test(email)) {
        showAuthAlert(alertBox, "Please enter a valid email address.");
        return;
      }
      if (password.length < 6) {
        showAuthAlert(alertBox, "Password must be at least 6 characters long.");
        return;
      }
      if (password !== confirm) {
        showAuthAlert(alertBox, "Passwords do not match.");
        return;
      }

      const users = getUsers();
      if (users.some((u) => u.email.toLowerCase() === email)) {
        showAuthAlert(alertBox, "An account with this email already exists. Please sign in.");
        return;
      }

      const newUser = {
        id: `USR-${Date.now().toString(36).toUpperCase()}`,
        name,
        email,
        password,
        createdAt: new Date().toISOString()
      };

      users.push(newUser);
      writeStorage(STORAGE_KEYS.USERS, users);
      writeStorage(STORAGE_KEYS.CURRENT_USER, {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        createdAt: newUser.createdAt
      });

      showAuthAlert(alertBox, "Account created! Redirecting to your profile...", "success");
      showToast("Welcome to ShopEase!", "success");
      setTimeout(() => {
        window.location.href = "profile.html";
      }, 700);
    });
  }

  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const alertBox = document.getElementById("authAlert");
      const email = (document.getElementById("loginEmail")?.value || "").trim().toLowerCase();
      const password = document.getElementById("loginPassword")?.value || "";

      if (!email || !password) {
        showAuthAlert(alertBox, "Please enter both email and password.");
        return;
      }

      const users = getUsers();
      const matched = users.find((u) => u.email.toLowerCase() === email && u.password === password);

      if (!matched) {
        showAuthAlert(alertBox, "Invalid email or password. Please try again or register.");
        return;
      }

      writeStorage(STORAGE_KEYS.CURRENT_USER, {
        id: matched.id,
        name: matched.name,
        email: matched.email,
        createdAt: matched.createdAt
      });

      showAuthAlert(alertBox, "Signed in successfully! Redirecting...", "success");
      showToast(`Welcome back, ${matched.name}!`, "success");
      setTimeout(() => {
        window.location.href = "profile.html";
      }, 600);
    });
  }
}
