import { Link } from "react-router-dom";
import { likeDiscussion } from "../api/discussions.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useAlert } from "../context/AlertContext.jsx";
import { categoryClass, excerpt, formatDate } from "../utils/format.js";

export function DiscussionCard({ post, onLikeUpdate }) {
  const { isLoggedIn } = useAuth();
  const { showAlert } = useAlert();

  const category = post.category || "Technology";
  const likes = post.likeCount ?? post.likes ?? 0;
  const comments = post.commentCount ?? post.comments ?? 0;
  const author = post.authorName || post.author || "Anonymous";

  const handleLike = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      showAlert("Please log in to like posts", "warning");
      return;
    }
    try {
      const result = await likeDiscussion(post.id);
      onLikeUpdate?.(post.id, result);
    } catch (err) {
      showAlert(err.message || "Like failed", "danger");
    }
  };

  return (
    <article className="discussion-card">
      <div className="d-flex justify-content-between align-items-start mb-2">
        <span className={`category-badge ${categoryClass(category)}`}>
          {category}
        </span>
        <span className="meta">{formatDate(post.createdAt)}</span>
      </div>
      <h5>
        <Link to={`/discussions/${post.id}`}>{post.title}</Link>
      </h5>
      <p className="text-muted mb-2">{excerpt(post.content || "")}</p>
      <div className="d-flex justify-content-between align-items-center">
        <span className="meta">by {author}</span>
        <div>
          <button
            type="button"
            className={`like-btn${post.likedByCurrentUser ? " liked" : ""}`}
            title="Like"
            onClick={handleLike}
          >
            ♥ <span>{likes}</span>
          </button>
          <span className="meta ms-2">💬 {comments}</span>
        </div>
      </div>
    </article>
  );
}
