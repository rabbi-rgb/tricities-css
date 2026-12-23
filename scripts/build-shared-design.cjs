// Generate the shared design stylesheet without changing CSS cascade order.
const fs = require('node:fs');
const crypto = require('node:crypto');
const manifest = JSON.parse(fs.readFileSync('site-polish-bundle.json', 'utf8'));
const polish = fs.readFileSync(manifest.output, 'utf8');
const theme = fs.readFileSync('site-theme.css', 'utf8');
const fontImport = /@import\s+url\(['"]https:\/\/fonts\.googleapis\.com\/css2\?[^'"]+['"]\);/g;
const themeWithoutFonts = theme.replace(fontImport, '');
if (/@import\b/i.test(themeWithoutFonts)) throw new Error('Unexpected CSS import; review order before bundling.');
const raw = '/* Shared design bundle; original polish CSS followed by original theme CSS. Fonts loaded once in the header. */\n'
  + polish + '\n\n/* Original site-theme.css (only its already-loaded font import removed) */\n' + themeWithoutFonts;
const {optimizeSharedDesign} = require('./optimize-shared-design.cjs');
const {css:content,stats} = optimizeSharedDesign(raw);
const header = fs.readFileSync('deployment/chabadone-header.html', 'utf8');
const current = header.match(/\/(site-shared-design-[a-z0-9.]+\.css)/i)?.[1];
if (process.argv.includes('--check')) {
  if (!current || !fs.existsSync(current) || fs.readFileSync(current, 'utf8') !== content)
    throw new Error('Shared design is stale. Generate a new bundle, deploy it, then update the canonical header pin.');
  console.log('Shared design matches source:', current);
} else {
  const hash = crypto.createHash('sha256').update(content).digest('hex').slice(0,16);
  const output = 'site-shared-design-' + hash + '.css';
  if (fs.existsSync(output) && fs.readFileSync(output,'utf8') !== content)
    throw new Error('Refusing to overwrite immutable shared design bundle.');
  fs.writeFileSync(output, content);
  console.log(output, stats);
}
