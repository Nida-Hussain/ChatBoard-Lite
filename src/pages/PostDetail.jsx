import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { doc, getDoc, deleteDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import { timeAgo } from "../utils/timeAgo";
import EmojiReactions from "../components/EmojiReactions";
import CommentSection from "../components/CommentSection";

export default function PostDetail({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");
  const [editErr, setEditErr] = useState("");

  useEffect(() => {
    getDoc(doc(db, "posts", id)).then((s) => {
      if (s.exists()) {
        const p = { id: s.id, ...s.data() };
        setPost(p);
        setEditTitle(p.title);
        setEditBody(p.body);
      }
      setLoading(false);
    });
  }, [id]);

  if (loading) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-page)" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ width: 36, height: 36, border: "3px solid var(--border)", borderTopColor: "var(--accent)", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 12px" }} />
          <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>Loading post...</p>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-page)" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "48px", marginBottom: "12px" }}>🔍</div>
          <h2 style={{ color: "var(--text-primary)", margin: "0 0 8px 0" }}>Post not found</h2>
          <Link to="/feed" style={{ color: "var(--accent)", textDecoration: "none", fontSize: "14px" }}>Back to Feed</Link>
        </div>
      </div>
    );
  }

  const isOwner = user && post.uid === user.uid;

  const handleDelete = async () => {
    if (!window.confirm("Delete this post?")) return;
    try {
      await deleteDoc(doc(db, "posts", id));
      navigate("/feed");
    } catch (e) {
      alert("Failed to delete: " + e.message);
    }
  };

  const handleEdit = async () => {
    if (!editTitle.trim() || !editBody.trim()) { setEditErr("Title and body required."); return; }
    setEditErr("");
    try {
      await updateDoc(doc(db, "posts", id), {
        title: editTitle.trim(),
        body: editBody.trim(),
      });
      setPost((p) => ({ ...p, title: editTitle.trim(), body: editBody.trim() }));
      setEditing(false);
    } catch (e) {
      setEditErr(e.message);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-page)", paddingBottom: "48px" }}>
      <div style={{ background: "linear-gradient(135deg, #0f172a, #1e293b)", padding: "32px 0 24px", position: "relative", overflow: "hidden" }}>
        <div style={{ maxWidth: "720px", margin: "0 auto", padding: "0 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Link to="/feed" style={{ color: "rgba(255,255,255,0.4)", textDecoration: "none", fontSize: "13px", display: "inline-flex", alignItems: "center", gap: "6px" }}>← Back to Feed</Link>
          {!editing && (
            <div style={{ display: "flex", gap: "8px" }}>
              {isOwner && (
                <button onClick={() => setEditing(true)} style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.7)", padding: "6px 14px", borderRadius: "8px", fontSize: "13px", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}>
                  ✏️ Edit
                </button>
              )}
              <button onClick={handleDelete} style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)", color: "#fca5a5", padding: "6px 14px", borderRadius: "8px", fontSize: "13px", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}>
                🗑️ Delete
              </button>
            </div>
          )}
          {editing && (
            <button onClick={() => { setEditing(false); setEditTitle(post.title); setEditBody(post.body); setEditErr(""); }} style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.7)", padding: "6px 14px", borderRadius: "8px", fontSize: "13px", cursor: "pointer" }}>
              Cancel
            </button>
          )}
        </div>
      </div>

      <div style={{ maxWidth: "720px", margin: "16px auto 0", padding: "0 16px", position: "relative", zIndex: 1 }}>
        <div style={{ background: "var(--bg-card)", padding: "24px", borderRadius: "20px", boxShadow: "0 4px 24px rgba(0,0,0,0.06)", border: "1px solid var(--border)" }}>
          {editing ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} placeholder="Post title" maxLength={100} style={{ width: "100%", padding: "12px 16px", borderRadius: "10px", border: "1px solid var(--input-border)", background: "var(--input-bg)", color: "var(--input-text)", fontSize: "18px", fontWeight: 600, outline: "none", boxSizing: "border-box" }} />
              <textarea value={editBody} onChange={(e) => setEditBody(e.target.value)} placeholder="Post body" rows={6} maxLength={1000} style={{ width: "100%", padding: "12px 16px", borderRadius: "10px", border: "1px solid var(--input-border)", background: "var(--input-bg)", color: "var(--input-text)", fontSize: "14px", resize: "none", outline: "none", fontFamily: "inherit", boxSizing: "border-box" }} />
              {editErr && (
                <div style={{ color: "var(--error-text)", fontSize: "13px", background: "var(--error-bg)", padding: "8px 12px", borderRadius: "8px" }}>{editErr}</div>
              )}
              <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                <button onClick={handleEdit} style={{ background: "linear-gradient(135deg, #3b82f6, #2563eb)", color: "white", border: "none", padding: "10px 24px", borderRadius: "10px", fontSize: "14px", fontWeight: 600, cursor: "pointer" }}>
                  Save Changes
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
                <h1 style={{ margin: 0, fontSize: "22px", fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.02em", lineHeight: "1.3", flex: 1 }}>{post.title}</h1>
              </div>
              <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
                <span style={{ fontSize: "11px", color: "var(--anonymous-text)", background: "var(--anonymous-bg)", padding: "2px 12px", borderRadius: "10px" }}>Anonymous</span>
                <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>🕐 {timeAgo(post.createdAt)}</span>
              </div>
              <div style={{ height: "1px", background: "var(--border)" }} />
              <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "14px", lineHeight: "1.8", whiteSpace: "pre-wrap" }}>{post.body}</p>
              <div style={{ height: "1px", background: "var(--border)" }} />
              <div>
                <p style={{ margin: "0 0 8px 0", fontSize: "12px", fontWeight: 600, color: "var(--text-secondary)" }}>Reactions</p>
                <EmojiReactions />
              </div>
            </div>
          )}
        </div>

        {!editing && (
          <div style={{ background: "var(--bg-card)", padding: "24px", borderRadius: "20px", boxShadow: "0 4px 24px rgba(0,0,0,0.06)", border: "1px solid var(--border)", marginTop: "16px" }}>
            <CommentSection postId={post.id} user={user} />
          </div>
        )}
      </div>
    </div>
  );
}
