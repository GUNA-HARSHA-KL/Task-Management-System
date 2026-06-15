const UI = {
  CATEGORIES: ["Technology", "Education", "Sports", "Programming"],

  categoryClass(category) {
    const map = {
      Technology: "category-technology",
      Education: "category-education",
      Sports: "category-sports",
      Programming: "category-programming",
    };
    return map[category] || "category-technology";
  },

  formatDate(dateStr) {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  },

  escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text ?? "";
    return div.innerHTML;
  },

  initials(name) {
    if (!name) return "?";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  },

  showAlert(message, type = "success") {
    const existing = document.querySelector(".alert-floating");
    if (existing) existing.remove();

    const alert = document.createElement("div");
    alert.className = `alert alert-${type} alert-dismissible fade show alert-floating`;
    alert.setAttribute("role", "alert");
    alert.innerHTML = `
      ${this.escapeHtml(message)}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;
    document.body.appendChild(alert);
    setTimeout(() => alert.remove(), 5000);
  },

  renderNavbar(activePage = "") {
    const user = Auth.getStoredUser();
    const loggedIn = Auth.isLoggedIn();

    const navLinks = [
      { href: "index.html", label: "Home", id: "home" },
      { href: "create-post.html", label: "New Post", id: "create", auth: true },
      { href: "profile.html", label: "Profile", id: "profile", auth: true },
    ];

    const linksHtml = navLinks
      .filter((l) => !l.auth || loggedIn)
      .map(
        (l) =>
          `<li class="nav-item">
            <a class="nav-link ${activePage === l.id ? "active" : ""}" href="${l.href}">${l.label}</a>
          </li>`
      )
      .join("");

    const authHtml = loggedIn
      ? `<span class="navbar-text me-3 d-none d-md-inline">Hi, ${this.escapeHtml(user?.username || user?.name || "User")}</span>
         <button class="btn btn-outline-light btn-sm" id="logoutBtn">Logout</button>`
      : `<a class="btn btn-outline-light btn-sm me-2" href="login.html">Login</a>
         <a class="btn btn-light btn-sm" href="register.html">Register</a>`;

    const navbar = document.getElementById("navbar");
    if (!navbar) return;

    navbar.innerHTML = `
      <nav class="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm">
        <div class="container">
          <a class="navbar-brand" href="index.html">Discussion Forum</a>
          <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav">
            <span class="navbar-toggler-icon"></span>
          </button>
          <div class="collapse navbar-collapse" id="mainNav">
            <ul class="navbar-nav me-auto">${linksHtml}</ul>
            <div class="d-flex align-items-center">${authHtml}</div>
          </div>
        </div>
      </nav>
    `;

    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        Auth.logout();
        UI.showAlert("Logged out successfully");
        window.location.href = "index.html";
      });
    }
  },

  renderFooter() {
    const footer = document.getElementById("footer");
    if (!footer) return;
    footer.innerHTML = `
      <div class="container text-center">
        <p class="mb-0">&copy; ${new Date().getFullYear()} Discussion Forum System</p>
      </div>
    `;
  },

  requireAuth(redirectUrl = "login.html") {
    if (!Auth.isLoggedIn()) {
      const returnTo = encodeURIComponent(window.location.pathname.split("/").pop());
      window.location.href = `${redirectUrl}?return=${returnTo}`;
      return false;
    }
    return true;
  },

  getQueryParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  },

  showLoading(container) {
    if (!container) return;
    container.innerHTML = `
      <div class="loading-spinner">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
      </div>
    `;
  },

  renderEmpty(container, message) {
    if (!container) return;
    container.innerHTML = `<div class="empty-state"><p>${this.escapeHtml(message)}</p></div>`;
  },

  populateCategorySelect(selectEl, selected = "") {
    if (!selectEl) return;
    selectEl.innerHTML =
      '<option value="">All Categories</option>' +
      this.CATEGORIES.map(
        (c) =>
          `<option value="${c}" ${c === selected ? "selected" : ""}>${c}</option>`
      ).join("");
  },

  populateCategoryFilter(selectEl, selected = "") {
    this.populateCategorySelect(selectEl, selected);
  },
};
