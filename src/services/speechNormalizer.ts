/**
 * Study Pilot — Phonetic normaliser for text-to-speech.
 *
 * Converts Markdown + KaTeX into speakable English, e.g.
 *   "$5x - 8 = 27$"                 -> "five x minus eight equals twenty-seven"
 *   "$\text{H}_2\text{O}$"          -> "H two O"
 *   "$\sqrt{144} + \sqrt[3]{64}$"   -> "the square root of one hundred and forty-four plus the cube root of sixty-four"
 *   "$a^m \times a^n = a^{m+n}$"    -> "a to the power of m times a to the power of n equals a to the power of m plus n"
 */

const ONES = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen',
  'seventeen', 'eighteen', 'nineteen',
];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

function underThousand(n: number): string {
  const parts: string[] = [];
  const h = Math.floor(n / 100);
  const r = n % 100;
  if (h) parts.push(`${ONES[h]} hundred`);
  if (r) {
    if (h) parts.push('and');
    if (r < 20) parts.push(ONES[r]);
    else parts.push(TENS[Math.floor(r / 10)] + (r % 10 ? `-${ONES[r % 10]}` : ''));
  }
  return parts.join(' ');
}

/** Integer/decimal → English words (British "and"). Falls back to digits beyond 10^12. */
export function numberToWords(raw: string): string {
  if (!/^\d+(\.\d+)?$/.test(raw)) return raw;
  const [intPart, decPart] = raw.split('.');
  const n = Number(intPart);
  if (!Number.isSafeInteger(n) || n >= 1e12) return raw;

  let words: string;
  if (n === 0) words = 'zero';
  else {
    const scales: [number, string][] = [
      [1e9, 'billion'],
      [1e6, 'million'],
      [1e3, 'thousand'],
    ];
    let rest = n;
    const chunks: string[] = [];
    for (const [value, name] of scales) {
      const q = Math.floor(rest / value);
      if (q) {
        chunks.push(`${underThousand(q)} ${name}`);
        rest %= value;
      }
    }
    if (rest) chunks.push((chunks.length && rest < 100 ? 'and ' : '') + underThousand(rest));
    words = chunks.join(' ');
  }

  if (decPart) {
    words += ' point ' + decPart.split('').map((d) => ONES[Number(d)]).join(' ');
  }
  return words;
}

const POWER_WORDS: Record<string, string> = { '2': 'squared', '3': 'cubed' };

/** Extract the contents of a balanced {...} group starting at `open` (index of '{'). */
function readGroup(s: string, open: number): { body: string; end: number } | null {
  if (s[open] !== '{') return null;
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === '{') depth++;
    else if (s[i] === '}') {
      depth--;
      if (depth === 0) return { body: s.slice(open + 1, i), end: i };
    }
  }
  return null;
}

/** Replace \cmd{a}{b} style constructs, innermost-safe via repeated passes. */
function replaceCommand(
  s: string,
  cmd: string,
  arity: number,
  render: (args: string[], opt?: string) => string
): string {
  let guard = 0;
  let idx = s.indexOf(cmd);
  while (idx !== -1 && guard++ < 200) {
    let cursor = idx + cmd.length;
    let opt: string | undefined;
    if (s[cursor] === '[') {
      const close = s.indexOf(']', cursor);
      if (close === -1) break;
      opt = s.slice(cursor + 1, close);
      cursor = close + 1;
    }
    const args: string[] = [];
    let ok = true;
    for (let a = 0; a < arity; a++) {
      while (s[cursor] === ' ') cursor++;
      const g = readGroup(s, cursor);
      if (!g) {
        ok = false;
        break;
      }
      args.push(g.body);
      cursor = g.end + 1;
    }
    if (!ok) {
      idx = s.indexOf(cmd, idx + cmd.length);
      continue;
    }
    s = s.slice(0, idx) + ` ${render(args, opt)} ` + s.slice(cursor);
    idx = s.indexOf(cmd);
  }
  return s;
}

const SYMBOLS: [RegExp, string][] = [
  [/\\times|\\cdot/g, ' times '],
  [/\\div/g, ' divided by '],
  [/\\pm/g, ' plus or minus '],
  [/\\leq?(?![a-z])/g, ' is less than or equal to '],
  [/\\geq?(?![a-z])/g, ' is greater than or equal to '],
  [/\\neq?(?![a-z])/g, ' is not equal to '],
  [/\\approx/g, ' is approximately '],
  [/\\implies|\\Rightarrow/g, ' which means '],
  [/\\rightarrow|\\to(?![a-z])/g, ' gives '],
  [/\\pi/g, ' pi '],
  [/\\degree|\^\\circ|\^\{\\circ\}/g, ' degrees '],
  [/\\%|%/g, ' percent '],
  [/\\(left|right|,|;|quad|qquad|displaystyle)/g, ' '],
];

/** Is this math segment a chemical formula like \text{CO}_2 + \text{H}_2\text{O}? */
function looksChemical(tex: string): boolean {
  return /\\text\{[A-Z][a-z]?[A-Za-z]*\}_\{?\d/.test(tex) || /\\(ce|mathrm)\{/.test(tex);
}

function speakChemical(tex: string): string {
  let s = tex.replace(/\\(text|mathrm|ce)\{([^}]*)\}/g, '$2');
  s = s.replace(/\\rightarrow|\\to(?![a-z])|->/g, ' gives ');
  s = s.replace(/_\{?(\d+)\}?/g, (_m, d) => ` ${numberToWords(d)} `);
  // Split element symbols: "CO" -> "C O", "NaCl" -> "Na Cl"
  s = s.replace(/[A-Z][a-z]?/g, (el) => ` ${el} `);
  s = s.replace(/\+/g, ' plus ');
  // Leading stoichiometric coefficients: "6 C O two" stays "six C O two"
  s = s.replace(/\b\d+\b/g, (d) => numberToWords(d));
  return s.replace(/\s+/g, ' ').trim();
}

/** Convert a single TeX math expression (without $ delimiters) to words. */
export function speakMath(tex: string): string {
  if (looksChemical(tex)) return speakChemical(tex);

  let s = tex;
  s = s.replace(/\\(text|mathrm|textbf|mathbf|operatorname)\{([^}]*)\}/g, ' $2 ');
  s = replaceCommand(s, '\\frac', 2, ([a, b]) => `${a} over ${b}`);
  s = replaceCommand(s, '\\dfrac', 2, ([a, b]) => `${a} over ${b}`);
  s = replaceCommand(s, '\\sqrt', 1, ([a], opt) => {
    if (opt === '3') return `the cube root of ${a}`;
    if (opt) return `the ${opt}th root of ${a}`;
    return `the square root of ${a}`;
  });

  // Powers: ^2 squared, ^3 cubed, ^{...} to the power of ...
  s = s.replace(/\^\{([^}]*)\}/g, (_m, p) => (POWER_WORDS[p.trim()] ? ` ${POWER_WORDS[p.trim()]} ` : ` to the power of ${p} `));
  s = s.replace(/\^(\w)/g, (_m, p) => (POWER_WORDS[p] ? ` ${POWER_WORDS[p]} ` : ` to the power of ${p} `));
  s = s.replace(/_\{([^}]*)\}|_(\w)/g, (_m, a, b) => ` sub ${a ?? b} `);

  for (const [re, word] of SYMBOLS) s = s.replace(re, word);

  // Unary minus (start, or after an operator/opening bracket) -> "negative"
  s = s.replace(/(^|[=(+\-*/<>]|\b(?:times|over|by|equals|plus|minus)\b)\s*-\s*(?=[\w(])/g, '$1 negative ');
  s = s.replace(/\(/g, ' open bracket ').replace(/\)/g, ' close bracket ');
  s = s.replace(/\+/g, ' plus ').replace(/-/g, ' minus ').replace(/=/g, ' equals ');
  s = s.replace(/</g, ' is less than ').replace(/>/g, ' is greater than ');
  s = s.replace(/\*/g, ' times ').replace(/\//g, ' over ');

  // Implicit multiplication: "5x" -> "5 x"
  s = s.replace(/(\d)([a-zA-Z])/g, '$1 $2');

  s = s.replace(/\d+(\.\d+)?/g, (n) => numberToWords(n));
  s = s.replace(/[{}\\]/g, ' ');
  return s.replace(/\s+/g, ' ').trim();
}

/** Full Markdown + KaTeX → speakable plain text. */
export function normaliseForSpeech(markdown: string): string {
  let text = markdown;
  // Display math first, then inline math.
  text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_m, tex) => `, ${speakMath(tex)}, `);
  text = text.replace(/\$([^$\n]+?)\$/g, (_m, tex) => ` ${speakMath(tex)} `);

  text = text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[-*•]\s+/gm, '. ')
    .replace(/^\s*\d+\.\s+/gm, '. ')
    .replace(/[*_~>#]/g, '')
    .replace(/&rarr;|→/g, ' to ')
    .replace(/\p{Extended_Pictographic}/gu, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/(\.\s*){2,}/g, '. ')
    .replace(/\s+([.,:;?!])/g, '$1')
    .replace(/([:;,])\.(\s|$)/g, '$1$2')
    .replace(/\s+/g, ' ')
    .trim();

  return text.replace(/^\.\s*/, '');
}
