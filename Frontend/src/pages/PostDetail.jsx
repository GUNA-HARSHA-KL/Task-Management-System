import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { unwrapList } from "../api/client.js";
import * as commentsApi from "../api/comments.js";
import {
  deleteDiscussion,
  getDiscussion,
  likeDiscussion,
  updateDiscussion,
} from "../api/discussions.js";
import { CommentThread } from "../components/CommentThread.jsx";
import { CATEGORIES } from "../config.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useAlert } from "../context/AlertContext.jsx";
import { categoryClass, formatDate } from "../utils/format.js";

export function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn, user } = useAuth();
  const { showAlert } = useAlert();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editCategory, setEditCategory] = useState(CATEGORIES[0]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const discussionId = Number(id);

  const loadComments = useCallback(async () => {
    if (!discussionId || Number.isNaN(discussionId)) return;
    const data = await commentsApi.getComments(discussionId);
    setComments(unwrapList(data));
  }, [discussionId]);

  useEffect(() => {
    if (!id || Number.isNaN(discussionId)) {
      navigate("/", { replace: true });
      return;
    }

    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getDiscussion(discussionId);
        if (!cancelled) {
          setPost(data);
          document.title = `${data.title} – Discussion Forum`;
        }
        await loadComments();
      } catch (err) {
        if (!cancelled) setError(err.message || "Failed to load post");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      document.title = "Discussion Forum";
    };
  }, [id, discussionId, navigate, loadComments]);

  const handleLike = async () => {
    if (!post) return;
    if (!isLoggedIn) {
      showAlert("Please log in to like posts", "warning");
      return;
    }
    try {
      const result = await likeDiscussion(post.id);
      setPost((prev) =>
        prev
          ? {
              ...prev,
              likeCount: result.likeCount ?? result.likes ?? prev.likeCount,
              likedByCurrentUser: result.liked ?? true,
            }
          : prev
      );
    } catch (err) {
      showAlert(err.message || "Like failed", "danger");
    }
  };

  const startEditing = () => {
    if (!post) return;
    setEditTitle(post.title || "");
    setEditContent(post.content || "");
    setEditCategory(post.category || CATEGORIES[0]);
    setEditing(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!post) return;
    const title = editTitle.trim();
    const content = editContent.trim();
    if (!title || !content) {
      showAlert("Title and content are required", "warning");
      return;
    }

    setSaving(true);
    try {
      const updated = await updateDiscussion(post.id, {
        title,
        content,
        category: editCategory,
      });
      setPost(updated);
      setEditing(false);
      showAlert("Discussion updated");
    } catch (err) {
      showAlert(err.message || "Update failed", "danger");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!post || !window.confirm("Delete this discussion?")) return;
    setDeleting(true);
    try {
      await deleteDiscussion(post.id);
      showAlert("Discussion deleted");
      navigate("/");
    } catch (err) {
      showAlert(err.message || "Delete failed", "danger");
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error || "Post not found"}</div>
        <Link to="/" className="btn btn-outline-primary">
          Back to home
        </Link>
      </div>
    );
  }

  const category = post.category || "Technology";
  const likes = post.likeCount ?? post.likes ?? 0;
  const author = post.authorName || post.author || "Anonymous";
  const canManage =
    user?.id === post.authorId || user?.roleId === 2 || user?.role === "ADMIN";

  return (
    <div className="container py-4 pb-5">
      <Link to="/" className="text-decoration-none meta mb-3 d-inline-block">
        ← Back to discussions
      </Link>

      <article className="discussion-card">
        {editing ? (
          <form onSubmit={handleUpdate}>
            <div className="mb-3">
              <label htmlFor="editTitle" className="form-label">
                Title
              </label>
              <input
                id="editTitle"
                className="form-control"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                disabled={saving}
                required
              />
            </div>
            <div className="mb-3">
              <label htmlFor="editCategory" className="form-label">
                Category
              </label>
              <select
                id="editCategory"
                className="form-select"
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
                disabled={saving}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="mb-3">
              <label htmlFor="editContent" className="form-label">
                Content
              </label>
              <textarea
                id="editContent"
                className="form-control"
                rows={7}
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                disabled={saving}
                required
              />
            </div>
            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving…" : "Save"}
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setEditing(false)}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="d-flex justify-content-between align-items-start mb-2">
              <span className={`category-badge ${categoryClass(category)}`}>
                {category}
              </span>
              <span className="meta">{formatDate(post.createdAt)}</span>
            </div>
            <h2 className="mb-3">{post.title}</h2>
            <p className="mb-3" style={{ whiteSpace: "pre-wrap" }}>
              {post.content}
            </p>
            <div className="d-flex flex-wrap gap-2 justify-content-between align-items-center">
              <span className="meta">by {author}</span>
              <div className="d-flex align-items-center gap-2">
                {canManage && (
                  <>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      onClick={startEditing}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={handleDelete}
                      disabled={deleting}
                    >
                      {deleting ? "Deleting…" : "Delete"}
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className={`like-btn${post.likedByCurrentUser ? " liked" : ""}`}
                  onClick={handleLike}
                >
                  ♥ <span>{likes}</span>
                </button>
              </div>
            </div>
          </>
        )}
      </article>

      <CommentThread
        discussionId={discussionId}
        comments={comments}
        onReload={loadComments}
      />
    </div>
  );
}
