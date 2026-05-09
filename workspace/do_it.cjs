const fs = require('fs');
let content = fs.readFileSync('src/components/themes/PdfExportTADC.tsx', 'utf8');

const mapStartString = '{doc.blocks.map((block, bIdx) => {';
const mapEndString = '          })}';
const startIndex = content.indexOf(mapStartString, content.indexOf('export const ReactPdfOutputTADC'));
const endIndex = content.indexOf(mapEndString, startIndex) + mapEndString.length;

if(startIndex > 0 && endIndex > startIndex) {
  const replacement = '{doc.blocks.map((block, bIdx) => <TadcBlockRenderer key={bIdx} block={block} />)}';
  const newContent = content.substring(0, startIndex) + replacement + content.substring(endIndex);
  fs.writeFileSync('src/components/themes/PdfExportTADC.tsx', newContent);
  console.log('SUCCESS');
} else {
  console.log('FAILED to find indices');
}
