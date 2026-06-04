import { Node, Step, MathError } from "./types";
import { format, formatNum } from "./parser";
import { mentalTip } from "./mental";

const SYM: Record<string, string> = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷",
  "^": "^",
};

function applyOp(op: string, a: number, b: number): number {
  switch (op) {
    case "+":
      return a + b;
    case "-":
      return a - b;
    case "*":
      return a * b;
    case "/":
      if (b === 0) throw new MathError("You can't divide by zero.");
      return a / b;
    case "^":
      return Math.pow(a, b);
    default:
      throw new MathError(`Unknown operator "${op}".`);
  }
}

function describe(op: string, a: number, b: number, result: number): string {
  const A = formatNum(a);
  const B = formatNum(b);
  const R = formatNum(result);
  switch (op) {
    case "+":
      return `Add: ${A} + ${B} = ${R}.`;
    case "-":
      return `Subtract: ${A} − ${B} = ${R}.`;
    case "*":
      return `Multiply: ${A} × ${B} = ${R}. (Multiplication comes before addition and subtraction.)`;
    case "/":
      return `Divide: ${A} ÷ ${B} = ${R}.`;
    case "^":
      return `Power: ${A} raised to the ${B} = ${R}. (Exponents are evaluated first.)`;
    default:
      return `${A} ${SYM[op]} ${B} = ${R}.`;
  }
}

interface Reduction {
  node: Node;
  explanation: string | null;
  tip?: string | null;
}

// Reduce the FIRST evaluable operation in correct evaluation order.
// Returns the new tree, an explanation, and an optional mental-math tip.
function reduceOnce(node: Node): Reduction {
  if (node.type === "binary") {
    const left = reduceOnce(node.left);
    if (left.explanation) {
      return { node: { ...node, left: left.node }, explanation: left.explanation, tip: left.tip };
    }
    const right = reduceOnce(node.right);
    if (right.explanation) {
      return { node: { ...node, right: right.node }, explanation: right.explanation, tip: right.tip };
    }
    if (node.left.type === "num" && node.right.type === "num") {
      const value = applyOp(node.op, node.left.value, node.right.value);
      return {
        node: { type: "num", value },
        explanation: describe(node.op, node.left.value, node.right.value, value),
        tip: mentalTip(node.op, node.left.value, node.right.value, value),
      };
    }
    return { node, explanation: null };
  }

  if (node.type === "unary") {
    const inner = reduceOnce(node.operand);
    if (inner.explanation) {
      return { node: { ...node, operand: inner.node }, explanation: inner.explanation, tip: inner.tip };
    }
    if (node.operand.type === "num") {
      const value = -node.operand.value;
      return {
        node: { type: "num", value },
        explanation: `Apply the negative sign: −(${formatNum(node.operand.value)}) = ${formatNum(value)}.`,
      };
    }
    return { node, explanation: null };
  }

  return { node, explanation: null };
}

// Fully evaluate an arithmetic AST, recording one teaching step per operation.
export function evaluateWithSteps(root: Node): { value: number; steps: Step[] } {
  const steps: Step[] = [];
  let current = root;
  let guard = 0;

  while (current.type !== "num") {
    if (guard++ > 5000) throw new MathError("This expression is too complex to evaluate.");
    const { node, explanation, tip } = reduceOnce(current);
    if (!explanation) {
      // Nothing reduced but not a number -> stuck (e.g. stray variable).
      throw new MathError("I couldn't finish evaluating this expression.");
    }
    current = node;
    steps.push({ explanation, expression: format(current), tip: tip ?? undefined });
  }

  return { value: current.value, steps };
}
