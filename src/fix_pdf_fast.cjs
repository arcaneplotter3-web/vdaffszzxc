const fs = require('fs');
let code = fs.readFileSync('src/components/PdfExportFancy.tsx', 'utf-8');

// 1: block.columns && block.columns.length > 0 ? (...) : null
// This is already using ternary resolving to null. It should be fine if React PDF handles null. Wait! React PDF crashes on null?
// Actually, earlier I said maybe React PDF crashes on null.
// Let's replace `null` with `<View />` just in case, or `<Text></Text>`

code = code.replace(
  /\{includeCover && \(([^]*?)\)\}/g,
  "{includeCover ? ($1) : <View />}"
);

code = code.replace(
  /\{\(documents\[0\] as any\)\?\.metadata\?\.description && \(([^]*?)\)\}/g,
  "{(documents[0] as any)?.metadata?.description ? ($1) : <View />}"
);

code = code.replace(
  /\{includeToc && documents\.length > 1 && <FancyTableOfContents ([^>]+)> \}/g,
  "{includeToc && documents.length > 1 ? <FancyTableOfContents $1> : <View />}"
);

code = code.replace(
  /\{block\.imageCaption && \(([^]*?)\)\}/g,
  "{block.imageCaption ? ($1) : <View />}"
);

// fix Optional Chaining Map
code = code.replace(
  /\{block\.rows\?\.map/g,
  "{(block.rows || []).map"
);

code = code.replace(
  /\{block\.items\?\.map/g,
  "{(block.items || []).map"
);

// fix includeToc 
code = code.replace(
  /\{includeToc && documents\.length > 1 && <FancyTableOfContents(.+?)\/>\}/g,
  "{includeToc && documents.length > 1 ? <FancyTableOfContents$1/> : <View />}"
);

fs.writeFileSync('src/components/PdfExportFancy.tsx', code);
