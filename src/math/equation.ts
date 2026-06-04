import { Node, Step, MathError } from "./types";
import { formatNum } from "./parser";
import { mentalTip } from "./mental";

// A linear expression in one variable: value = a * x + b.
interface Linear {
  a: number;
  b: number;
}

// Reduce an AST to linear form, or throw if it isn't linear in the variable.
function linearize(node: Node): Linear {
  switch (node.type) {
    case "num":
      return { a: 0, b: node.value };
    case "var":
      return { a: 1, b: 0 };
    case "unary": {
      const inner = linearize(node.operand);
      return { a: -inner.a, b: -inner.b };
    }
    case "binary": {
      const l = linearize(node.left);
      const r = linearize(node.right);
      switch (node.op) {
        case "+":
          return { a: l.a + r.a, b: l.b + r.b };
        case "-":
          return { a: l.a - r.a, b: l.b - r.b };
        case "*":
          if (l.a === 0) return { a: r.a * l.b, b: r.b * l.b };
          if (r.a === 0) return { a: l.a * r.b, b: l.b * r.b };
          throw new MathError(
            "This looks non-linear (a variable multiplied by a variable). I can teach linear equations like 2x + 3 = 7."
          );
        case "/":
          if (r.a !== 0)
            throw new MathError("I can't yet solve equations with a variable in the denominator.");
          if (r.b === 0) throw new MathError("You can't divide by zero.");
          return { a: l.a / r.b, b: l.b / r.b };
        case "^": {
          if (r.a !== 0) throw new MathError("I can't solve equations with a variable exponent yet.");
          if (r.b === 1) return l;
          if (r.b === 0) return { a: 0, b: 1 };
          throw new MathError(
            "This looks non-linear (a power of the variable). I can teach linear equations like 2x + 3 = 7."
          );
        }
      }
    }
  }
}

// Format a single variable term like "x", "-x", or "3x".
function termLabel(a: number, v: string): string {
  if (a === 1) return v;
  if (a === -1) return `-${v}`;
  return `${formatNum(a)}${v}`;
}

// Format "a*x + b" as a readable side, given the variable name.
function formatSide(a: number, b: number, v: string): string {
  if (a === 0) return formatNum(b);

  let term: string;
  if (a === 1) term = v;
  else if (a === -1) term = `-${v}`;
  else term = `${formatNum(a)}${v}`;

  if (b === 0) return term;
  return b > 0 ? `${term} + ${formatNum(b)}` : `${term} − ${formatNum(Math.abs(b))}`;
}

// Solve a linear equation L = R for the single variable, with teaching steps.
export function solveEquation(left: Node, right: Node, v: string): { answer: string; steps: Step[] } {
  const steps: Step[] = [];
  const L = linearize(left);
  const R = linearize(right);

  steps.push({
    explanation: `Goal: get ${v} by itself on one side. First, write each side in the form (number)·${v} + (number).`,
    expression: `${formatSide(L.a, L.b, v)} = ${formatSide(R.a, R.b, v)}`,
  });

  // Move all variable terms to the left, all constants to the right.
  const a = L.a - R.a; // coefficient of x
  const c = R.b - L.b; // constant on the right

  if (R.a !== 0) {
    steps.push({
      explanation: `Move the ${v}-terms to the left by ${
        R.a > 0 ? "subtracting" : "adding"
      } ${termLabel(Math.abs(R.a), v)} ${R.a > 0 ? "from" : "to"} both sides.`,
      expression: `${formatSide(a, L.b, v)} = ${formatNum(R.b)}`,
    });
  }

  if (L.b !== 0) {
    const op = L.b > 0 ? "Subtract" : "Add";
    steps.push({
      explanation: `Move the constant to the right: ${op} ${formatNum(Math.abs(L.b))} ${
        L.b > 0 ? "from" : "to"
      } both sides.`,
      expression: `${formatSide(a, 0, v)} = ${formatNum(c)}`,
    });
  }

  // Now we have a*x = c.
  if (a === 0) {
    if (c === 0) {
      return {
        answer: "Infinitely many solutions (any value of " + v + " works).",
        steps: [
          ...steps,
          {
            explanation: `Both sides are identical (0 = 0), so the equation is true for every value of ${v}.`,
          },
        ],
      };
    }
    return {
      answer: "No solution.",
      steps: [
        ...steps,
        {
          explanation: `This reduces to ${formatNum(0)} = ${formatNum(c)}, which is never true — so there is no value of ${v} that works.`,
        },
      ],
    };
  }

  const x = c / a;
  if (a !== 1) {
    steps.push({
      explanation: `Divide both sides by ${formatNum(a)} to isolate ${v}.`,
      expression: `${v} = ${formatNum(c)} ÷ ${formatNum(a)}`,
      tip: mentalTip("/", c, a, x) ?? undefined,
    });
  }

  steps.push({
    explanation: `So ${v} = ${formatNum(x)}.`,
    expression: `${v} = ${formatNum(x)}`,
  });

  return { answer: `${v} = ${formatNum(x)}`, steps };
}
