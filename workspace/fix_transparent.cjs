const fs = require('fs');
let code = fs.readFileSync('src/components/PdfExportFancy.tsx', 'utf-8');
code = code.replace(/fill="transparent"/g, 'fill="none"');
fs.writeFileSync('src/components/PdfExportFancy.tsx', code);
console.log('Fixed fill="transparent"');
