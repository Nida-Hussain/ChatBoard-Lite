import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { auth, googleProvider } from "../firebase";

export default function Login({ user }) {
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [showCp, setShowCp] = useState(false);

  useEffect(() => {
    if (user) navigate("/feed");
  }, [user, navigate]);

  const handleGoogle = async () => {
    setLoading(true);
    setError("");
    try { await signInWithPopup(auth, googleProvider); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password.trim()) { setError("All fields required."); return; }
    if (isSignUp && password.length < 6) { setError("Password must be 6+ characters."); return; }
    if (isSignUp && password !== confirmPassword) { setError("Passwords don't match."); return; }
    setLoading(true);
    try {
      if (isSignUp) await createUserWithEmailAndPassword(auth, email, password);
      else await signInWithEmailAndPassword(auth, email, password);
    } catch (e) {
      const m = {
        "auth/user-not-found": "No account found.",
        "auth/wrong-password": "Incorrect password.",
        "auth/email-already-in-use": "Email already in use.",
        "auth/invalid-credential": "Invalid email or password.",
        "auth/too-many-requests": "Too many attempts. Try later.",
      };
      setError(m[e.code] || e.message);
    }
    setLoading(false);
  };

  const resetPw = async () => {
    if (!email.trim()) { setError("Enter your email first."); return; }
    try { await sendPasswordResetEmail(auth, email); setError("Reset email sent!"); }
    catch (e) { setError(e.message); }
  };

  const s = {
    wrapper: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #0f172a, #1e293b, #0f172a)", padding: "16px", fontFamily: "Inter, sans-serif", position: "relative", overflow: "hidden" },
    card: { width: "100%", maxWidth: "420px", position: "relative", zIndex: 1 },
    glass: { background: "rgba(255,255,255,0.04)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", borderRadius: "24px", padding: "32px", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 25px 60px rgba(0,0,0,0.3)" },
    input: { width: "100%", padding: "14px 16px", borderRadius: "12px", border: "1.5px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.08)", color: "white", fontSize: "15px", outline: "none", transition: "all 0.2s", boxSizing: "border-box" },
    btn: { width: "100%", padding: "14px 24px", borderRadius: "12px", border: "none", fontSize: "15px", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" },
    label: { color: "rgba(255,255,255,0.6)", fontSize: "13px", marginBottom: "6px", display: "block" },
    iconBtn: { position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "rgba(255,255,255,0.3)", cursor: "pointer", padding: "4px", fontSize: "16px" },
  };

  return (
    <div style={s.wrapper}>
      <div style={{ position: "absolute", width: "300px", height: "300px", borderRadius: "50%", top: "10%", left: "5%", background: "radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)" }} />
      <div style={{ position: "absolute", width: "250px", height: "250px", borderRadius: "50%", bottom: "15%", right: "8%", background: "radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)" }} />
      <div style={s.card}>
        <div style={s.glass}>
          <form onSubmit={handleSubmit}>
            <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ width: "64px", height: "64px", borderRadius: "16px", background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "28px", marginBottom: "12px", boxShadow: "0 8px 24px rgba(59,130,246,0.3)" }}>💬</div>
                <h1 style={{ color: "white", fontSize: "26px", fontWeight: 700, margin: 0, letterSpacing: "-0.02em" }}>ChatBoard Lite</h1>
                <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "13px", margin: "4px 0 0" }}>{isSignUp ? "Create an account to join." : "Welcome back! Sign in to continue."}</p>
              </div>

              {error && (
                <div style={{ padding: "10px 14px", borderRadius: "10px", fontSize: "13px", textAlign: "center", background: error.includes("sent") ? "rgba(34,197,94,0.12)" : "rgba(239,68,68,0.12)", border: "1px solid " + (error.includes("sent") ? "rgba(34,197,94,0.2)" : "rgba(239,68,68,0.2)"), color: error.includes("sent") ? "#4ade80" : "#f87171" }}>
                  {error}
                </div>
              )}

              <div>
                <label style={s.label}>Email</label>
                <input type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} style={s.input} />
              </div>

              <div>
                <label style={s.label}>Password</label>
                <div style={{ position: "relative" }}>
                  <input type={showPw ? "text" : "password"} placeholder={isSignUp ? "Create a password" : "Enter password"} value={password} onChange={e => setPassword(e.target.value)} style={{ ...s.input, paddingRight: "44px" }} />
                  <button type="button" onClick={() => setShowPw(!showPw)} style={s.iconBtn}>{showPw ? "🙈" : "👁️"}</button>
                </div>
              </div>

              {isSignUp && (
                <div>
                  <label style={s.label}>Confirm Password</label>
                  <div style={{ position: "relative" }}>
                    <input type={showCp ? "text" : "password"} placeholder="Confirm password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} style={{ ...s.input, paddingRight: "44px" }} />
                    <button type="button" onClick={() => setShowCp(!showCp)} style={s.iconBtn}>{showCp ? "🙈" : "👁️"}</button>
                  </div>
                </div>
              )}

              <button type="submit" disabled={loading} style={{ ...s.btn, background: "linear-gradient(135deg, #3b82f6, #2563eb)", color: "white", boxShadow: "0 8px 24px rgba(59,130,246,0.3)", opacity: loading ? 0.7 : 1 }}>
                {loading ? (isSignUp ? "Creating..." : "Signing in...") : (isSignUp ? "Create Account" : "Sign In")}
              </button>

              {!isSignUp && (
                <button type="button" onClick={resetPw} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.35)", fontSize: "13px", cursor: "pointer", padding: 0 }}>Forgot password?</button>
              )}

              <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.08)" }} />
                <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.25)", whiteSpace: "nowrap" }}>OR CONTINUE WITH</span>
                <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.08)" }} />
              </div>

              <button type="button" onClick={handleGoogle} disabled={loading} style={{ ...s.btn, background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.8)", border: "1px solid rgba(255,255,255,0.12)", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", opacity: loading ? 0.5 : 1 }}>
                <svg viewBox="0 0 24 24" width="18" height="18">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Google
              </button>

              <p style={{ textAlign: "center", color: "rgba(255,255,255,0.35)", fontSize: "13px", margin: 0 }}>
                {isSignUp ? "Already have an account?" : "No account yet?"}{" "}
                <button type="button" onClick={() => { setIsSignUp(!isSignUp); setError(""); setConfirmPassword(""); }} style={{ background: "none", border: "none", color: "#60a5fa", cursor: "pointer", fontSize: "13px", fontWeight: 600, padding: 0 }}>
                  {isSignUp ? "Sign In" : "Create One"}
                </button>
              </p>
            </div>
          </form>
        </div>
        <p style={{ textAlign: "center", marginTop: "12px", fontSize: "11px", color: "rgba(255,255,255,0.15)" }}>Your identity stays private. Posts are anonymous.</p>
      </div>
    </div>
  );
}
