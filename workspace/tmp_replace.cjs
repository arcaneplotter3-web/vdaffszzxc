const fs = require('fs');
const file = 'src/components/themes/PdfExportGameAdventureTime.tsx';
const content = fs.readFileSync(file, 'utf8');
fs.writeFileSync(file, content.replace(/Balsamiq Sans/g, 'Nunito'));
