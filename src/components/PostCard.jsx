import { Link } from "react-router-dom";
import EmojiReactions from "./EmojiReactions";
import { timeAgo } from "../utils/timeAgo";

export default function PostCard({ post, onDelete, commentCount = 0 }) {
  return (
    <div style={{ position: "relative" }}>
      <button
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete(post.id); }}
        title="Delete post"
        style={{
          position: "absolute",
          top: "12px",
          right: "12px",
          zIndex: 10,
          background: "rgba(255,255,255,0.9)",
          border: "1px solid #fecaca",
          borderRadius: "8px",
          width: "36px",
          height: "36px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          fontSize: "15px",
          opacity: 0,
          transition: "opacity 0.2s",
        }}
        className="delete-btn"
      >
        🗑️
      </button>
      <Link
        to={`/post/${post.id}`}
        style={{ textDecoration: "none", color: "inherit", display: "block" }}
      >
        <div
          className="card-hover"
          style={{
            padding: "20px",
            background: "var(--bg-card)",
            borderRadius: "14px",
            border: "1px solid var(--border)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div style={{ position: "absolute", top: 0, left: 0, width: "4px", height: "100%", background: "linear-gradient(180deg, #3b82f6, #8b5cf6)", borderRadius: "4px 0 0 4px" }} />
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginLeft: "4px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
              <h3 style={{ margin: 0, fontSize: "15px", fontWeight: 600, color: "var(--text-primary)", lineHeight: "1.4", overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", flex: 1 }}>
                {post.title}
              </h3>
            </div>
            <p style={{ margin: 0, fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.6", overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical" }}>
              {post.body}
            </p>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ fontSize: "11px", color: "var(--anonymous-text)", background: "var(--anonymous-bg)", padding: "2px 10px", borderRadius: "10px" }}>Anonymous</span>
                {commentCount > 0 && (
                  <span style={{ fontSize: "11px", color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: "3px" }}>
                    💬 {commentCount}
                  </span>
                )}
              </div>
              <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>{timeAgo(post.createdAt)}</span>
            </div>
            <div style={{ paddingTop: "6px", borderTop: "1px solid var(--border-light)" }} onClick={(e) => e.preventDefault()}>
              <EmojiReactions />
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
