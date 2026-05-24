import { useEffect, useState } from "react";
import { collection, addDoc, deleteDoc, doc, query, orderBy, onSnapshot, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import PostCard from "../components/PostCard";

export default function Feed({ user }) {
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [err, setErr] = useState("");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setPosts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      (e) => {
        setLoading(false);
        if (e.message && e.message.includes("index")) {
          const match = e.message.match(/https:\/\/console\.firebase\.google\.com[^\s]*/);
          const link = match ? match[0] : null;
          setErr(
            link
              ? `Firestore index required. Create it here: ${link}`
              : `Firestore query failed: ${e.message}`
          );
        } else {
          setErr(e.message || "Failed to load posts. Check Firestore indexes.");
        }
      }
    );
    return unsub;
  }, []);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  };

  const deletePost = async (postId) => {
    if (!window.confirm("Delete this post?")) return;
    try {
      await deleteDoc(doc(db, "posts", postId));
      showToast("Post deleted");
    } catch (e) {
      setErr("Failed to delete: " + e.message);
    }
  };

  const handleSubmit = async () => {
    if (!title.trim() || !body.trim()) { setErr("Title and body required."); return; }
    setSubmitting(true);
    setErr("");
    try {
      await addDoc(collection(db, "posts"), {
        title: title.trim(),
        body: body.trim(),
        createdAt: serverTimestamp(),
        uid: user.uid,
      });
      setTitle(""); setBody(""); setShowForm(false);
      showToast("Post created!");
    } catch (e) { setErr(e.message); }
    setSubmitting(false);
  };

  const filtered = search.trim()
    ? posts.filter(
        (p) =>
          p.title?.toLowerCase().includes(search.toLowerCase()) ||
          p.body?.toLowerCase().includes(search.toLowerCase())
      )
    : posts;

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-page)", fontFamily: "Inter, sans-serif" }}>
      {toast && (
        <div style={{
          position: "fixed",
          top: "20px",
          right: "20px",
          zIndex: 9999,
          background: toast.type === "success" ? "#065f46" : "#dc2626",
          color: "white",
          padding: "12px 24px",
          borderRadius: "12px",
          fontSize: "14px",
          fontWeight: 500,
          boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
          animation: "slideIn 0.3s ease",
        }}>
          {toast.msg}
        </div>
      )}

      <div style={{ background: "linear-gradient(135deg, #0f172a, #1e293b)", padding: "24px 16px" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <h1 style={{ color: "white", fontSize: "28px", fontWeight: 700, margin: 0, letterSpacing: "-0.03em" }}>
              Discussion Feed <span style={{ background: "#3b82f6", color: "white", fontSize: "12px", padding: "2px 10px", borderRadius: "12px", verticalAlign: "middle", marginLeft: "8px" }}>{filtered.length}</span>
            </h1>
            <p style={{ color: "rgba(255,255,255,0.45)", fontSize: "14px", margin: "4px 0 0 0" }}>Anonymous posts from the community</p>
          </div>
          <button onClick={() => setShowForm(true)} style={{ background: "linear-gradient(135deg, #3b82f6, #2563eb)", color: "white", border: "none", padding: "10px 24px", borderRadius: "12px", fontSize: "15px", fontWeight: 600, cursor: "pointer", boxShadow: "0 8px 24px rgba(59,130,246,0.3)" }}>
            + New Post
          </button>
        </div>

        <div style={{ maxWidth: "900px", margin: "16px auto 0" }}>
          <div style={{ position: "relative" }}>
            <span style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", fontSize: "14px", color: "rgba(255,255,255,0.3)" }}>🔍</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search posts..."
              style={{
                width: "100%",
                padding: "12px 14px 12px 40px",
                borderRadius: "12px",
                border: "1px solid rgba(255,255,255,0.1)",
                background: "rgba(255,255,255,0.06)",
                color: "rgba(255,255,255,0.85)",
                fontSize: "14px",
                outline: "none",
                boxSizing: "border-box",
              }}
            />
          </div>
        </div>
      </div>

      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "16px" }}>
        {err && (
          <div style={{ background: "var(--error-bg)", color: "var(--error-text)", padding: "10px 14px", borderRadius: "10px", fontSize: "14px", marginBottom: "12px", border: "1px solid var(--error-text)" }}>
            {err}
          </div>
        )}

        {showForm && (
          <div style={{           background: "var(--bg-card)", padding: "20px", borderRadius: "16px", border: "1px solid var(--border)", marginBottom: "16px", boxShadow: "var(--card-shadow)" }}>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Post title" maxLength={100} style={{ width: "100%", padding: "12px 16px", borderRadius: "10px", border: "1px solid var(--input-border)", background: "var(--input-bg)", color: "var(--input-text)", fontSize: "16px", marginBottom: "12px", outline: "none", boxSizing: "border-box" }} />
            <div style={{ position: "relative" }}>
              <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="What's on your mind?" rows={4} maxLength={1000} style={{ width: "100%", padding: "12px 16px", borderRadius: "10px", border: "1px solid var(--input-border)", background: "var(--input-bg)", color: "var(--input-text)", fontSize: "14px", resize: "none", marginBottom: "6px", outline: "none", fontFamily: "inherit", boxSizing: "border-box" }} />
              <div style={{ textAlign: "right", fontSize: "11px", color: body.length > 900 ? "var(--error-text)" : "var(--text-muted)", marginBottom: "10px" }}>
                {body.length}/1000
              </div>
            </div>
            <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
              <button onClick={() => { setShowForm(false); setTitle(""); setBody(""); }} style={{ padding: "10px 20px", borderRadius: "10px", border: "1px solid var(--border)", background: "var(--bg-card)", color: "var(--text-primary)", cursor: "pointer", fontSize: "14px" }}>Cancel</button>
              <button onClick={handleSubmit} disabled={submitting || !title.trim() || !body.trim()} style={{ background: !title.trim() || !body.trim() ? "var(--text-muted)" : "var(--accent-gradient)", color: "white", border: "none", padding: "10px 24px", borderRadius: "10px", fontSize: "14px", fontWeight: 600, cursor: !title.trim() || !body.trim() ? "not-allowed" : "pointer" }}>
                {submitting ? "Posting..." : "Post Anonymously"}
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "16px" }}>
            {[1,2,3,4].map(i => (
              <div key={i} style={{ background: "var(--bg-card)", padding: "20px", borderRadius: "12px", border: "1px solid var(--border)" }}>
                <div style={{ height: "18px", width: "70%", background: "var(--skeleton-bg)", backgroundSize: "200% 100%", borderRadius: "6px", marginBottom: "10px" }} />
                <div style={{ height: "12px", width: "100%", background: "var(--skeleton-bg)", backgroundSize: "200% 100%", borderRadius: "6px", marginBottom: "8px" }} />
                <div style={{ height: "12px", width: "80%", background: "var(--skeleton-bg)", backgroundSize: "200% 100%", borderRadius: "6px" }} />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", marginTop: "60px" }}>
            <div style={{ fontSize: "48px", marginBottom: "16px" }}>{search ? "🔍" : "💬"}</div>
            <h2 style={{ color: "var(--text-primary)", margin: "0 0 8px 0" }}>{search ? "No results found" : "No posts yet"}</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "14px", margin: "0 0 20px 0" }}>
              {search ? "Try a different search term." : "Be the first to share your thoughts."}
            </p>
            {!search && (
              <button onClick={() => setShowForm(true)} style={{ background: "#3b82f6", color: "white", border: "none", padding: "10px 24px", borderRadius: "10px", fontSize: "14px", cursor: "pointer" }}>Create First Post</button>
            )}
          </div>
        ) : (
          <>
            {search && (
              <p style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: "12px" }}>
                Found {filtered.length} result{filtered.length !== 1 ? "s" : ""} for "{search}"
              </p>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "16px" }}>
              {filtered.map((post) => (
                <PostCard key={post.id} post={post} onDelete={deletePost} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
