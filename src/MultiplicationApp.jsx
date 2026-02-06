import { useState, useEffect, useRef, useCallback } from "react";

const TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10];

const MODES = [
  { id: "multiplication", label: "Multiplication", symbol: "×", emoji: "✖️", color: "#FFD700" },
  { id: "addition", label: "Addition", symbol: "+", emoji: "➕", color: "#4CD964" },
  { id: "soustraction", label: "Soustraction", symbol: "−", emoji: "➖", color: "#FF6B6B" },
  { id: "division", label: "Division", symbol: "÷", emoji: "➗", color: "#5AC8FA" },
  { id: "mixte", label: "Mixte", symbol: "?", emoji: "🎲", color: "#B8B8FF" },
];

const ANIMAL_REWARDS = [
  { emoji: "🐱", name: "Chat", need: 5 },
  { emoji: "🐶", name: "Chien", need: 10 },
  { emoji: "🐰", name: "Lapin", need: 15 },
  { emoji: "🦊", name: "Renard", need: 20 },
  { emoji: "🐼", name: "Panda", need: 30 },
  { emoji: "🦁", name: "Lion", need: 40 },
  { emoji: "🐲", name: "Dragon", need: 50 },
  { emoji: "🦄", name: "Licorne", need: 70 },
  { emoji: "🐙", name: "Poulpe", need: 90 },
  { emoji: "🦋", name: "Papillon Magique", need: 100 },
];

const ENCOURAGEMENTS = [
  "Super ! 🌟", "Bravo ! 🎉", "Génial ! ✨", "Trop fort ! 💪",
  "Excellent ! 🚀", "Wahou ! 🌈", "Magnifique ! 🏆", "Champion ! 👑",
];

const WRONG_MESSAGES = [
  "Presque ! Essaie encore 💪", "Pas tout à fait… 🤔",
  "Oups ! Réessaie 🌟", "Tu vas y arriver ! 💫",
];

function loadSaved(key, fallback) {
  try {
    const raw = localStorage.getItem("ms-" + key);
    return raw !== null ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  localStorage.setItem("ms-" + key, JSON.stringify(value));
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateQuestion(mode, tables) {
  // For mixte, pick a random operation
  const actualMode = mode === "mixte"
    ? ["addition", "soustraction", "multiplication", "division"][randInt(0, 3)]
    : mode;

  switch (actualMode) {
    case "addition": {
      const a = randInt(2, 50);
      const b = randInt(2, 50);
      return { a, b, answer: a + b, symbol: "+", mode: actualMode };
    }
    case "soustraction": {
      const a = randInt(10, 99);
      const b = randInt(2, a - 1);
      return { a, b, answer: a - b, symbol: "−", mode: actualMode };
    }
    case "division": {
      const divisor = tables.length > 0 ? tables[randInt(0, tables.length - 1)] : randInt(2, 10);
      const quotient = randInt(1, 10);
      const dividend = divisor * quotient;
      return { a: dividend, b: divisor, answer: quotient, symbol: "÷", mode: actualMode };
    }
    case "multiplication":
    default: {
      const a = tables.length > 0 ? tables[randInt(0, tables.length - 1)] : randInt(2, 10);
      const b = randInt(1, 10);
      return { a, b, answer: a * b, symbol: "×", mode: actualMode };
    }
  }
}

function generateChoices(correct, mode) {
  const choices = new Set([correct]);
  const range = mode === "addition" ? 15 : mode === "soustraction" ? 12 : 20;
  let attempts = 0;
  while (choices.size < 4 && attempts < 100) {
    attempts++;
    const offset = randInt(1, range) * (Math.random() > 0.5 ? 1 : -1);
    const wrong = correct + offset;
    if (wrong > 0 && wrong !== correct) choices.add(wrong);
  }
  // Fallback if not enough choices
  let fill = 1;
  while (choices.size < 4) {
    if (!choices.has(correct + fill)) choices.add(correct + fill);
    fill++;
  }
  return [...choices].sort(() => Math.random() - 0.5);
}

function StarParticle({ x, delay }) {
  return (
    <div style={{
      position: "absolute",
      left: `${x}%`,
      top: "-10px",
      fontSize: Math.random() > 0.5 ? "18px" : "24px",
      animation: `starfall ${2 + Math.random() * 3}s linear ${delay}s infinite`,
      opacity: 0.15 + Math.random() * 0.2,
      pointerEvents: "none",
    }}>⭐</div>
  );
}

function CelebrationBurst({ show }) {
  if (!show) return null;
  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    emoji: ["⭐", "🌟", "✨", "💫", "🎉", "🎊"][Math.floor(Math.random() * 6)],
    x: 50 + (Math.random() - 0.5) * 80,
    angle: (i / 20) * 360,
    distance: 60 + Math.random() * 120,
    size: 16 + Math.random() * 20,
    delay: Math.random() * 0.2,
  }));

  return (
    <div style={{
      position: "fixed", inset: 0, pointerEvents: "none", zIndex: 100,
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      {particles.map(p => (
        <div key={p.id} style={{
          position: "absolute",
          fontSize: p.size,
          left: `${p.x}%`,
          animation: `burst 1s ease-out ${p.delay}s forwards`,
          opacity: 0,
          "--angle": `${p.angle}deg`,
          "--distance": `${p.distance}px`,
        }}>{p.emoji}</div>
      ))}
    </div>
  );
}

function NewAnimalModal({ animal, onClose }) {
  if (!animal) return null;
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 200,
      background: "rgba(0,0,0,0.7)",
      display: "flex", alignItems: "center", justifyContent: "center",
      backdropFilter: "blur(8px)",
      animation: "modalIn 0.3s ease",
    }} onClick={onClose}>
      <div style={{
        background: "linear-gradient(145deg, #1a1a3e, #2d1b4e)",
        borderRadius: 32,
        padding: "48px 40px",
        textAlign: "center",
        maxWidth: 340,
        border: "2px solid rgba(255,215,0,0.3)",
        boxShadow: "0 0 60px rgba(255,215,0,0.15), 0 20px 60px rgba(0,0,0,0.5)",
        animation: "popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
      }} onClick={e => e.stopPropagation()}>
        <div style={{ fontSize: 80, marginBottom: 16, animation: "wobble 0.8s ease" }}>
          {animal.emoji}
        </div>
        <p style={{
          fontSize: 13, letterSpacing: 3, textTransform: "uppercase",
          color: "#FFD700", marginBottom: 8, fontWeight: 600,
        }}>🎉 Nouvel ami débloqué !</p>
        <p style={{
          fontFamily: "'Fredoka', sans-serif",
          fontSize: 28, fontWeight: 600, color: "#fff", marginBottom: 24,
        }}>{animal.name}</p>
        <button onClick={onClose} style={{
          background: "linear-gradient(135deg, #FFD700, #FFA500)",
          border: "none", borderRadius: 16, padding: "14px 36px",
          fontFamily: "'Fredoka', sans-serif",
          fontSize: 18, fontWeight: 600, color: "#1a0a3e",
          cursor: "pointer", boxShadow: "0 4px 20px rgba(255,215,0,0.3)",
        }}>Trop bien ! 🌟</button>
      </div>
    </div>
  );
}

export default function MultiplicationApp() {
  const [screen, setScreen] = useState("home");
  const [mode, setMode] = useState(() => loadSaved("mode", "multiplication"));
  const [selectedTables, setSelectedTables] = useState(() => loadSaved("tables", [...TABLES]));
  const [question, setQuestion] = useState(null);
  const [choices, setChoices] = useState([]);
  const [score, setScore] = useState(0);
  const [totalStars, setTotalStars] = useState(() => loadSaved("totalStars", 0));
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(() => loadSaved("bestStreak", 0));
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [newAnimal, setNewAnimal] = useState(null);
  const [unlockedAnimals, setUnlockedAnimals] = useState(() => loadSaved("animals", []));
  const [shakeWrong, setShakeWrong] = useState(null);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionTotal, setSessionTotal] = useState(0);
  const timerRef = useRef(null);

  // Persist to localStorage
  useEffect(() => { save("totalStars", totalStars); }, [totalStars]);
  useEffect(() => { save("bestStreak", bestStreak); }, [bestStreak]);
  useEffect(() => { save("animals", unlockedAnimals); }, [unlockedAnimals]);
  useEffect(() => { save("tables", selectedTables); }, [selectedTables]);
  useEffect(() => { save("mode", mode); }, [mode]);

  const showTables = mode === "multiplication" || mode === "division" || mode === "mixte";
  const currentMode = MODES.find(m => m.id === mode);

  const nextQuestion = useCallback(() => {
    const q = generateQuestion(mode, selectedTables);
    setQuestion(q);
    setChoices(generateChoices(q.answer, q.mode));
    setFeedback(null);
    setShakeWrong(null);
  }, [mode, selectedTables]);

  const canStart = () => {
    if (showTables && selectedTables.length === 0) return false;
    return true;
  };

  const startGame = () => {
    if (!canStart()) return;
    setScore(0);
    setStreak(0);
    setQuestionsAnswered(0);
    setSessionCorrect(0);
    setSessionTotal(0);
    setScreen("game");
    const q = generateQuestion(mode, selectedTables);
    setQuestion(q);
    setChoices(generateChoices(q.answer, q.mode));
    setFeedback(null);
  };

  const handleAnswer = (value) => {
    if (feedback) return;
    setSessionTotal(t => t + 1);

    if (value === question.answer) {
      const newStreak = streak + 1;
      const bonus = newStreak >= 5 ? 3 : newStreak >= 3 ? 2 : 1;
      const earned = bonus;
      setScore(s => s + earned);
      setTotalStars(t => {
        const next = t + earned;
        const justUnlocked = ANIMAL_REWARDS.find(
          a => next >= a.need && t < a.need
        );
        if (justUnlocked && !unlockedAnimals.includes(justUnlocked.name)) {
          setTimeout(() => setNewAnimal(justUnlocked), 800);
          setUnlockedAnimals(prev => [...prev, justUnlocked.name]);
        }
        return next;
      });
      setStreak(newStreak);
      if (newStreak > bestStreak) setBestStreak(newStreak);
      setSessionCorrect(c => c + 1);
      setQuestionsAnswered(q => q + 1);
      setFeedback({
        correct: true,
        message: ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)],
        bonus: bonus > 1 ? `+${bonus} ⭐` : null,
      });
      setShowCelebration(newStreak > 0 && newStreak % 5 === 0);

      timerRef.current = setTimeout(() => {
        setShowCelebration(false);
        nextQuestion();
      }, 1200);
    } else {
      setStreak(0);
      setShakeWrong(value);
      setFeedback({
        correct: false,
        message: WRONG_MESSAGES[Math.floor(Math.random() * WRONG_MESSAGES.length)],
        correctAnswer: question.answer,
      });
      timerRef.current = setTimeout(() => {
        nextQuestion();
      }, 2200);
    }
  };

  useEffect(() => {
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, []);

  const bgStars = useRef(
    Array.from({ length: 12 }, (_, i) => ({
      id: i, x: Math.random() * 100, delay: Math.random() * 5,
    }))
  ).current;

  const nextAnimal = ANIMAL_REWARDS.find(a => totalStars < a.need);
  const prevAnimal = [...ANIMAL_REWARDS].reverse().find(a => totalStars >= a.need);
  const progressToNext = nextAnimal
    ? ((totalStars - (prevAnimal?.need || 0)) / (nextAnimal.need - (prevAnimal?.need || 0))) * 100
    : 100;

  const toggleTable = (t) => {
    setSelectedTables(prev =>
      prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]
    );
  };

  const selectAll = () => setSelectedTables([...TABLES]);
  const deselectAll = () => setSelectedTables([]);

  // Operator symbol color in game
  const symbolColor = question
    ? (MODES.find(m => m.id === question.mode) || currentMode)?.color || "#8888bb"
    : "#8888bb";

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(170deg, #0B0B2B 0%, #1a0a3e 40%, #2d1654 70%, #0B0B2B 100%)",
      color: "#fff",
      fontFamily: "'Fredoka', 'Nunito', sans-serif",
      position: "relative",
      overflow: "hidden",
      userSelect: "none",
    }}>
      <style>{`
        @keyframes starfall {
          0% { transform: translateY(-20px) rotate(0deg); opacity: 0; }
          10% { opacity: 0.3; }
          90% { opacity: 0.15; }
          100% { transform: translateY(110vh) rotate(360deg); opacity: 0; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-12px); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes popIn {
          0% { transform: scale(0.5); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes wobble {
          0% { transform: rotate(0); }
          25% { transform: rotate(-10deg) scale(1.1); }
          50% { transform: rotate(10deg) scale(1.05); }
          75% { transform: rotate(-5deg); }
          100% { transform: rotate(0) scale(1); }
        }
        @keyframes shakeX {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-12px); }
          40% { transform: translateX(12px); }
          60% { transform: translateX(-8px); }
          80% { transform: translateX(8px); }
        }
        @keyframes burst {
          0% { transform: translate(0, 0) scale(0); opacity: 1; }
          100% { transform: translate(calc(cos(var(--angle)) * var(--distance)), calc(sin(var(--angle)) * var(--distance) - 80px)) scale(1); opacity: 0; }
        }
        @keyframes modalIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes correctFlash {
          0% { box-shadow: 0 0 0 0 rgba(76,217,100,0.6); }
          50% { box-shadow: 0 0 30px 10px rgba(76,217,100,0.3); }
          100% { box-shadow: 0 0 0 0 rgba(76,217,100,0); }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes bounceIn {
          0% { transform: scale(0); }
          60% { transform: scale(1.15); }
          100% { transform: scale(1); }
        }
        @keyframes streakPulse {
          0%, 100% { text-shadow: 0 0 10px rgba(255,165,0,0.3); }
          50% { text-shadow: 0 0 25px rgba(255,165,0,0.6); }
        }

        .choice-btn {
          width: 100%;
          padding: 20px;
          border: 2.5px solid rgba(255,255,255,0.12);
          border-radius: 20px;
          background: rgba(255,255,255,0.06);
          color: #fff;
          font-family: 'Fredoka', sans-serif;
          font-size: 28px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          backdrop-filter: blur(4px);
          -webkit-tap-highlight-color: transparent;
          outline: none;
        }
        .choice-btn:hover:not(:disabled) {
          border-color: rgba(255,255,255,0.35);
          background: rgba(255,255,255,0.12);
          transform: scale(1.04);
        }
        .choice-btn:active:not(:disabled) {
          transform: scale(0.97);
        }
        .choice-btn.correct {
          border-color: #4CD964;
          background: rgba(76,217,100,0.2);
          animation: correctFlash 0.6s ease;
        }
        .choice-btn.wrong {
          border-color: #FF6B6B;
          background: rgba(255,107,107,0.15);
          animation: shakeX 0.5s ease;
        }
        .choice-btn.reveal {
          border-color: #4CD964;
          background: rgba(76,217,100,0.15);
        }

        .table-chip {
          width: 56px; height: 56px;
          border-radius: 16px;
          border: 2.5px solid rgba(255,255,255,0.12);
          background: rgba(255,255,255,0.05);
          color: #aaa;
          font-family: 'Fredoka', sans-serif;
          font-size: 22px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s;
          display: flex; align-items: center; justify-content: center;
          -webkit-tap-highlight-color: transparent;
          outline: none;
        }
        .table-chip:hover { transform: scale(1.1); }
        .table-chip.selected {
          border-color: #FFD700;
          background: rgba(255,215,0,0.15);
          color: #FFD700;
          box-shadow: 0 0 20px rgba(255,215,0,0.15);
        }

        .mode-chip {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          padding: 12px 14px;
          border-radius: 16px;
          border: 2.5px solid rgba(255,255,255,0.1);
          background: rgba(255,255,255,0.04);
          color: #888;
          font-family: 'Fredoka', sans-serif;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s;
          -webkit-tap-highlight-color: transparent;
          outline: none;
          min-width: 72px;
        }
        .mode-chip:hover { transform: scale(1.06); }
        .mode-chip.active {
          border-color: var(--mode-color);
          background: color-mix(in srgb, var(--mode-color) 12%, transparent);
          color: var(--mode-color);
          box-shadow: 0 0 20px color-mix(in srgb, var(--mode-color) 20%, transparent);
        }

        .home-btn {
          border: none;
          border-radius: 22px;
          padding: 18px 48px;
          font-family: 'Fredoka', sans-serif;
          font-size: 22px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          -webkit-tap-highlight-color: transparent;
          outline: none;
        }
        .home-btn:hover { transform: scale(1.05); }
        .home-btn:active { transform: scale(0.97); }

        .icon-btn {
          width: 48px; height: 48px;
          border-radius: 14px;
          border: 1.5px solid rgba(255,255,255,0.1);
          background: rgba(255,255,255,0.05);
          color: #aaa;
          font-size: 20px;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: all 0.2s;
          -webkit-tap-highlight-color: transparent;
          outline: none;
        }
        .icon-btn:hover { background: rgba(255,255,255,0.1); color: #fff; }

        .select-link {
          background: none;
          border: none;
          color: #888;
          font-family: 'Fredoka', sans-serif;
          font-size: 13px;
          cursor: pointer;
          padding: 4px 8px;
          border-radius: 8px;
          transition: all 0.2s;
        }
        .select-link:hover { color: #FFD700; background: rgba(255,215,0,0.08); }
      `}</style>

      {/* Background stars */}
      {bgStars.map(s => <StarParticle key={s.id} x={s.x} delay={s.delay} />)}

      <CelebrationBurst show={showCelebration} />
      <NewAnimalModal animal={newAnimal} onClose={() => setNewAnimal(null)} />

      <div style={{ maxWidth: 480, margin: "0 auto", padding: "20px 20px 40px", position: "relative", zIndex: 1 }}>

        {/* ─── HOME SCREEN ─── */}
        {screen === "home" && (
          <div style={{ animation: "slideUp 0.5s ease" }}>
            {/* Title */}
            <div style={{ textAlign: "center", paddingTop: 40, marginBottom: 36 }}>
              <div style={{
                fontSize: 64,
                marginBottom: 12,
                animation: "float 3s ease-in-out infinite",
              }}>🚀</div>
              <h1 style={{
                fontFamily: "'Fredoka', sans-serif",
                fontSize: "clamp(28px, 7vw, 38px)",
                fontWeight: 700,
                marginBottom: 8,
                background: "linear-gradient(135deg, #FFD700, #FF8C00, #FF6B6B)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}>
                Multi-Stars
              </h1>
              <p style={{ color: "#8888bb", fontSize: 15 }}>
                Apprends le calcul en t'amusant !
              </p>
            </div>

            {/* Stars counter */}
            <div style={{
              background: "rgba(255,255,255,0.05)",
              borderRadius: 20,
              padding: "16px 20px",
              border: "1px solid rgba(255,255,255,0.08)",
              marginBottom: 12,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}>
              <div>
                <p style={{ fontSize: 12, color: "#888", letterSpacing: 1, textTransform: "uppercase", marginBottom: 2 }}>Mes étoiles</p>
                <p style={{ fontSize: 28, fontWeight: 700, color: "#FFD700" }}>
                  {totalStars} ⭐
                </p>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ fontSize: 12, color: "#888", letterSpacing: 1, textTransform: "uppercase", marginBottom: 2 }}>Record série</p>
                <p style={{ fontSize: 28, fontWeight: 700, color: "#FF8C00" }}>
                  {bestStreak} 🔥
                </p>
              </div>
            </div>

            {/* Next animal progress */}
            {nextAnimal && (
              <div style={{
                background: "rgba(255,255,255,0.05)",
                borderRadius: 20,
                padding: "16px 20px",
                border: "1px solid rgba(255,255,255,0.08)",
                marginBottom: 24,
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ fontSize: 13, color: "#aaa" }}>Prochain ami :</span>
                  <span style={{ fontSize: 20 }}>{nextAnimal.emoji} <span style={{ fontSize: 13, color: "#aaa" }}>{nextAnimal.name}</span></span>
                </div>
                <div style={{
                  height: 10, borderRadius: 10,
                  background: "rgba(255,255,255,0.08)",
                  overflow: "hidden",
                }}>
                  <div style={{
                    height: "100%", borderRadius: 10,
                    background: "linear-gradient(90deg, #FFD700, #FF8C00)",
                    width: `${Math.min(progressToNext, 100)}%`,
                    transition: "width 0.5s",
                  }} />
                </div>
                <p style={{ fontSize: 11, color: "#666", marginTop: 6, textAlign: "right" }}>
                  {totalStars} / {nextAnimal.need} ⭐
                </p>
              </div>
            )}

            {/* Mode selection */}
            <div style={{ marginBottom: 24 }}>
              <p style={{
                fontSize: 14, fontWeight: 600, color: "#bbb",
                marginBottom: 12, textAlign: "center",
              }}>
                Type de calcul 🧮
              </p>
              <div style={{
                display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center",
              }}>
                {MODES.map(m => (
                  <button
                    key={m.id}
                    className={`mode-chip ${mode === m.id ? "active" : ""}`}
                    style={{ "--mode-color": m.color }}
                    onClick={() => setMode(m.id)}
                  >
                    <span style={{ fontSize: 22 }}>{m.emoji}</span>
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Table selection — only for modes that use tables */}
            {showTables && (
              <div style={{ marginBottom: 24 }}>
                <div style={{
                  display: "flex", alignItems: "center", justifyContent: "center",
                  gap: 8, marginBottom: 14,
                }}>
                  <p style={{
                    fontSize: 14, fontWeight: 600, color: "#bbb",
                  }}>
                    {mode === "division" ? "Tables pour la division ✏️" : mode === "mixte" ? "Tables (× et ÷) ✏️" : "Choisis tes tables ✏️"}
                  </p>
                  <button className="select-link" onClick={selectAll}>Toutes</button>
                  <button className="select-link" onClick={deselectAll}>Aucune</button>
                </div>
                <div style={{
                  display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center",
                }}>
                  {TABLES.map(t => (
                    <button
                      key={t}
                      className={`table-chip ${selectedTables.includes(t) ? "selected" : ""}`}
                      onClick={() => toggleTable(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Start button */}
            <div style={{ textAlign: "center", marginBottom: 28 }}>
              <button
                className="home-btn"
                style={{
                  background: canStart()
                    ? `linear-gradient(135deg, ${currentMode?.color || "#FFD700"}, #FF8C00)`
                    : "rgba(255,255,255,0.1)",
                  color: canStart() ? "#1a0a3e" : "#666",
                  cursor: canStart() ? "pointer" : "not-allowed",
                  boxShadow: canStart()
                    ? `0 8px 32px ${currentMode?.color || "#FFD700"}40`
                    : "none",
                }}
                onClick={startGame}
                disabled={!canStart()}
              >
                C'est parti ! 🚀
              </button>
              {showTables && selectedTables.length === 0 && (
                <p style={{ fontSize: 13, color: "#FF6B6B", marginTop: 10 }}>
                  Choisis au moins une table 😊
                </p>
              )}
            </div>

            {/* Unlocked animals */}
            <div style={{
              background: "rgba(255,255,255,0.04)",
              borderRadius: 20,
              padding: "16px 20px",
              border: "1px solid rgba(255,255,255,0.06)",
            }}>
              <p style={{ fontSize: 13, color: "#888", marginBottom: 10, textAlign: "center" }}>
                Mes amis ({unlockedAnimals.length}/{ANIMAL_REWARDS.length})
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
                {ANIMAL_REWARDS.map((a, i) => (
                  <div key={i} style={{
                    width: 44, height: 44, borderRadius: 12,
                    background: unlockedAnimals.includes(a.name) ? "rgba(255,215,0,0.1)" : "rgba(255,255,255,0.04)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 24,
                    border: `1.5px solid ${unlockedAnimals.includes(a.name) ? "rgba(255,215,0,0.3)" : "rgba(255,255,255,0.06)"}`,
                    opacity: unlockedAnimals.includes(a.name) ? 1 : 0.3,
                    transition: "all 0.3s",
                  }}>
                    {unlockedAnimals.includes(a.name) ? a.emoji : "❓"}
                  </div>
                ))}
              </div>
            </div>

            {/* My Animals button */}
            <div style={{ textAlign: "center", marginTop: 16 }}>
              <button
                className="icon-btn"
                style={{ width: "auto", padding: "10px 20px", fontSize: 13, gap: 6, display: "inline-flex" }}
                onClick={() => setScreen("zoo")}
              >
                🏠 Ma collection
              </button>
            </div>
          </div>
        )}

        {/* ─── GAME SCREEN ─── */}
        {screen === "game" && question && (
          <div style={{ animation: "slideUp 0.4s ease" }}>
            {/* Top bar */}
            <div style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              marginBottom: 24,
            }}>
              <button className="icon-btn" onClick={() => setScreen("result")}>
                ✕
              </button>
              <div style={{
                display: "flex", gap: 16, alignItems: "center",
              }}>
                <div style={{ textAlign: "center" }}>
                  <p style={{ fontSize: 20, fontWeight: 700, color: "#FFD700" }}>{score}⭐</p>
                </div>
                {streak >= 2 && (
                  <div style={{
                    padding: "6px 14px", borderRadius: 100,
                    background: "rgba(255,165,0,0.15)",
                    border: "1.5px solid rgba(255,165,0,0.3)",
                    animation: "streakPulse 1.5s ease infinite",
                  }}>
                    <span style={{ fontSize: 16, fontWeight: 700, color: "#FF8C00" }}>
                      {streak}🔥
                    </span>
                  </div>
                )}
              </div>
              <div style={{ fontSize: 13, color: "#888" }}>
                Q{questionsAnswered + 1}
              </div>
            </div>

            {/* Mode badge */}
            <div style={{ textAlign: "center", marginBottom: 8 }}>
              <span style={{
                fontSize: 12, fontWeight: 600, color: symbolColor,
                padding: "4px 12px", borderRadius: 100,
                background: `${symbolColor}18`,
                border: `1px solid ${symbolColor}30`,
              }}>
                {MODES.find(m => m.id === question.mode)?.label || currentMode?.label}
              </span>
            </div>

            {/* Streak bonus indicator */}
            {streak >= 3 && (
              <div style={{
                textAlign: "center", marginBottom: 12,
                fontSize: 12, color: "#FF8C00", fontWeight: 600,
                animation: "bounceIn 0.3s ease",
              }}>
                {streak >= 5 ? "🔥 MÉGA COMBO × 3 !" : "🔥 COMBO × 2 !"}
              </div>
            )}

            {/* Question */}
            <div style={{
              textAlign: "center",
              padding: "36px 20px",
              marginBottom: 28,
              background: "rgba(255,255,255,0.04)",
              borderRadius: 28,
              border: "1px solid rgba(255,255,255,0.08)",
            }}>
              <p style={{
                fontSize: "clamp(44px, 12vw, 64px)",
                fontWeight: 700,
                letterSpacing: 4,
                lineHeight: 1,
              }}>
                <span style={{ color: "#FFD700" }}>{question.a}</span>
                <span style={{ color: symbolColor, margin: "0 8px" }}>{question.symbol}</span>
                <span style={{ color: "#FF8C00" }}>{question.b}</span>
              </p>
              <p style={{ fontSize: 16, color: "#555", marginTop: 8 }}>
                = ?
              </p>
            </div>

            {/* Choices */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
              marginBottom: 24,
            }}>
              {choices.map((c, i) => {
                let className = "choice-btn";
                if (feedback) {
                  if (c === question.answer) className += feedback.correct ? " correct" : " reveal";
                  if (c === shakeWrong) className += " wrong";
                }
                return (
                  <button
                    key={i}
                    className={className}
                    onClick={() => handleAnswer(c)}
                    disabled={!!feedback}
                    style={{
                      animationDelay: `${i * 60}ms`,
                    }}
                  >
                    {c}
                  </button>
                );
              })}
            </div>

            {/* Feedback */}
            {feedback && (
              <div style={{
                textAlign: "center",
                animation: "bounceIn 0.3s ease",
              }}>
                <p style={{
                  fontSize: 22,
                  fontWeight: 600,
                  color: feedback.correct ? "#4CD964" : "#FF6B6B",
                  marginBottom: 4,
                }}>
                  {feedback.message}
                </p>
                {feedback.bonus && (
                  <p style={{ fontSize: 16, color: "#FFD700" }}>{feedback.bonus}</p>
                )}
                {!feedback.correct && (
                  <p style={{ fontSize: 15, color: "#aaa", marginTop: 4 }}>
                    La réponse était <strong style={{ color: "#4CD964" }}>{feedback.correctAnswer}</strong>
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* ─── RESULT SCREEN ─── */}
        {screen === "result" && (
          <div style={{ animation: "slideUp 0.5s ease", textAlign: "center", paddingTop: 48 }}>
            <div style={{
              fontSize: 72, marginBottom: 16,
              animation: "wobble 0.8s ease",
            }}>
              {sessionCorrect >= sessionTotal * 0.8 ? "🏆" : sessionCorrect >= sessionTotal * 0.5 ? "⭐" : "💪"}
            </div>
            <h2 style={{
              fontFamily: "'Fredoka', sans-serif",
              fontSize: 30, fontWeight: 700, marginBottom: 8,
              background: "linear-gradient(135deg, #FFD700, #FF8C00)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}>
              {sessionCorrect >= sessionTotal * 0.8 ? "Fantastique !" : sessionCorrect >= sessionTotal * 0.5 ? "Bien joué !" : "Continue comme ça !"}
            </h2>

            <div style={{
              display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12,
              marginTop: 28, marginBottom: 36,
            }}>
              {[
                { label: "Étoiles gagnées", value: `${score} ⭐`, color: "#FFD700" },
                { label: "Bonnes réponses", value: `${sessionCorrect}/${sessionTotal}`, color: "#4CD964" },
                { label: "Meilleure série", value: `${bestStreak} 🔥`, color: "#FF8C00" },
                { label: "Total étoiles", value: `${totalStars} ⭐`, color: "#B8B8FF" },
              ].map((s, i) => (
                <div key={i} style={{
                  background: "rgba(255,255,255,0.05)",
                  borderRadius: 18, padding: "18px 14px",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}>
                  <p style={{ fontSize: 11, color: "#888", letterSpacing: 1, textTransform: "uppercase", marginBottom: 6 }}>{s.label}</p>
                  <p style={{ fontSize: 24, fontWeight: 700, color: s.color }}>{s.value}</p>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <button
                className="home-btn"
                style={{
                  background: `linear-gradient(135deg, ${currentMode?.color || "#FFD700"}, #FF8C00)`,
                  color: "#1a0a3e",
                  boxShadow: `0 8px 32px ${currentMode?.color || "#FFD700"}40`,
                }}
                onClick={startGame}
              >
                Rejouer 🔄
              </button>
              <button
                className="home-btn"
                style={{
                  background: "rgba(255,255,255,0.08)",
                  color: "#aaa",
                  border: "1.5px solid rgba(255,255,255,0.1)",
                }}
                onClick={() => setScreen("home")}
              >
                Accueil 🏠
              </button>
            </div>
          </div>
        )}

        {/* ─── ZOO / COLLECTION SCREEN ─── */}
        {screen === "zoo" && (
          <div style={{ animation: "slideUp 0.5s ease" }}>
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              marginBottom: 28,
            }}>
              <button className="icon-btn" onClick={() => setScreen("home")}>←</button>
              <h2 style={{
                fontFamily: "'Fredoka', sans-serif",
                fontSize: 22, fontWeight: 700,
              }}>Ma Collection 🏠</h2>
              <div style={{ width: 48 }} />
            </div>

            <p style={{ textAlign: "center", color: "#888", fontSize: 14, marginBottom: 24 }}>
              {unlockedAnimals.length} / {ANIMAL_REWARDS.length} amis débloqués
            </p>

            <div style={{
              display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12,
            }}>
              {ANIMAL_REWARDS.map((a, i) => {
                const unlocked = unlockedAnimals.includes(a.name);
                return (
                  <div key={i} style={{
                    background: unlocked ? "rgba(255,215,0,0.06)" : "rgba(255,255,255,0.03)",
                    borderRadius: 20, padding: "24px 16px",
                    border: `1.5px solid ${unlocked ? "rgba(255,215,0,0.2)" : "rgba(255,255,255,0.06)"}`,
                    textAlign: "center",
                    opacity: unlocked ? 1 : 0.4,
                    transition: "all 0.3s",
                  }}>
                    <div style={{ fontSize: 48, marginBottom: 8 }}>
                      {unlocked ? a.emoji : "🔒"}
                    </div>
                    <p style={{
                      fontWeight: 600, fontSize: 15, marginBottom: 4,
                      color: unlocked ? "#fff" : "#666",
                    }}>{unlocked ? a.name : "???"}</p>
                    <p style={{ fontSize: 12, color: "#666" }}>
                      {unlocked ? "✅ Débloqué" : `${a.need} ⭐ nécessaires`}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
