const Auth = {
  getStoredUser() {
    try {
      const raw = localStorage.getItem(CONFIG.USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  isLoggedIn() {
    return !!localStorage.getItem(CONFIG.TOKEN_KEY);
  },

  saveSession(token, user) {
    localStorage.setItem(CONFIG.TOKEN_KEY, token);
    localStorage.setItem(CONFIG.USER_KEY, JSON.stringify(user));
  },

  logout() {
    localStorage.removeItem(CONFIG.TOKEN_KEY);
    localStorage.removeItem(CONFIG.USER_KEY);
  },

  async register({ username, email, password }) {
    const data = await Api.post("/auth/register", { username, email, password });
    if (data.token) {
      this.saveSession(data.token, data.user || { username, email });
    }
    return data;
  },

  async login({ email, password }) {
    const data = await Api.post("/auth/login", { email, password });
    if (data.token) {
      this.saveSession(data.token, data.user || { email });
    }
    return data;
  },

  async fetchProfile() {
    const profile = await Api.get("/auth/profile");
    if (profile) {
      localStorage.setItem(CONFIG.USER_KEY, JSON.stringify(profile));
    }
    return profile;
  },

  initLoginPage() {
    UI.renderNavbar("auth");
    UI.renderFooter();

    const form = document.getElementById("loginForm");
    const returnTo = UI.getQueryParam("return");

    form?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value;

      try {
        await this.login({ email, password });
        UI.showAlert("Welcome back!");
        window.location.href = returnTo || "index.html";
      } catch (err) {
        UI.showAlert(err.message, "danger");
      }
    });
  },

  initRegisterPage() {
    UI.renderNavbar("auth");
    UI.renderFooter();

    const form = document.getElementById("registerForm");

    form?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const username = document.getElementById("username").value.trim();
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value;
      const confirm = document.getElementById("confirmPassword").value;

      if (password !== confirm) {
        UI.showAlert("Passwords do not match", "warning");
        return;
      }

      try {
        await this.register({ username, email, password });
        UI.showAlert("Account created successfully!");
        window.location.href = "index.html";
      } catch (err) {
        UI.showAlert(err.message, "danger");
      }
    });
  },

  initProfilePage() {
    if (!UI.requireAuth()) return;
    UI.renderNavbar("profile");
    UI.renderFooter();

    this.loadProfile();
  },

  async loadProfile() {
    const container = document.getElementById("profileContent");
    UI.showLoading(container);

    try {
      const profile = await this.fetchProfile();
      const user = profile || this.getStoredUser() || {};
      const name = user.username || user.name || "User";

      container.innerHTML = `
        <div class="row justify-content-center">
          <div class="col-md-8">
            <div class="discussion-card text-center">
              <div class="profile-avatar mx-auto mb-3">${UI.initials(name)}</div>
              <h3>${UI.escapeHtml(name)}</h3>
              <p class="text-muted">${UI.escapeHtml(user.email || "")}</p>
              <hr>
              <div class="row text-start">
                <div class="col-sm-6 mb-3">
                  <strong>Member since</strong><br>
                  <span class="text-muted">${UI.formatDate(user.createdAt) || "—"}</span>
                </div>
                <div class="col-sm-6 mb-3">
                  <strong>Posts</strong><br>
                  <span class="text-muted">${user.postCount ?? 0}</span>
                </div>
              </div>
              <a href="create-post.html" class="btn btn-primary mt-2">Create a Discussion</a>
            </div>
          </div>
        </div>
      `;
    } catch (err) {
      const user = this.getStoredUser();
      if (user) {
        container.innerHTML = `
          <div class="alert alert-warning">
            Could not refresh profile from server. Showing cached info.
          </div>
          <div class="discussion-card text-center">
            <div class="profile-avatar mx-auto mb-3">${UI.initials(user.username || user.email)}</div>
            <h3>${UI.escapeHtml(user.username || user.email)}</h3>
            <p class="text-muted">${UI.escapeHtml(user.email || "")}</p>
          </div>
        `;
      } else {
        UI.renderEmpty(container, err.message);
      }
    }
  },
};
