const Comments = {
  discussionId: null,

  renderComment(comment, depth = 0) {
    const id = comment.id;
    const author = UI.escapeHtml(comment.authorName || comment.author || "Anonymous");
    const body = UI.escapeHtml(comment.content || comment.body || "");
    const date = UI.formatDate(comment.createdAt);
    const replies = comment.replies || [];

    const replyForm =
      depth < 2 && Auth.isLoggedIn()
        ? `
        <form class="reply-form" data-reply-to="${id}">
          <div class="input-group input-group-sm">
            <input type="text" class="form-control" placeholder="Write a reply…" required>
            <button class="btn btn-primary" type="submit">Reply</button>
          </div>
        </form>`
        : !Auth.isLoggedIn() && depth < 2
        ? `<p class="meta mt-2 mb-0"><a href="login.html">Log in</a> to reply</p>`
        : "";

    const repliesHtml =
      replies.length > 0
        ? `<ul class="comment-thread comment-replies">${replies
            .map((r) => `<li>${this.renderComment(r, depth + 1)}</li>`)
            .join("")}</ul>`
        : "";

    return `
      <div class="comment-item" data-comment-id="${id}">
        <div class="d-flex justify-content-between">
          <strong>${author}</strong>
          <span class="meta">${date}</span>
        </div>
        <p class="mb-2 mt-1">${body}</p>
        ${replyForm}
        ${repliesHtml}
      </div>
    `;
  },

  bindReplyForms(container) {
    container?.querySelectorAll("form[data-reply-to]").forEach((form) => {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!Auth.isLoggedIn()) {
          UI.showAlert("Please log in to reply", "warning");
          return;
        }
        const commentId = form.dataset.replyTo;
        const input = form.querySelector("input");
        const content = input.value.trim();
        if (!content) return;

        try {
          await Api.post(`/comments/${commentId}/replies`, { content });
          input.value = "";
          UI.showAlert("Reply posted");
          await this.load(this.discussionId);
        } catch (err) {
          UI.showAlert(err.message, "danger");
        }
      });
    });
  },

  async load(discussionId) {
    this.discussionId = discussionId;
    const listEl = document.getElementById("commentsList");
    UI.showLoading(listEl);

    try {
      const data = await Api.get(`/discussions/${discussionId}/comments`);
      const comments = Array.isArray(data) ? data : data.content || data.comments || [];

      if (!comments.length) {
        UI.renderEmpty(listEl, "No comments yet. Be the first to share your thoughts!");
        return;
      }

      listEl.innerHTML = `<ul class="comment-thread">${comments
        .map((c) => `<li>${this.renderComment(c)}</li>`)
        .join("")}</ul>`;
      this.bindReplyForms(listEl);
    } catch (err) {
      UI.renderEmpty(listEl, err.message);
    }
  },

  init(discussionId) {
    this.discussionId = discussionId;
    this.load(discussionId);

    const form = document.getElementById("commentForm");
    const loginPrompt = document.getElementById("commentLoginPrompt");

    if (!Auth.isLoggedIn()) {
      if (form) form.classList.add("d-none");
      if (loginPrompt) loginPrompt.classList.remove("d-none");
      return;
    }

    if (loginPrompt) loginPrompt.classList.add("d-none");
    if (form) form.classList.remove("d-none");

    form?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const input = document.getElementById("commentContent");
      const content = input?.value.trim();
      if (!content) return;

      try {
        await Api.post(`/discussions/${discussionId}/comments`, { content });
        input.value = "";
        UI.showAlert("Comment added");
        await this.load(discussionId);
      } catch (err) {
        UI.showAlert(err.message, "danger");
      }
    });
  },
};
