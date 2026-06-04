import { useState, useEffect, useRef } from "react";
import { solve } from "./math/solve";
import { Solution, MathError } from "./math/types";

const EXAMPLES = [
  "47 + 38",
  "12 * 5",
  "63 - 28",
  "35 ^ 2",
  "23 * 11",
  "2x + 3 = 7",
];

interface Result {
  solution?: Solution;
  error?: string;
}

export function App() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  // How many steps are currently revealed (for the step-by-step reveal).
  const [revealed, setRevealed] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Reveal steps one at a time once we have a solution.
  useEffect(() => {
    if (!result?.solution) return;
    const total = result.solution.steps.length;
    if (revealed >= total) return;
    const t = setTimeout(() => setRevealed((r) => r + 1), 550);
    return () => clearTimeout(t);
  }, [result, revealed]);

  const handleSolve = (value: string) => {
    const text = value.trim();
    if (!text) return;
    setRevealed(0);
    try {
      setResult({ solution: solve(text) });
    } catch (e) {
      const msg = e instanceof MathError ? e.message : "Something went wrong reading that problem.";
      setResult({ error: msg });
    }
  };

  const solution = result?.solution;
  const allRevealed = solution ? revealed >= solution.steps.length : false;

  return (
    <div className="app">
      <header>
        <h1>
          <span className="mascot">🧮</span> Mathzilla
        </h1>
        <p className="tagline">
          Hi! Type a sum or an equation and I'll solve it step by step — plus teach you{" "}
          <em>super-quick tricks</em> to do maths in your head! 🧠✨
        </p>
      </header>

      <form
        className="solve-form"
        onSubmit={(e) => {
          e.preventDefault();
          handleSolve(input);
        }}
      >
        <input
          ref={inputRef}
          type="text"
          value={input}
          placeholder="Type a sum...  e.g. 12 × 5"
          onChange={(e) => setInput(e.target.value)}
          spellCheck={false}
          autoComplete="off"
        />
        <button type="submit">Show me! ✨</button>
      </form>

      <div className="examples">
        <span>Tap to try:</span>
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            className="chip"
            onClick={() => {
              setInput(ex);
              handleSolve(ex);
            }}
          >
            {ex}
          </button>
        ))}
      </div>

      {result?.error && <div className="error">🤔 Oops! {result.error}</div>}

      {solution && (
        <div className="solution">
          <div className="answer-card">
            <span className="answer-label">
              🎉 {solution.kind === "equation" ? "The answer is" : "Ta-da! It's"}
            </span>
            <span className="answer-value">{solution.answer}</span>
          </div>

          <h2>Let's see how! 👇</h2>
          <ol className="steps">
            {solution.steps.slice(0, revealed).map((step, i) => (
              <li key={i} className="step">
                <div className="step-num">{i + 1}</div>
                <div className="step-body">
                  <div className="step-text">{step.explanation}</div>
                  {step.expression && (
                    <code className="step-expr">{step.expression}</code>
                  )}
                  {step.tip && (
                    <div className="step-tip">
                      <span className="tip-icon">💡</span>
                      <span>
                        <strong>Quick trick:</strong> {step.tip}
                      </span>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>

          {!allRevealed && (
            <button className="skip" onClick={() => setRevealed(solution.steps.length)}>
              Skip to the end ⏭️
            </button>
          )}
        </div>
      )}

      <footer>
        Made for curious kids 🌟 &nbsp;·&nbsp; Works with + − × ÷, powers, brackets and
        equations &nbsp;·&nbsp; Runs safely in your browser
      </footer>
    </div>
  );
}
