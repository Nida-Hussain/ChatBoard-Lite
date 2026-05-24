import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";
import { useTheme } from "../context/ThemeContext";

export default function Navbar({ user }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const ref = useRef();
  const btnRef = useRef();
  const [pos, setPos] = useState({ top: 0, right: 0 });

  useEffect(() => {
    const handleClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    if (open && btnRef.current) {
      const r = btnRef.current.getBoundingClientRect();
      setPos({ top: r.bottom + 8, right: window.innerWidth - r.right });
    }
  }, [open]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  return (
    <nav style={{ background: "var(--bg-header)", borderBottom: "1px solid rgba(255,255,255,0.06)", position: "sticky", top: 0, zIndex: 100 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 24px", maxWidth: "1200px", margin: "0 auto" }}>
        <Link to="/feed" style={{ textDecoration: "none" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "10px", background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>💬</div>
            <span style={{ color: "white", fontSize: "20px", fontWeight: 700, letterSpacing: "-0.03em" }}>ChatBoard</span>
          </div>
        </Link>

        {user && (
          <div ref={ref} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <button
              onClick={toggle}
              title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "8px",
                width: "34px",
                height: "34px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                fontSize: "16px",
                color: "rgba(255,255,255,0.6)",
                transition: "background 0.2s",
              }}
              onMouseEnter={(e) => e.target.style.background = "rgba(255,255,255,0.15)"}
              onMouseLeave={(e) => e.target.style.background = "rgba(255,255,255,0.08)"}
            >
              {theme === "light" ? "🌙" : "☀️"}
            </button>
            <button
              ref={btnRef}
              onClick={() => setOpen(!open)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                background: "rgba(255,255,255,0.05)",
                padding: "4px 8px 4px 4px",
                borderRadius: "20px",
                border: "1px solid rgba(255,255,255,0.06)",
                cursor: "pointer",
                color: "white",
                fontSize: "13px",
              }}
            >
              {user.photoURL ? (
                <img src={user.photoURL} alt="" style={{ width: "28px", height: "28px", borderRadius: "50%" }} />
              ) : (
                <div style={{ width: "28px", height: "28px", borderRadius: "50%", background: "#3b82f6", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: "13px" }}>{(user.displayName || "U")[0]}</div>
              )}
              <span style={{ color: "rgba(255,255,255,0.85)" }}>{user.displayName || "User"}</span>
              <span style={{ fontSize: "10px", color: "rgba(255,255,255,0.4)" }}>{open ? "▲" : "▼"}</span>
            </button>

            {open && (
              <div style={{
                position: "fixed",
                top: pos.top,
                right: pos.right,
                width: "220px",
                background: "var(--bg-card)",
                borderRadius: "12px",
                border: "1px solid var(--border)",
                boxShadow: "0 12px 40px rgba(0,0,0,0.15)",
                padding: "8px",
                zIndex: 9999,
              }}>
                <div style={{ padding: "10px 12px", borderBottom: "1px solid var(--border)", marginBottom: "4px" }}>
                  <div style={{ color: "var(--text-primary)", fontSize: "14px", fontWeight: 600 }}>{user.displayName || "User"}</div>
                  <div style={{ color: "var(--text-muted)", fontSize: "12px" }}>{user.email}</div>
                </div>
                <Link to="/feed" onClick={() => setOpen(false)} style={{ display: "block", color: "var(--text-primary)", textDecoration: "none", padding: "8px 12px", fontSize: "14px", borderRadius: "8px" }}>🏠 Feed</Link>
                <button onClick={() => { toggle(); setOpen(false); }} style={{ display: "flex", alignItems: "center", gap: "8px", background: "none", border: "none", color: "var(--text-primary)", cursor: "pointer", padding: "8px 12px", fontSize: "14px", width: "100%", textAlign: "left", borderRadius: "8px" }}>
                  {theme === "light" ? "🌙" : "☀️"} {theme === "light" ? "Dark Mode" : "Light Mode"}
                </button>
                <div style={{ height: "1px", background: "var(--border)", margin: "4px 0" }} />
                <button onClick={handleLogout} style={{ display: "flex", alignItems: "center", gap: "8px", background: "none", border: "none", color: "#dc2626", cursor: "pointer", padding: "8px 12px", fontSize: "14px", width: "100%", textAlign: "left", borderRadius: "8px" }}>
                  🚪 Logout
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
