const fs = require('fs');
let content = fs.readFileSync('/app/applet/src/PdfMode.tsx', 'utf8');

// doc.title
content = content.replace(
  /<h2 className=\{`text-6xl sm:text-8xl font-black \$\{pdfTheme === 'brutalist' \? 'text-black' : pdfTheme === 'arcane' \? 'text-white font-serif drop-shadow-\[0_0_15px_rgba\(255,255,255,0\.3\)\]' : 'text-slate-900 dark:text-white'\} tracking-tighter leading-\[0\.85\] break-words uppercase italic`\}>\{doc\.title\}<\/h2>/g,
  `<h2 className={\`text-6xl sm:text-8xl font-black \${pdfTheme === 'brutalist' ? 'text-black' : pdfTheme === 'arcane' ? 'text-white font-serif drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]' : 'text-slate-900 dark:text-white'} tracking-tighter leading-[0.85] break-words uppercase italic\`} dir="auto">{doc.title}</h2>`
);

// MarkdownRenderer wrapper
content = content.replace(
  /<div className="markdown-content">/g,
  `<div className="markdown-content" dir="auto">`
);

// ReactMarkdown components
content = content.replace(
  /return <div className="leading-relaxed break-words mb-4 last:mb-0">\{processedChildren\}<\/div>;/g,
  `return <div className="leading-relaxed break-words mb-4 last:mb-0" dir="auto">{processedChildren}</div>;`
);
content = content.replace(
  /return <li className="leading-relaxed break-words">\{processedChildren\}<\/li>;/g,
  `return <li className="leading-relaxed break-words" dir="auto">{processedChildren}</li>;`
);
content = content.replace(
  /strong: \(\{ children \}\) => <strong className="font-black text-slate-900 dark:text-white">\{children\}<\/strong>,/g,
  `strong: ({ children }) => <strong className="font-black text-slate-900 dark:text-white" dir="auto">{children}</strong>,`
);
content = content.replace(
  /em: \(\{ children \}\) => <em className="italic font-bold">\{children\}<\/em>,/g,
  `em: ({ children }) => <em className="italic font-bold" dir="auto">{children}</em>,`
);

// Brutalist heading
content = content.replace(
  /<h3 className="text-5xl sm:text-8xl font-black text-black tracking-tighter uppercase italic leading-none break-words">\s*\{block\.content\}\s*<\/h3>/g,
  `<h3 className="text-5xl sm:text-8xl font-black text-black tracking-tighter uppercase italic leading-none break-words" dir="auto">\n                {block.content}\n              </h3>`
);

// Brutalist vocabulary term
content = content.replace(
  /<div className=\{`relative z-10 text-7xl sm:text-9xl font-black text-black uppercase italic tracking-tighter leading-\[0\.7\] mb-12 border-b-\[12px\] border-black pb-10 \$\{t\.text\} selection:bg-black selection:text-white`\}>\s*\{block\.term\}\s*<\/div>/g,
  `<div className={\`relative z-10 text-7xl sm:text-9xl font-black text-black uppercase italic tracking-tighter leading-[0.7] mb-12 border-b-[12px] border-black pb-10 \${t.text} selection:bg-black selection:text-white\`} dir="auto">\n              {block.term}\n            </div>`
);

// Arcane heading
content = content.replace(
  /<h3 className=\{`text-6xl sm:text-8xl font-black tracking-\[0\.2em\] uppercase \$\{t\.text\} drop-shadow-\[0_0_30px_rgba\(255,255,255,0\.6\)\]`\}>\s*\{block\.content\}\s*<\/h3>/g,
  `<h3 className={\`text-6xl sm:text-8xl font-black tracking-[0.2em] uppercase \${t.text} drop-shadow-[0_0_30px_rgba(255,255,255,0.6)]\`} dir="auto">\n                {block.content}\n              </h3>`
);

// Arcane vocabulary term
content = content.replace(
  /<div className=\{`text-5xl sm:text-7xl font-black tracking-tighter \$\{t\.text\} drop-shadow-\[0_0_25px_rgba\(255,255,255,0\.5\)\]`\}>\s*\{block\.term\}\s*<\/div>/g,
  `<div className={\`text-5xl sm:text-7xl font-black tracking-tighter \${t.text} drop-shadow-[0_0_25px_rgba(255,255,255,0.5)]\`} dir="auto">\n                  {block.term}\n                </div>`
);

// Modern heading
content = content.replace(
  /<h3 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic flex items-center gap-4 leading-tight break-words">\s*<span className=\{t\.text\}>#<\/span> \{block\.content\}\s*<\/h3>/g,
  `<h3 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic flex items-center gap-4 leading-tight break-words" dir="auto">\n            <span className={t.text}>#</span> {block.content}\n          </h3>`
);

// Modern vocabulary term
content = content.replace(
  /<div className="text-3xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-tight break-words">\{block\.term\}<\/div>/g,
  `<div className="text-3xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-tight break-words" dir="auto">{block.term}</div>`
);

// Overlays
content = content.replace(
  /<h3 className="text-xl sm:text-3xl font-black tracking-tight uppercase italic break-words">\{text\}<\/h3>/g,
  `<h3 className="text-xl sm:text-3xl font-black tracking-tight uppercase italic break-words" dir="auto">{text}</h3>`
);
content = content.replace(
  /<h3 className="text-xl sm:text-3xl font-black tracking-tight uppercase italic break-words">\{term\}<\/h3>/g,
  `<h3 className="text-xl sm:text-3xl font-black tracking-tight uppercase italic break-words" dir="auto">{term}</h3>`
);
content = content.replace(
  /<span className=\{`text-2xl sm:text-4xl font-black tracking-tighter uppercase italic text-left \$\{pdfTheme === 'brutalist' \? 'text-white' : pdfTheme === 'arcane' \? t\.text \+ ' font-serif' : 'text-slate-900 dark:text-white'\}`\}>\{title\}<\/span>/g,
  `<span className={\`text-2xl sm:text-4xl font-black tracking-tighter uppercase italic text-left \${pdfTheme === 'brutalist' ? 'text-white' : pdfTheme === 'arcane' ? t.text + ' font-serif' : 'text-slate-900 dark:text-white'}\`} dir="auto">{title}</span>`
);

fs.writeFileSync('/app/applet/src/PdfMode.tsx', content);
