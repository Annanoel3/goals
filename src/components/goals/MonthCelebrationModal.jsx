import React, { useState, useEffect } from "react";
import { X } from "lucide-react";

// The GIFs live in Base44's own file storage, in the ADHDone app's files, which
// shows the same celebration (Dec 18 2026). Before that they sat on a free
// Supabase project, which Supabase pauses after a week of low activity, and a
// paused project serves nothing. Each is a byte-for-byte copy. They are read
// from the plain "files" address on purpose: the "images" address answered
// "image is invalid" for five of these big GIFs until something else had
// fetched them first.
const BASE = "https://media.base44.com/files/public/68dd79726fce6eca73056b9b";

const MONTH_CONFIG = {
  1:  { gif: BASE+"/764f69efe27f14683ebe6587730e559f_goal-month-01.gif",    textColor: "#ffffff", textTop: "78%" },
  2:  { gif: BASE+"/08d7aa91039f58a36c87c38978a8bde4_goal-month-02.gif",    textColor: "#12027b", textTop: "79%" },
  3:  { gif: BASE+"/b4660a5ea22d98d6ff9ce97107144928_goal-month-03.gif",  textColor: "#000000", textTop: "76%" },
  4:  { gif: BASE+"/56a9a16ddb089edccd88e03712613ac3_goal-month-04.gif",   textColor: "#ffffff", textTop: "78%" },
  5:  { gif: BASE+"/9d014ec3d197d0c2fd910910e232122d_goal-month-05.gif",   textColor: "#ffffff", textTop: "79%" },
  6:  { gif: BASE+"/4ea4a2b1bd31f676df87f3b9353cef29_goal-month-06.gif",    textColor: "#ff8200", textTop: "79%" },
  7:  { gif: BASE+"/6333904bebc5d5ae4e5bf4f378b1a33d_goal-month-07.gif",  textColor: "#ffffff", textTop: "80%" },
  8:  { gif: BASE+"/89ce19f2936675398750c5d9efaef5bb_goal-month-08.gif",  textColor: "#12027b", textTop: "79%" },
  9:  { gif: BASE+"/90bee31fa01d31c807644311195b43ae_goal-month-09.gif",   textColor: "#ffffff", textTop: "77%" },
  10: { gif: BASE+"/00f43d2eb8e85a4cf8fd247b5530bab1_goal-month-10.gif",   textColor: "#000000", textTop: "79%" },
  11: { gif: BASE+"/4b49948d152ee7501d44fc5f365e8371_goal-month-11.gif",textColor: "#ff8200", textTop: "79%" },
  12: { gif: BASE+"/726bddffa1c72442c9823d2fc69d1d80_goal-month-12.gif",textColor: "#ffffff", textTop: "79%" },
};

function buildBatches(steps) {
  const titles = (steps || []).map(s => s.title).filter(Boolean);
  const batches = [];
  // First batch: congratulations header
  batches.push([`You crushed Month ${steps?.[0]?.phase?.match(/Month\s*(\d+)/i)?.[1] || ""}! 🎉`]);
  // Then steps in pairs, max 4 more batches (so total ≤ 5 batches × 4s = 20s)
  for (let i = 0; i < titles.length && batches.length < 5; i += 2) {
    batches.push(titles.slice(i, i + 2));
  }
  return batches;
}

export default function MonthCelebrationModal({ monthNumber, completedSteps, onClose }) {
  const [phase, setPhase] = useState("intro"); // intro | text | done
  const [batchIndex, setBatchIndex] = useState(0);
  const [visible, setVisible] = useState(false);

  const config = MONTH_CONFIG[monthNumber] || MONTH_CONFIG[1];
  const batches = buildBatches(completedSteps);

  // After 4.5s, start text phase
  useEffect(() => {
    const t = setTimeout(() => {
      setPhase("text");
    }, 4500);
    return () => clearTimeout(t);
  }, []);

  // Auto-close after 23500ms (4.5s intro + 20s text)
  useEffect(() => {
    const autoClose = setTimeout(() => onClose(), 23500);
    return () => clearTimeout(autoClose);
  }, []);

  // Cycle batches: each batch = 500ms fade in + 3000ms hold + 500ms fade out = 4000ms total
  useEffect(() => {
    if (phase !== "text") return;
    setVisible(true);
    const fadeOut = setTimeout(() => setVisible(false), 3500);
    const next = setTimeout(() => {
      if (batchIndex < batches.length - 1) {
        setBatchIndex(b => b + 1);
      } else {
        setPhase("done");
        setVisible(false);
      }
    }, 4000);
    return () => { clearTimeout(fadeOut); clearTimeout(next); };
  }, [phase, batchIndex]);

  if (!monthNumber) return null;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999 }}>
      {/* Fullscreen looping GIF */}
      <img
        src={config.gif}
        alt={`Month ${monthNumber} celebration`}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" }}
      />

      {/* Tiny X to skip */}
      <button
        onClick={onClose}
        style={{
          position: "absolute", top: 14, right: 14, zIndex: 10001,
          background: "rgba(0,0,0,0.35)", border: "none", borderRadius: "50%",
          width: 30, height: 30, cursor: "pointer", display: "flex",
          alignItems: "center", justifyContent: "center", color: "white",
        }}
      >
        <X size={14} />
      </button>

      {/* Text overlay */}
      {(phase === "text" || phase === "done") && (
        <div style={{
          position: "absolute",
          top: config.textTop,
          left: 0,
          right: 0,
          bottom: "3%",
          zIndex: 10000,
          background: "rgba(0,0,0,0.45)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 24px",
          borderRadius: "0 0 8px 8px",
        }}>
          {phase === "text" && (
            <div style={{
              textAlign: "center",
              opacity: visible ? 1 : 0,
              transition: "opacity 0.5s ease",
            }}>
              {batches[batchIndex]?.map((line, i) => (
                <p key={i} style={{
                  color: config.textColor,
                  fontSize: batchIndex === 0 ? "1.3rem" : "1.05rem",
                  fontWeight: batchIndex === 0 ? "800" : "600",
                  margin: "3px 0",
                  textShadow: "0 1px 4px rgba(0,0,0,0.6)",
                  lineHeight: 1.3,
                }}>{line}</p>
              ))}
            </div>
          )}
          {phase === "done" && (
            <button
              onClick={onClose}
              style={{
                background: "white", color: "#111",
                border: "none", borderRadius: "999px",
                padding: "13px 36px", fontSize: "1rem",
                fontWeight: "700", cursor: "pointer",
                boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
              }}
            >
              Keep going! 🎉
            </button>
          )}
        </div>
      )}
    </div>
  );
}