import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { unwrapList } from "../api/client.js";
import * as discussionsApi from "../api/discussions.js";
import { DiscussionCard } from "../components/DiscussionCard.jsx";
import { SidebarList } from "../components/SidebarList.jsx";
import { CATEGORIES } from "../config.js";

export function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [posts, setPosts] = useState([]);
  const [trending, setTrending] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const category = searchParams.get("category") || "";
  const q = searchParams.get("q") || "";

  const loadList = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await discussionsApi.listDiscussions({ category, q });
      setPosts(unwrapList(data));
    } catch (err) {
      setError(err.message || "Failed to load");
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, [category, q]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  useEffect(() => {
    discussionsApi
      .getTrending()
      .then((data) => setTrending(unwrapList(data).slice(0, 5)))
      .catch(() => setTrending([]));

    discussionsApi
      .getRecommended()
      .then((data) => setRecommended(unwrapList(data).slice(0, 5)))
      .catch(() => setRecommended([]));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const nextCategory = fd.get("category") || "";
    const nextQ = fd.get("q")?.toString().trim() || "";
    const params = {};
    if (nextCategory) params.category = nextCategory;
    if (nextQ) params.q = nextQ;
    setSearchParams(params);
  };

  const handleLikeUpdate = (id, result) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              likeCount: result.likeCount ?? result.likes ?? p.likeCount,
              likedByCurrentUser: result.liked ?? true,
            }
          : p
      )
    );
  };

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>Discussion Forum</h1>
          <p>Share ideas, ask questions, and connect with the community.</p>
        </div>
      </section>

      <div className="container pb-5">
        <div className="row">
          <div className="col-lg-8">
            <form
              className="row g-2 mb-4 align-items-end"
              onSubmit={handleSearch}
            >
              <div className="col-md-5">
                <input
                  name="q"
                  type="search"
                  className="form-control"
                  placeholder="Search discussions…"
                  defaultValue={q}
                />
              </div>
              <div className="col-md-4">
                <select
                  name="category"
                  className="form-select"
                  defaultValue={category}
                >
                  <option value="">All categories</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-3">
                <button type="submit" className="btn btn-primary w-100">
                  Search
                </button>
              </div>
            </form>

            {loading && (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status" />
              </div>
            )}

            {!loading && error && (
              <div className="alert alert-danger">{error}</div>
            )}

            {!loading && !error && posts.length === 0 && (
              <p className="text-muted text-center py-5">
                No discussions found.
              </p>
            )}

            {!loading &&
              !error &&
              posts.map((post) => (
                <DiscussionCard
                  key={post.id}
                  post={post}
                  onLikeUpdate={handleLikeUpdate}
                />
              ))}
          </div>

          <aside className="col-lg-4">
            <div className="sidebar-panel mb-4">
              <h5>🔥 Trending</h5>
              <SidebarList
                posts={trending}
                emptyMessage="No trending posts yet."
              />
            </div>
            <div className="sidebar-panel">
              <h5>✨ Recommended</h5>
              <SidebarList
                posts={recommended}
                emptyMessage="No recommendations yet."
              />
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
