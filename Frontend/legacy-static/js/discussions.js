const Discussions = {
  renderCard(post) {
    const id = post.id;
    const title = UI.escapeHtml(post.title);
    const excerpt = UI.escapeHtml(
      (post.content || "").slice(0, 160) + ((post.content || "").length > 160 ? "…" : "")
    );
    const author = UI.escapeHtml(post.authorName || post.author || "Anonymous");
    const category = post.category || "Technology";
    const likes = post.likeCount ?? post.likes ?? 0;
    const comments = post.commentCount ?? post.comments ?? 0;
    const liked = post.likedByCurrentUser ? "liked" : "";

    return `
      <article class="discussion-card" data-id="${id}">
        <div class="d-flex justify-content-between align-items-start mb-2">
          <span class="category-badge ${UI.categoryClass(category)}">${UI.escapeHtml(category)}</span>
          <span class="meta">${UI.formatDate(post.createdAt)}</span>
        </div>
        <h5><a href="post-detail.html?id=${id}">${title}</a></h5>
        <p class="text-muted mb-2">${excerpt}</p>
        <div class="d-flex justify-content-between align-items-center">
          <span class="meta">by ${author}</span>
          <div>
            <button class="like-btn ${liked}" data-like-id="${id}" title="Like">
              ♥ <span>${likes}</span>
            </button>
            <span class="meta ms-2">💬 ${comments}</span>
          </div>
        </div>
      </article>
    `;
  },

  renderSidebarItem(post) {
    const id = post.id;
    return `
      <div class="trending-item">
        <a href="post-detail.html?id=${id}">${UI.escapeHtml(post.title)}</a>
        <div class="meta">${post.likeCount ?? 0} likes</div>
      </div>
    `;
  },

  bindLikeButtons(container) {
    container?.querySelectorAll("[data-like-id]").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        e.preventDefault();
        if (!Auth.isLoggedIn()) {
          UI.showAlert("Please log in to like posts", "warning");
          return;
        }
        const id = btn.dataset.likeId;
        try {
          const result = await Api.post(`/discussions/${id}/like`);
          const count = result.likeCount ?? result.likes;
          btn.classList.toggle("liked", result.liked ?? true);
          const span = btn.querySelector("span");
          if (span && count !== undefined) span.textContent = count;
        } catch (err) {
          UI.showAlert(err.message, "danger");
        }
      });
    });
  },

  buildQuery(category, q) {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (q) params.set("q", q);
    const qs = params.toString();
    return qs ? `/discussions?${qs}` : "/discussions";
  },

  async loadList(category = "", q = "") {
    const listEl = document.getElementById("discussionsList");
    UI.showLoading(listEl);
    try {
      const data = await Api.get(this.buildQuery(category, q));
      const posts = Array.isArray(data) ? data : data.content || data.discussions || [];
      if (!posts.length) {
        UI.renderEmpty(listEl, "No discussions found. Try a different search or category.");
        return;
      }
      listEl.innerHTML = posts.map((p) => this.renderCard(p)).join("");
      this.bindLikeButtons(listEl);
    } catch (err) {
      UI.renderEmpty(listEl, err.message);
    }
  },

  async loadTrending() {
    const el = document.getElementById("trendingList");
    if (!el) return;
    try {
      const data = await Api.get("/discussions/trending");
      const posts = Array.isArray(data) ? data : data.content || [];
      if (!posts.length) {
        el.innerHTML = '<p class="meta mb-0">No trending posts yet.</p>';
        return;
      }
      el.innerHTML = posts.slice(0, 5).map((p) => this.renderSidebarItem(p)).join("");
    } catch {
      el.innerHTML = '<p class="meta mb-0">Trending unavailable.</p>';
    }
  },

  async loadRecommended() {
    const el = document.getElementById("recommendedList");
    if (!el) return;
    try {
      const data = await Api.get("/discussions/recommended");
      const posts = Array.isArray(data) ? data : data.content || [];
      if (!posts.length) {
        el.innerHTML = '<p class="meta mb-0">No recommendations yet.</p>';
        return;
      }
      el.innerHTML = posts.slice(0, 5).map((p) => this.renderSidebarItem(p)).join("");
    } catch {
      el.innerHTML = '<p class="meta mb-0">Recommendations unavailable.</p>';
    }
  },

  initHomePage() {
    UI.renderNavbar("home");
    UI.renderFooter();

    const categoryFilter = document.getElementById("categoryFilter");
    const searchInput = document.getElementById("searchInput");
    const searchBtn = document.getElementById("searchBtn");

    UI.populateCategoryFilter(categoryFilter);

    const runSearch = () => {
      const category = categoryFilter?.value || "";
      const q = searchInput?.value.trim() || "";
      this.loadList(category, q);
    };

    categoryFilter?.addEventListener("change", runSearch);
    searchBtn?.addEventListener("click", (e) => {
      e.preventDefault();
      runSearch();
    });
    searchInput?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        runSearch();
      }
    });

    const initialCategory = UI.getQueryParam("category") || "";
    const initialQ = UI.getQueryParam("q") || "";
    if (categoryFilter && initialCategory) categoryFilter.value = initialCategory;
    if (searchInput && initialQ) searchInput.value = initialQ;

    runSearch();
    this.loadTrending();
    this.loadRecommended();
  },

  initCreatePage() {
    if (!UI.requireAuth()) return;
    UI.renderNavbar("create");
    UI.renderFooter();

    const categorySelect = document.getElementById("category");
    UI.populateCategorySelect(categorySelect);
    if (categorySelect) {
      categorySelect.innerHTML = UI.CATEGORIES.map(
        (c) => `<option value="${c}">${c}</option>`
      ).join("");
    }

    const form = document.getElementById("createPostForm");
    form?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const title = document.getElementById("title").value.trim();
      const content = document.getElementById("content").value.trim();
      const category = document.getElementById("category").value;

      if (!title || !content) {
        UI.showAlert("Title and content are required", "warning");
        return;
      }

      try {
        const post = await Api.post("/discussions", { title, content, category });
        UI.showAlert("Discussion created!");
        window.location.href = `post-detail.html?id=${post.id}`;
      } catch (err) {
        UI.showAlert(err.message, "danger");
      }
    });
  },

  async loadDetail(id) {
    const container = document.getElementById("postDetail");
    UI.showLoading(container);

    try {
      const post = await Api.get(`/discussions/${id}`);
      const category = post.category || "Technology";
      const likes = post.likeCount ?? post.likes ?? 0;
      const liked = post.likedByCurrentUser ? "liked" : "";

      container.innerHTML = `
        <article class="discussion-card">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <span class="category-badge ${UI.categoryClass(category)}">${UI.escapeHtml(category)}</span>
            <span class="meta">${UI.formatDate(post.createdAt)}</span>
          </div>
          <h2 class="mb-3">${UI.escapeHtml(post.title)}</h2>
          <p class="mb-3" style="white-space: pre-wrap;">${UI.escapeHtml(post.content)}</p>
          <div class="d-flex justify-content-between align-items-center">
            <span class="meta">by ${UI.escapeHtml(post.authorName || post.author || "Anonymous")}</span>
            <button class="like-btn ${liked}" data-like-id="${post.id}" title="Like">
              ♥ <span>${likes}</span>
            </button>
          </div>
        </article>
      `;
      this.bindLikeButtons(container);
      document.title = `${post.title} – Discussion Forum`;
    } catch (err) {
      UI.renderEmpty(container, err.message);
    }
  },

  initDetailPage() {
    UI.renderNavbar("home");
    UI.renderFooter();

    const id = UI.getQueryParam("id");
    if (!id) {
      UI.showAlert("Post not found", "danger");
      window.location.href = "index.html";
      return;
    }
    this.loadDetail(id);
    Comments.init(id);
  },
};
