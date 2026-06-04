// Shared types for the math engine.

// A single teaching step shown to the learner.
export interface Step {
  // Plain-language explanation of what we're doing and why.
  explanation: string;
  // The state of the expression/equation after this step (optional).
  expression?: string;
  // A mental-math shortcut for doing this step quickly in your head (optional).
  tip?: string;
}

// Result of solving a problem: the final answer plus the steps that got us there.
export interface Solution {
  kind: "arithmetic" | "equation";
  // The original input, normalized.
  input: string;
  // Human-readable final answer, e.g. "11" or "x = 2".
  answer: string;
  steps: Step[];
}

// ----- Abstract syntax tree -----

export type Node =
  | { type: "num"; value: number }
  | { type: "var"; name: string }
  | { type: "binary"; op: "+" | "-" | "*" | "/" | "^"; left: Node; right: Node }
  | { type: "unary"; op: "-"; operand: Node };

export class MathError extends Error {}
