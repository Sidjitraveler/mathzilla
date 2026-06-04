import { tokenize, Token } from "./tokenizer";
import { parse, collectVars, formatNum } from "./parser";
import { evaluateWithSteps } from "./evaluator";
import { solveEquation } from "./equation";
import { Solution, MathError } from "./types";

// Main entry point: take a raw string, return a full teaching solution.
export function solve(raw: string): Solution {
  const input = raw.trim();
  const tokens = tokenize(input);

  // Split on "=" to detect an equation.
  const eqIndex = tokens.findIndex((t) => t.type === "equals");
  if (tokens.filter((t) => t.type === "equals").length > 1) {
    throw new MathError("Please use only one '=' sign.");
  }

  if (eqIndex !== -1) {
    const leftTokens = tokens.slice(0, eqIndex);
    const rightTokens = tokens.slice(eqIndex + 1);
    if (leftTokens.length === 0 || rightTokens.length === 0) {
      throw new MathError("An equation needs an expression on both sides of '='.");
    }
    const left = parse(leftTokens);
    const right = parse(rightTokens);
    const vars = new Set([...collectVars(left), ...collectVars(right)]);

    if (vars.size === 0) {
      throw new MathError("This has no variable to solve for. Drop the '=' to just evaluate it.");
    }
    if (vars.size > 1) {
      throw new MathError("I can solve for one variable at a time (e.g. just x).");
    }
    const v = [...vars][0];
    const { answer, steps } = solveEquation(left, right, v);
    return { kind: "equation", input, answer, steps };
  }

  // No "=" -> arithmetic expression.
  const ast = parse(tokens);
  const vars = collectVars(ast);
  if (vars.size > 0) {
    throw new MathError(
      "There's a variable here but no '=' sign. Write a full equation (e.g. 2x + 3 = 7) so I can solve for it."
    );
  }
  const { value, steps } = evaluateWithSteps(ast);
  return {
    kind: "arithmetic",
    input,
    answer: formatNum(value),
    steps:
      steps.length > 0
        ? steps
        : [{ explanation: `That's already a single number: ${formatNum(value)}.` }],
  };
}

export type { Token };
