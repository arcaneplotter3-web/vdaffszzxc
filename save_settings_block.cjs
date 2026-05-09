const fs = require('fs');
const content = fs.readFileSync('src/PdfMode.tsx', 'utf8');
const searchStart = '<AnimatePresence>';
const searchEnd = '</AnimatePresence>';

const beforeMenuStr = 'className="w-5 h-5" />\\n            </button>';

const p1 = content.indexOf(beforeMenuStr);
if (p1 !== -1) {
  const p2 = content.indexOf('<AnimatePresence>', p1);
  const p3 = content.indexOf('</AnimatePresence>', p2);
  
  const targetContent = content.substring(p2, p3 + '</AnimatePresence>'.length);
  fs.writeFileSync('tmp_settings_block.txt', targetContent);
}
