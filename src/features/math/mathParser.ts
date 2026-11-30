export interface EvalResult {
  ok: boolean;
  value: number;
  error?: string;
}

type Token =
  | { type: 'num'; value: number }
  | { type: 'op'; op: '+' | '-' | '*' | '/' }
  | { type: 'paren'; value: '(' | ')' };

function tokenize(expr: string): Token[] | null {
  const cleaned = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/\s+/g, '');
  if (!cleaned) return null;
  const tokens: Token[] = [];
  let i = 0;

  while (i < cleaned.length) {
    const ch = cleaned[i];
    if ((ch >= '0' && ch <= '9') || ch === '.') {
      let numStr = '';
      let dots = 0;
      while (i < cleaned.length && ((cleaned[i] >= '0' && cleaned[i] <= '9') || cleaned[i] === '.')) {
        if (cleaned[i] === '.') dots++;
        if (dots > 1) return null;
        numStr += cleaned[i];
        i++;
      }
      const val = Number(numStr);
      if (!Number.isFinite(val)) return null;
      tokens.push({ type: 'num', value: val });
      continue;
    }
    if (ch === '+' || ch === '-' || ch === '*' || ch === '/') {
      tokens.push({ type: 'op', op: ch });
      i++;
      continue;
    }
    if (ch === '(' || ch === ')') {
      tokens.push({ type: 'paren', value: ch });
      i++;
      continue;
    }
    return null;
  }
  return tokens;
}

/**
 * Safe recursive-descent arithmetic parser (NO eval / NO Function).
 * Grammar:
 *   Expr   -> Term (('+' | '-') Term)*
 *   Term   -> Factor (('*' | '/') Factor)*
 *   Factor -> ('-')? Primary
 *   Primary -> Number | '(' Expr ')'
 */
export function evaluateMathExpression(expr: string): EvalResult {
  const tokens = tokenize(expr);
  if (!tokens || tokens.length === 0) {
    return { ok: false, value: NaN, error: "Ifoda noto'g'ri" };
  }

  let pos = 0;
  let divZero = false;

  const parseExpr = (): number => {
    let left = parseTerm();
    while (pos < tokens.length) {
      const tok = tokens[pos];
      if (tok.type === 'op' && (tok.op === '+' || tok.op === '-')) {
        pos++;
        const right = parseTerm();
        left = tok.op === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  };

  const parseTerm = (): number => {
    let left = parseFactor();
    while (pos < tokens.length) {
      const tok = tokens[pos];
      if (tok.type === 'op' && (tok.op === '*' || tok.op === '/')) {
        pos++;
        const right = parseFactor();
        if (tok.op === '/') {
          if (Math.abs(right) < 1e-12) {
            divZero = true;
            return NaN;
          }
          left = left / right;
        } else {
          left = left * right;
        }
      } else {
        break;
      }
    }
    return left;
  };

  const parseFactor = (): number => {
    const tok = tokens[pos];
    if (tok && tok.type === 'op' && tok.op === '-') {
      pos++;
      return -parseFactor();
    }
    return parsePrimary();
  };

  const parsePrimary = (): number => {
    const tok = tokens[pos];
    if (!tok) return NaN;
    if (tok.type === 'num') {
      pos++;
      return tok.value;
    }
    if (tok.type === 'paren' && tok.value === '(') {
      pos++;
      const val = parseExpr();
      const closeTok = tokens[pos];
      if (!closeTok || closeTok.type !== 'paren' || closeTok.value !== ')') {
        return NaN;
      }
      pos++;
      return val;
    }
    return NaN;
  };

  const result = parseExpr();
  if (divZero) {
    return { ok: false, value: NaN, error: "Nolga bo'lib bo'lmaydi" };
  }
  if (pos !== tokens.length || !Number.isFinite(result)) {
    return { ok: false, value: NaN, error: "Ifoda to'liq emas" };
  }
  return { ok: true, value: Math.round(result * 10000) / 10000 };
}
