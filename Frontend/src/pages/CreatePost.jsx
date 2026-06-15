import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createDiscussion } from "../api/discussions.js";
import { CATEGORIES } from "../config.js";
import { useAlert } from "../context/AlertContext.jsx";

export function CreatePost() {
  const { showAlert } = useAlert();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      showAlert("Title and content are required", "warning");
      return;
    }
    setSubmitting(true);
    try {
      const post = await createDiscussion({
        title: title.trim(),
        content: content.trim(),
        category,
      });
      showAlert("Discussion created!");
      navigate(`/discussions/${post.id}`);
    } catch (err) {
      showAlert(err.message || "Create failed", "danger");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="discussion-card">
            <h2 className="mb-4">New discussion</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="title" className="form-label">
                  Title
                </label>
                <input
                  id="title"
                  className="form-control"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="mb-3">
                <label htmlFor="category" className="form-label">
                  Category
                </label>
                <select
                  id="category"
                  className="form-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-3">
                <label htmlFor="content" className="form-label">
                  Content
                </label>
                <textarea
                  id="content"
                  className="form-control"
                  rows={8}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  required
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? "Publishing…" : "Publish"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
