const fs = require('fs');
const path = require('path');

function walk(dir, ext, files=[]) {
  const items = fs.readdirSync(dir);
  for (const it of items) {
    const full = path.join(dir, it);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full, ext, files);
    else if (full.endsWith(ext)) files.push(full);
  }
  return files;
}

function extractBlocks(css) {
  // crude split by `}` to get rule blocks
  return css.split('}').map(s => s + '}').filter(s => s.includes('{'));
}

function getDecl(block, prop) {
  const m = block.match(new RegExp(prop + '\\s*:\\s*([^;\\n]+)', 'i'));
  return m ? m[1].trim().replace(/;$/, '') : null;
}

const root = path.resolve(__dirname, '..');
const cssFiles = walk(root, '.css');
let issues = [];
for (const file of cssFiles) {
  const css = fs.readFileSync(file, 'utf8');
  const blocks = extractBlocks(css);
  blocks.forEach((b, i) => {
    const color = getDecl(b, 'color');
    const bg = getDecl(b, 'background-color') || getDecl(b, 'background');
    if (color && bg) {
      // compare normalized values
      const nColor = color.replace(/\s+/g, '');
      const nBg = bg.replace(/\s+/g, '');
      if (nColor === nBg || /var\(--background\)/i.test(color) || /var\(--foreground\)/i.test(bg) || /transparent|#0000|rgba\(0,0,0,0\)/i.test(nColor)) {
        issues.push({file, block: b.trim().slice(0, 240), color, bg});
      }
    }
  });
}

if (issues.length === 0) {
  console.log('No obvious color/background conflicts found (static scan).');
  process.exit(0);
}

console.log('Found potential color/background issues:');
issues.forEach(it => {
  console.log('\n---\nFile:', it.file);
  console.log(it.block);
  console.log('color:', it.color, '\nbackground:', it.bg);
});
process.exit(0);
