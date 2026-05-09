const fs = require('fs');
let code = fs.readFileSync('src/PdfMode.tsx', 'utf-8');
code = code.replace(/const t = activeColorThemes\[theme\];/g, "const t = (typeof theme === 'string' && theme.startsWith('{')) ? JSON.parse(theme as string) : activeColorThemes[theme as keyof typeof activeColorThemes];");
fs.writeFileSync('src/PdfMode.tsx', code);
