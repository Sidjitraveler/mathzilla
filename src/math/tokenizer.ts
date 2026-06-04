import { MathError } from "./types";

export type Token =
  | { type: "num"; value: number }
  | { type: "var"; name: string }
  | { type: "op"; value: "+" | "-" | "*" | "/" | "^" }
  | { type: "lparen" }
  | { type: "rparen" }
  | { type: "equals" };

// Turn a raw string like "2x + 3 = 7" into a list of tokens.
// Handles implicit multiplication (2x -> 2 * x, 3(x+1) -> 3 * (x+1)).
export function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  // Accept the friendly symbols kids actually type/see: × ÷ and the Unicode minus −.
  const s = input
    .trim()
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/[−–—]/g, "-");

  const pushImplicitMul = () => {
    // Insert a "*" when juxtaposition implies multiplication, e.g. 2x or )(.
    const prev = tokens[tokens.length - 1];
    if (
      prev &&
      (prev.type === "num" || prev.type === "var" || prev.type === "rparen")
    ) {
      tokens.push({ type: "op", value: "*" });
    }
  };

  while (i < s.length) {
    const c = s[i];

    if (c === " ") {
      i++;
      continue;
    }

    // Numbers (including decimals).
    if (/[0-9.]/.test(c)) {
      let num = "";
      while (i < s.length && /[0-9.]/.test(s[i])) {
        num += s[i];
        i++;
      }
      if ((num.match(/\./g) || []).length > 1) {
        throw new MathError(`Malformed number "${num}".`);
      }
      pushImplicitMul();
      tokens.push({ type: "num", value: parseFloat(num) });
      continue;
    }

    // Variable names (single letters; we support one variable at a time).
    if (/[a-zA-Z]/.test(c)) {
      pushImplicitMul();
      tokens.push({ type: "var", name: c.toLowerCase() });
      i++;
      continue;
    }

    switch (c) {
      case "+":
      case "-":
      case "*":
      case "/":
      case "^":
        tokens.push({ type: "op", value: c });
        break;
      case "(":
        pushImplicitMul();
        tokens.push({ type: "lparen" });
        break;
      case ")":
        tokens.push({ type: "rparen" });
        break;
      case "=":
        tokens.push({ type: "equals" });
        break;
      default:
        throw new MathError(`I don't understand the character "${c}".`);
    }
    i++;
  }

  if (tokens.length === 0) {
    throw new MathError("Please enter a math problem.");
  }
  return tokens;
}
