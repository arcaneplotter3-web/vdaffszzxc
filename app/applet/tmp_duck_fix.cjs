const fs = require('fs');

let code = fs.readFileSync('src/components/themes/PdfExportDuck.tsx', 'utf-8');

const regex = /case \('disease_subtype' as any\): \{[\s\S]*?case 'table':/g;
const match = code.match(regex);
if (match) {
  console.log("MATCH FOUND for disease_subtype");
} else {
  console.log("NO MATCH");
}
