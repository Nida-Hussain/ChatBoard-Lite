import { useState } from "react";

const EMOJIS = [
  { emoji: "❤️", label: "heart" },
  { emoji: "😂", label: "laugh" },
  { emoji: "👍", label: "thumbs up" },
  { emoji: "🔥", label: "fire" },
  { emoji: "😢", label: "sad" },
];

export default function EmojiReactions() {
  const [reactions, setReactions] = useState({
    heart: 0, laugh: 0, "thumbs up": 0, fire: 0, sad: 0,
  });
  const [anim, setAnim] = useState({});

  const handleReact = (label) => {
    setAnim((p) => ({ ...p, [label]: true }));
    setReactions((p) => ({ ...p, [label]: p[label] + 1 }));
    setTimeout(() => setAnim((p) => ({ ...p, [label]: false })), 300);
  };

  return (
    <div style={{ display: "flex", gap: "2px", flexWrap: "wrap" }}>
      {EMOJIS.map(({ emoji, label }) => (
        <button
          key={label}
          title={label}
          onClick={() => handleReact(label)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "4px",
            padding: "4px 10px",
            borderRadius: "20px",
            border: "none",
            background: reactions[label] > 0 ? "var(--anonymous-bg)" : "transparent",
            cursor: "pointer",
            fontSize: "16px",
            transition: "all 0.15s",
            transform: anim[label] ? "scale(1.2)" : "scale(1)",
          }}
          onMouseEnter={(e) => { e.target.style.background = "var(--border-light)"; }}
          onMouseLeave={(e) => { e.target.style.background = reactions[label] > 0 ? "var(--anonymous-bg)" : "transparent"; }}
        >
          <span style={{ display: "inline-block", transform: anim[label] ? "scale(1.3)" : "scale(1)", transition: "transform 0.15s" }}>{emoji}</span>
          {reactions[label] > 0 && (
            <span style={{ fontSize: "11px", color: "var(--accent)", fontWeight: 600, minWidth: "14px", textAlign: "center" }}>{reactions[label]}</span>
          )}
        </button>
      ))}
    </div>
  );
}
