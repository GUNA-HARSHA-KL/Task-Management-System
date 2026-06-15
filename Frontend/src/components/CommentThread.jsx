import { useState } from "react";
import { Link } from "react-router-dom";
import * as commentsApi from "../api/comments.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useAlert } from "../context/AlertContext.jsx";
import { formatDate } from "../utils/format.js";

function CommentItem({ comment, depth, discussionId, onReload }) {
  const { isLoggedIn, user } = useAuth();
  const { showAlert } = useAlert();
  const [replyText, setReplyText] = useState("");
  const [editText, setEditText] = useState(comment.content || comment.body || "");
  const [editing, setEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const author = comment.authorName || comment.author || "Anonymous";
  const body = comment.content || comment.body || "";
  const replies = comment.replies || [];
  const canManage =
    user?.id === comment.authorId || user?.roleId === 2 || user?.role === "ADMIN";

  const handleReply = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      showAlert("Please log in to reply", "warning");
      return;
    }
    const content = replyText.trim();
    if (!content) return;

    setSubmitting(true);
    try {
      await commentsApi.addReply(comment.id, content);
      setReplyText("");
      showAlert("Reply posted");
      onReload();
    } catch (err) {
      showAlert(err.message || "Reply failed", "danger");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const content = editText.trim();
    if (!content) return;

    setSaving(true);
    try {
      await commentsApi.updateComment(comment.id, content);
      setEditing(false);
      showAlert("Comment updated");
      onReload();
    } catch (err) {
      showAlert(err.message || "Update failed", "danger");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this comment?")) return;
    setDeleting(true);
    try {
      await commentsApi.deleteComment(comment.id);
      showAlert("Comment deleted");
      onReload();
    } catch (err) {
      showAlert(err.message || "Delete failed", "danger");
      setDeleting(false);
    }
  };

  return (
    <div className="comment-item" data-comment-id={comment.id}>
      <div className="d-flex justify-content-between gap-2">
        <div>
          <strong>{author}</strong>
          <span className="meta ms-2">{formatDate(comment.createdAt)}</span>
        </div>
        {canManage && !editing && (
          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              onClick={() => {
                setEditText(body);
                setEditing(true);
              }}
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
          </div>
        )}
      </div>

      {editing ? (
        <form className="mt-2" onSubmit={handleUpdate}>
          <textarea
            className="form-control form-control-sm"
            rows={3}
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            disabled={saving}
            required
          />
          <div className="d-flex gap-2 mt-2">
            <button type="submit" className="btn btn-sm btn-primary" disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              onClick={() => setEditing(false)}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <p className="mb-2 mt-1">{body}</p>
      )}

      {depth < 2 && isLoggedIn && !editing && (
        <form className="reply-form" onSubmit={handleReply}>
          <div className="input-group input-group-sm">
            <input
              type="text"
              className="form-control"
              placeholder="Write a reply…"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              required
              disabled={submitting}
            />
            <button
              className="btn btn-primary"
              type="submit"
              disabled={submitting}
            >
              Reply
            </button>
          </div>
        </form>
      )}

      {depth < 2 && !isLoggedIn && !editing && (
        <p className="meta mt-2 mb-0">
          <Link
            to={`/login?return=${encodeURIComponent(`/discussions/${discussionId}`)}`}
          >
            Log in
          </Link>{" "}
          to reply
        </p>
      )}

      {replies.length > 0 && (
        <ul className="comment-thread comment-replies">
          {replies.map((r) => (
            <li key={r.id}>
              <CommentItem
                comment={r}
                depth={depth + 1}
                discussionId={discussionId}
                onReload={onReload}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function CommentThread({ discussionId, comments, onReload }) {
  const { isLoggedIn } = useAuth();
  const { showAlert } = useAlert();
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const text = content.trim();
    if (!text) return;

    setSubmitting(true);
    try {
      await commentsApi.addComment(discussionId, text);
      setContent("");
      showAlert("Comment added");
      onReload();
    } catch (err) {
      showAlert(err.message || "Comment failed", "danger");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mt-4">
      <h4 className="mb-3">Comments</h4>

      {isLoggedIn ? (
        <form className="mb-4" onSubmit={handleSubmit}>
          <div className="mb-2">
            <textarea
              id="commentContent"
              className="form-control"
              rows={3}
              placeholder="Share your thoughts…"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              disabled={submitting}
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            Post Comment
          </button>
        </form>
      ) : (
        <p className="alert alert-light border mb-4">
          <Link
            to={`/login?return=${encodeURIComponent(`/discussions/${discussionId}`)}`}
          >
            Log in
          </Link>{" "}
          to join the discussion.
        </p>
      )}

      {!comments.length ? (
        <p className="text-muted text-center py-4">
          No comments yet. Be the first to share your thoughts!
        </p>
      ) : (
        <ul className="comment-thread">
          {comments.map((c) => (
            <li key={c.id}>
              <CommentItem
                comment={c}
                depth={0}
                discussionId={discussionId}
                onReload={onReload}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
