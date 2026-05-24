import { useEffect, useState } from "react";
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, doc } from "firebase/firestore";
import { db } from "../firebase";
import { timeAgo } from "../utils/timeAgo";

export default function CommentSection({ postId, user }) {
  const [comments, setComments] = useState([]);
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, "posts", postId, "comments"),
      orderBy("createdAt", "asc")
    );
    const unsub = onSnapshot(q, (snap) => {
      setComments(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return unsub;
  }, [postId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    try {
      await addDoc(collection(db, "posts", postId, "comments"), {
        body: body.trim(),
        createdAt: serverTimestamp(),
        uid: user.uid,
      });
      setBody("");
    } catch (err) {
      console.error("Comment error:", err);
    }
  };

  return (
    <div>
      <p style={{ margin: "0 0 12px 0", fontSize: "13px", fontWeight: 600, color: "var(--text-secondary)" }}>
        Comments ({comments.length})
      </p>

      <form onSubmit={handleSubmit} style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
        <input
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write a comment..."
          style={{
            flex: 1,
            padding: "10px 14px",
            borderRadius: "10px",
            border: "1px solid var(--input-border)",
            background: "var(--input-bg)",
            color: "var(--input-text)",
            fontSize: "13px",
            outline: "none",
          }}
        />
        <button
          type="submit"
          disabled={!body.trim()}
          style={{
            padding: "10px 18px",
            borderRadius: "10px",
            border: "none",
            background: !body.trim() ? "var(--text-muted)" : "var(--accent-gradient)",
            color: "white",
            fontSize: "13px",
            fontWeight: 600,
            cursor: !body.trim() ? "not-allowed" : "pointer",
            transition: "all 0.2s",
          }}
        >
          Post
        </button>
      </form>

      {loading ? (
        <div style={{ textAlign: "center", padding: "20px 0" }}>
          <div style={{ width: 24, height: 24, border: "2px solid var(--border)", borderTopColor: "var(--accent)", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto" }} />
        </div>
      ) : comments.length === 0 ? (
        <p style={{ textAlign: "center", color: "var(--text-muted)", fontSize: "13px", padding: "16px 0" }}>
          No comments yet. Be the first!
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {comments.map((c) => (
            <div
              key={c.id}
              style={{
                padding: "10px 14px",
                background: "var(--bg-page)",
                borderRadius: "10px",
                border: "1px solid var(--border-light)",
              }}
            >
              <p style={{ margin: "0 0 4px 0", color: "var(--text-primary)", fontSize: "13px", lineHeight: "1.5" }}>
                {c.body}
              </p>
              <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                {timeAgo(c.createdAt)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
