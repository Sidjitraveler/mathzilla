import { formatNum as f } from "./parser";

// Returns a concrete mental-math shortcut for a single operation, or null if
// there isn't a trick that genuinely helps for these particular numbers.
// Every tip uses the actual operands so it teaches a method you can copy.
export function mentalTip(op: string, a: number, b: number, result: number): string | null {
  switch (op) {
    case "*":
      return mulTip(a, b, result);
    case "+":
      return addTip(a, b, result);
    case "-":
      return subTip(a, b, result);
    case "/":
      return divTip(a, b, result);
    case "^":
      return powTip(a, b, result);
    default:
      return null;
  }
}

const isInt = (n: number) => Number.isInteger(n);
const isPow10 = (n: number) => [10, 100, 1000, 10000].includes(Math.abs(n));

function mulTip(a: number, b: number, result: number): string | null {
  if (!isInt(a) || !isInt(b)) return null;

  // Multiply by a power of 10 → shift digits.
  if (isPow10(a) || isPow10(b)) {
    const p = isPow10(a) ? a : b;
    const other = isPow10(a) ? b : a;
    const zeros = Math.round(Math.log10(Math.abs(p)));
    return `×${f(p)} just adds ${zeros} zero${zeros > 1 ? "s" : ""} to ${f(other)} → ${f(result)}.`;
  }

  // Squaring a number ending in 5.
  if (a === b && Math.abs(a) % 10 === 5) {
    const n = (Math.abs(a) - 5) / 10;
    return `Number ending in 5 squared: take the front part (${n}), times the next number up (${n}×${n + 1}=${n * (n + 1)}), then write 25 after it → ${f(result)}.`;
  }

  // ×5 = ×10 then halve.
  if (a === 5 || b === 5) {
    const o = a === 5 ? b : a;
    return `×5 shortcut: ×10 then halve. ${f(o)}×10=${f(o * 10)}, half is ${f(result)}.`;
  }
  // ×9 = ×10 minus itself.
  if (a === 9 || b === 9) {
    const o = a === 9 ? b : a;
    return `×9 shortcut: ×10 then subtract the number. ${f(o)}×10=${f(o * 10)}, −${f(o)} = ${f(result)}.`;
  }
  // ×11 digit-split trick (two-digit, no carry).
  if (a === 11 || b === 11) {
    const o = a === 11 ? b : a;
    if (isInt(o) && o >= 10 && o <= 99) {
      const t = Math.floor(o / 10);
      const u = o % 10;
      if (t + u < 10) {
        return `×11 shortcut: split ${f(o)} into ${t} and ${u}, drop their sum (${t + u}) in the middle → ${f(result)}.`;
      }
    }
  }
  // ×25 = ×100 then ÷4.
  if (a === 25 || b === 25) {
    const o = a === 25 ? b : a;
    return `×25 shortcut: ×100 then ÷4. ${f(o)}×100=${f(o * 100)}, ÷4 = ${f(result)}.`;
  }
  // ×4 = double twice, ×8 = double thrice.
  if (a === 4 || b === 4) {
    const o = a === 4 ? b : a;
    return `×4 shortcut: double twice. ${f(o)} → ${f(o * 2)} → ${f(result)}.`;
  }
  if (a === 8 || b === 8) {
    const o = a === 8 ? b : a;
    return `×8 shortcut: double three times. ${f(o)} → ${f(o * 2)} → ${f(o * 4)} → ${f(result)}.`;
  }
  if (a === 2 || b === 2) {
    const o = a === 2 ? b : a;
    return `×2 is just doubling: ${f(o)} + ${f(o)} = ${f(result)}.`;
  }

  // Generic: break the bigger number into tens + ones and distribute.
  const big = Math.abs(a) >= Math.abs(b) ? a : b;
  const small = big === a ? b : a;
  if (isInt(big) && isInt(small) && Math.abs(big) > 10 && Math.abs(big) < 100 && Math.abs(small) > 1) {
    const tens = Math.trunc(big / 10) * 10;
    const ones = big - tens;
    if (ones !== 0) {
      return `Break it up: ${f(big)} = ${f(tens)} + ${f(ones)}, so ${f(small)}×${f(big)} = ${f(small * tens)} + ${f(small * ones)} = ${f(result)}.`;
    }
  }
  return null;
}

function addTip(a: number, b: number, result: number): string | null {
  if (!isInt(a) || !isInt(b)) return null;

  // Make-ten bridging for small single-digit sums.
  if (a > 0 && b > 0 && a < 10 && b < 10 && result > 10) {
    const big = Math.max(a, b);
    const small = Math.min(a, b);
    const need = 10 - big;
    return `Bridge through 10: ${f(big)} needs ${f(need)} to make 10, take it from ${f(small)} → 10 + ${f(small - need)} = ${f(result)}.`;
  }

  // Round-and-compensate on whichever addend is near a round ten.
  const comp = (x: number, other: number): string | null => {
    const ones = ((x % 10) + 10) % 10;
    if (ones === 0) return null;
    if (ones >= 6) {
      const r = x + (10 - ones);
      return `Round ${f(x)} up to ${f(r)}: ${f(other)}+${f(r)}=${f(other + r)}, then take off ${10 - ones} → ${f(result)}.`;
    }
    if (ones <= 4 && Math.abs(x) > 10) {
      const r = x - ones;
      return `Round ${f(x)} down to ${f(r)}: ${f(other)}+${f(r)}=${f(other + r)}, then add ${ones} → ${f(result)}.`;
    }
    return null;
  };
  return comp(b, a) || comp(a, b);
}

function subTip(a: number, b: number, result: number): string | null {
  if (!isInt(a) || !isInt(b)) return null;
  const ones = ((b % 10) + 10) % 10;
  if (ones >= 6) {
    const r = b + (10 - ones);
    return `Round ${f(b)} up to ${f(r)}: ${f(a)}−${f(r)}=${f(a - r)}, then add back ${10 - ones} → ${f(result)}.`;
  }
  if (ones >= 1 && ones <= 4 && Math.abs(b) > 10) {
    const r = b - ones;
    return `Round ${f(b)} down to ${f(r)}: ${f(a)}−${f(r)}=${f(a - r)}, then take off ${ones} → ${f(result)}.`;
  }
  if (b > 0 && a > b && a - b <= 20) {
    return `Count up from ${f(b)} to ${f(a)} — the gap is ${f(result)}.`;
  }
  return null;
}

function divTip(a: number, b: number, result: number): string | null {
  if (!isInt(a) || !isInt(b)) return null;
  if (isPow10(b)) {
    const zeros = Math.round(Math.log10(Math.abs(b)));
    return `÷${f(b)} drops ${zeros} place${zeros > 1 ? "s" : ""} off ${f(a)} → ${f(result)}.`;
  }
  if (b === 5) return `÷5 shortcut: ×2 then ÷10. ${f(a)}×2=${f(a * 2)}, ÷10 = ${f(result)}.`;
  if (b === 25) return `÷25 shortcut: ÷100 then ×4. ${f(a)}÷100=${f(a / 100)}, ×4 = ${f(result)}.`;
  if (b === 4) return `÷4 shortcut: halve twice. ${f(a)} → ${f(a / 2)} → ${f(result)}.`;
  if (b === 2) return `÷2 is just halving: half of ${f(a)} is ${f(result)}.`;
  return null;
}

function powTip(a: number, b: number, result: number): string | null {
  if (b === 2 && isInt(a) && Math.abs(a) % 10 === 5) {
    const n = (Math.abs(a) - 5) / 10;
    return `Ends in 5, squared: ${n}×${n + 1}=${n * (n + 1)}, then append 25 → ${f(result)}.`;
  }
  if (b === 2 && isInt(a)) return `Squaring means ${f(a)}×${f(a)} → ${f(result)}.`;
  return null;
}
