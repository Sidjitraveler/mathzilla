import { Token } from "./tokenizer";
import { Node, MathError } from "./types";

// Recursive-descent parser. Precedence (low -> high):
//   + -   (addExpr)
//   * /   (mulExpr)
//   -x    (unary)
//   ^     (power, right-associative)
//   atoms (numbers, variables, parentheses)
export function parse(tokens: Token[]): Node {
  let pos = 0;

  const peek = (): Token | undefined => tokens[pos];
  const next = (): Token => tokens[pos++];

  const expect = (cond: boolean, msg: string) => {
    if (!cond) throw new MathError(msg);
  };

  function parseAddExpr(): Node {
    let left = parseMulExpr();
    while (peek()?.type === "op" && (peek() as any).value === "+") {
      next();
      left = { type: "binary", op: "+", left, right: parseMulExpr() };
    }
    // handle subtraction in the same precedence band
    while (
      peek()?.type === "op" &&
      ((peek() as any).value === "+" || (peek() as any).value === "-")
    ) {
      const op = (next() as any).value as "+" | "-";
      left = { type: "binary", op, left, right: parseMulExpr() };
    }
    return left;
  }

  function parseMulExpr(): Node {
    let left = parseUnary();
    while (
      peek()?.type === "op" &&
      ((peek() as any).value === "*" || (peek() as any).value === "/")
    ) {
      const op = (next() as any).value as "*" | "/";
      left = { type: "binary", op, left, right: parseUnary() };
    }
    return left;
  }

  function parseUnary(): Node {
    if (peek()?.type === "op" && (peek() as any).value === "-") {
      next();
      return { type: "unary", op: "-", operand: parseUnary() };
    }
    if (peek()?.type === "op" && (peek() as any).value === "+") {
      next(); // unary plus is a no-op
      return parseUnary();
    }
    return parsePower();
  }

  function parsePower(): Node {
    const base = parseAtom();
    if (peek()?.type === "op" && (peek() as any).value === "^") {
      next();
      // right-associative: 2^3^2 = 2^(3^2)
      const exponent = parseUnary();
      return { type: "binary", op: "^", left: base, right: exponent };
    }
    return base;
  }

  function parseAtom(): Node {
    const t = peek();
    expect(t !== undefined, "Unexpected end of expression.");
    if (t!.type === "num") {
      next();
      return { type: "num", value: t!.value };
    }
    if (t!.type === "var") {
      next();
      return { type: "var", name: t!.name };
    }
    if (t!.type === "lparen") {
      next();
      const inner = parseAddExpr();
      expect(peek()?.type === "rparen", "Missing closing parenthesis ')'.");
      next();
      return inner;
    }
    throw new MathError(`Unexpected symbol while reading the expression.`);
  }

  const result = parseAddExpr();
  expect(pos === tokens.length, "Unexpected leftover symbols in the expression.");
  return result;
}

// Collect the set of variable names appearing in an AST.
export function collectVars(node: Node, out = new Set<string>()): Set<string> {
  switch (node.type) {
    case "num":
      break;
    case "var":
      out.add(node.name);
      break;
    case "unary":
      collectVars(node.operand, out);
      break;
    case "binary":
      collectVars(node.left, out);
      collectVars(node.right, out);
      break;
  }
  return out;
}

// Pretty-print an AST back to a readable string.
export function format(node: Node): string {
  switch (node.type) {
    case "num":
      return formatNum(node.value);
    case "var":
      return node.name;
    case "unary":
      return `-${format(node.operand)}`;
    case "binary": {
      const l = format(node.left);
      const r = format(node.right);
      return `${l} ${node.op} ${r}`;
    }
  }
}

export function formatNum(n: number): string {
  // Avoid floating-point noise like 0.30000000000000004.
  const rounded = Math.round(n * 1e10) / 1e10;
  return String(rounded);
}
