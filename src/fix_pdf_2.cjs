const fs = require('fs');
let code = fs.readFileSync('src/components/PdfExportFancy.tsx', 'utf-8');

code = code.replace(
  /opacity=\{i % 10 === 0 \? "0\.15" : "0\.06"\} \/>\n            \)\) : <View \/>\}/,
  'opacity={i % 10 === 0 ? "0.15" : "0.06"} />\n            ))}'
);

if (code.includes('</Page>\n      )}')) {
  code = code.replace(
    /<\/Page>\n      \)\}/,
    '</Page>\n      ) : <View />}'
  );
}

fs.writeFileSync('src/components/PdfExportFancy.tsx', code);
