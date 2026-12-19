const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DESIGN_PATH = path.join(ROOT, 'design.json');
const OUTPUT_PATH = path.join(ROOT, 'client', 'src', 'styles', 'tokens.css');

// Convert camelCase or snake_case keys to kebab-case for CSS variable names.
function toKebabCase(str) {
  return String(str)
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[_\s]+/g, '-')
    .toLowerCase();
}

// Flatten nested token objects into [cssVarName, value] pairs.
function flattenTokens(obj, prefix = '', result = []) {
  for (const [key, value] of Object.entries(obj)) {
    const varName = prefix ? `${prefix}-${toKebabCase(key)}` : toKebabCase(key);

    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      flattenTokens(value, varName, result);
    } else if (typeof value === 'string' || typeof value === 'number') {
      if (key === 'googleFontsUrl' || key === 'reducedMotion') continue;
      // Skip prose descriptions that contain semicolons, which break CSS parsing.
      if (typeof value === 'string' && value.includes(';')) continue;
      result.push([`--${varName}`, value]);
    }
  }
  return result;
}

function main() {
  const raw = fs.readFileSync(DESIGN_PATH, 'utf8');
  const design = JSON.parse(raw);

  if (!design.tokens || typeof design.tokens !== 'object') {
    throw new Error('design.json is missing a top-level "tokens" object.');
  }

  const entries = flattenTokens(design.tokens);
  const lines = [
    '/* Auto-generated from design.json by scripts/generate-tokens.js. Do not edit manually. */',
    ':root {',
    ...entries.map(([name, value]) => `  ${name}: ${value};`),
    '}',
    '',
  ];

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, lines.join('\n'), 'utf8');
  process.stdout.write(`Generated ${entries.length} CSS variables -> ${path.relative(ROOT, OUTPUT_PATH)}\n`);
}

main();
