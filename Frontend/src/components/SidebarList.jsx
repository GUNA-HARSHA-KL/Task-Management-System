import { Link } from "react-router-dom";

export function SidebarList({ posts, emptyMessage }) {
  if (!posts.length) {
    return <p className="meta mb-0">{emptyMessage}</p>;
  }

  return (
    <>
      {posts.map((post) => (
        <div key={post.id} className="trending-item">
          <Link to={`/discussions/${post.id}`}>{post.title}</Link>
          <div className="meta">{post.likeCount ?? 0} likes</div>
        </div>
      ))}
    </>
  );
}
