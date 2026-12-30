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
  /^(0[a-z]*|auto|none|normal|currentcolor|transparent|inherit|initial|unset|revert|-?\d*\.?\d+%|\/|,)$/i;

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

/** Drops every function call that reads a token — `var(…)`, `calc(… var(…) …)` — keeps the rest. */
function withoutTokenCalls(value: string): string {
  let rest = '';
  for (let i = 0; i < value.length;) {
    const call = /^[a-z-]+\(/i.exec(value.slice(i));
    if (!call) {
      rest += value[i++];
      continue;
    }
    let end = i + call[0].length;
    for (let depth = 1; depth > 0 && end < value.length; end++) {
      if (value[end] === '(') depth++;
      if (value[end] === ')') depth--;
    }
    const text = value.slice(i, end);
    rest += text.includes('var(') ? ' ' : text;
    i = end;
  }
  return rest;
}

/** What stands after the comma in each `var(--name, …)`: a raw value there is as raw as any other. */
function fallbacks(value: string): string[] {
  return [...value.matchAll(/var\(\s*--[\w-]+\s*,((?:[^()]|\([^()]*\))*)\)/g)].map(
    (match) => match[1]!,
  );
}

const hasRawPart = (value: string) =>
  withoutTokenCalls(value)
    .split(/\s+|(?=[/,])|(?<=[/,])/)
    .filter(Boolean)
    .some((part) => !FREE_VALUE.test(part));

/** Each raw design value of a stylesheet, as `line: property: value`. */
export function rawValues(css: string): string[] {
  // Comments and strings (grid-template-areas) go, line breaks stay, so the line numbers hold.
  const source = css
    .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '))
    .replace(/'[^'\n]*'|"[^"\n]*"/g, (text) => `'${' '.repeat(text.length - 2)}'`);
  const found: string[] = [];
  for (const match of source.matchAll(
    /(?<=[{;]\s*)(--)?([a-z-][\w-]*)\s*:\s*([^;{}]+)(?=[;}])/gi,
  )) {
    const [, custom, name, raw] = match;
    const property = name!.toLowerCase();
    const value = raw!.trim().replace(/\s+/g, ' ');
    // Only the token's name goes: a color may stand after it, as its fallback.
    const colors = value.replace(/var\(\s*--[\w-]+/g, ' ');
    const isRaw =
      COLOR_LITERAL.test(colors) ||
      (!/^grid-(area|row|column)/.test(property) && NAMED_COLORS.test(colors)) ||
      (!custom &&
        (LENGTH_PROPERTY.test(property) || FONT_PROPERTY.test(property)) &&
        [value, ...fallbacks(value)].some(hasRawPart));
    if (isRaw) {
      const line = source.slice(0, match.index).split('\n').length;
      found.push(`${line}: ${custom ?? ''}${property}: ${value}`);
    }
  }
  return found;
}
