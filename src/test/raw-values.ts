/*
 * The raw-value scanner behind src/shared/styles/raw-values.test.ts (c3-redesign ADR-0004): every
 * color, font property, spacing and radius in a component stylesheet comes from a token.
 */

/** Longhands and shorthands whose lengths are spacing or radii. */
const LENGTH_PROPERTY =
  /^((scroll-)?(margin|padding)|inset)(-(top|right|bottom|left|block|inline)(-(start|end))?)?$|^(row-|column-)?gap$|^(top|right|bottom|left)$|^border(-(top|bottom|start|end)(-(left|right|start|end))?)?-radius$/;

const FONT_PROPERTY = /^(font(-family|-size|-weight)?|line-height|letter-spacing)$/;

/** Values that are never a design value of their own. */
const FREE_VALUE =
  /^(0[a-z]*|auto|none|normal|currentcolor|transparent|inherit|initial|unset|revert|-?\d*\.?\d+%)$/i;

const NAMED_COLORS = new RegExp(
  `(?<![\\w-])(${[
    'aliceblue|antiquewhite|aqua|aquamarine|azure|beige|bisque|black|blanchedalmond|blue|blueviolet',
    'brown|burlywood|cadetblue|chartreuse|chocolate|coral|cornflowerblue|cornsilk|crimson|cyan',
    'darkblue|darkcyan|darkgoldenrod|darkgr[ae]y|darkgreen|darkkhaki|darkmagenta|darkolivegreen',
    'darkorange|darkorchid|darkred|darksalmon|darkseagreen|darkslateblue|darkslategr[ae]y',
    'darkturquoise|darkviolet|deeppink|deepskyblue|dimgr[ae]y|dodgerblue|firebrick|floralwhite',
    'forestgreen|fuchsia|gainsboro|ghostwhite|gold|goldenrod|gr[ae]y|green|greenyellow|honeydew',
    'hotpink|indianred|indigo|ivory|khaki|lavender|lavenderblush|lawngreen|lemonchiffon|lightblue',
    'lightcoral|lightcyan|lightgoldenrodyellow|lightgr[ae]y|lightgreen|lightpink|lightsalmon',
    'lightseagreen|lightskyblue|lightslategr[ae]y|lightsteelblue|lightyellow|lime|limegreen|linen',
    'magenta|maroon|mediumaquamarine|mediumblue|mediumorchid|mediumpurple|mediumseagreen',
    'mediumslateblue|mediumspringgreen|mediumturquoise|mediumvioletred|midnightblue|mintcream',
    'mistyrose|moccasin|navajowhite|navy|oldlace|olive|olivedrab|orange|orangered|orchid',
    'palegoldenrod|palegreen|paleturquoise|palevioletred|papayawhip|peachpuff|peru|pink|plum',
    'powderblue|purple|rebeccapurple|red|rosybrown|royalblue|saddlebrown|salmon|sandybrown|seagreen',
    'seashell|sienna|silver|skyblue|slateblue|slategr[ae]y|snow|springgreen|steelblue|tan|teal',
    'thistle|tomato|turquoise|violet|wheat|white|whitesmoke|yellow|yellowgreen',
  ].join('|')})(?![\\w-])`,
  'i',
);

const COLOR_LITERAL =
  /#[0-9a-f]{3,8}\b|(?<![\w-])(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)\(/i;

/** Functions that only do sums with what stands inside them. */
const MATH = /^(calc|min|max|clamp)?$/i;

/** Inside a sum: a multiplier, an operator, or up to 2px that make up for a border or an outline. */
const FREE_IN_MATH = /^([-+*]|-?\d*\.?\d+|-?[12]px)$/;

/** Such pixels multiplied are a size like any other. */
const MULTIPLIED = /\*\s*-?[12]px\b|(?<![\w.])-?[12]px\s*\*/i;

/** A length in a variable of a component's own, whatever property will read it. */
const LENGTH = /^-?\d*\.?\d+[a-z]+$/i;

interface Part {
  readonly text: string;
  readonly inMath: boolean;
}

/**
 * The words of a value, those inside `calc(…)` and after the comma in `var(--name, …)` or `env(…)`
 * included, at any depth; the tokens themselves are left out. A call of another function is one word.
 */
function parts(value: string, inMath = false): Part[] {
  const found: Part[] = [];
  let word = '';
  const endWord = () => {
    if (word) found.push({ text: word, inMath });
    word = '';
  };
  for (let i = 0; i < value.length; i++) {
    const char = value[i]!;
    if (char === '(') {
      const start = i + 1;
      for (let depth = 1; depth > 0 && ++i < value.length;) {
        if (value[i] === '(') depth++;
        if (value[i] === ')') depth--;
      }
      const inside = value.slice(start, i);
      if (/^(var|env)$/i.test(word)) {
        const comma = inside.indexOf(',');
        if (comma !== -1) found.push(...parts(inside.slice(comma + 1), inMath));
      } else if (MATH.test(word)) {
        if (MULTIPLIED.test(inside)) found.push({ text: inside, inMath: false });
        found.push(...parts(inside, true));
      } else {
        found.push({ text: `${word}(${inside})`, inMath });
      }
      word = '';
    } else if (/[\s/,]/.test(char)) {
      endWord();
    } else {
      word += char;
    }
  }
  endWord();
  return found;
}

const isRawPart = ({ text, inMath }: Part) =>
  !FREE_VALUE.test(text) && !(inMath && FREE_IN_MATH.test(text));

/** Each raw design value of a stylesheet, as `line: property: value`. */
export function rawValues(css: string): string[] {
  // Comments and strings (grid-template-areas) go, line breaks stay, so the line numbers hold.
  const source = css
    .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '))
    .replace(/'[^'\n]*'|"[^"\n]*"/g, (text) => `'${' '.repeat(text.length - 2)}'`);
  const found: string[] = [];
  for (const match of source.matchAll(
    /(?<=[{};]\s*)(--)?([a-z-][\w-]*)\s*:\s*([^;{}]+)(?=[;}])/gi,
  )) {
    const [, custom, name, raw] = match;
    const property = name!.toLowerCase();
    const value = raw!.trim().replace(/\s+/g, ' ');
    const design = value.replace(/\s*!\s*important$/i, '');
    // Only the token's name goes: a color may stand after it, as its fallback.
    const colors = design.replace(/var\(\s*--[\w-]+/g, ' ');
    const isRaw =
      COLOR_LITERAL.test(colors) ||
      (!/^grid-(area|row|column)/.test(property) && NAMED_COLORS.test(colors)) ||
      (custom
        ? parts(design).some((part) => LENGTH.test(part.text) && isRawPart(part))
        : (LENGTH_PROPERTY.test(property) || FONT_PROPERTY.test(property)) &&
          parts(design).some(isRawPart));
    if (isRaw) {
      const line = source.slice(0, match.index).split('\n').length;
      found.push(`${line}: ${custom ?? ''}${property}: ${value}`);
    }
  }
  return found;
}
