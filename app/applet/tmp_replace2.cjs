const fs = require('fs');

const content = fs.readFileSync('src/PdfMode.tsx', 'utf-8');
const target = 'export const PresentationViewer = ({ documents, setDocuments, onBack }: { documents: PdfDocument[], setDocuments: React.Dispatch<React.SetStateAction<PdfDocument[]>>, onBack: () => void }) => {';

const presentationBlockRendererCode = `
const PresentationBlockRenderer = ({ block, theme, keywords = {}, onUpdate }: { block: PdfBlock, theme: ThemeColor, keywords?: Record<string, string>, onUpdate?: (newBlock: PdfBlock) => void }) => {
  const t = colorThemes[theme];
  
  switch (block.type) {
    case 'heading':
      if (block.level === 1 || block.level === 2) {
        return (
          <motion.h1 initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={\`font-black text-center tracking-tighter leading-[1.2] overflow-visible px-4 py-8 text-balance text-[clamp(2rem,8vmin,8rem)] \${t.text}\`}>
            <MarkdownRenderer content={block.content} theme={theme} onUpdate={onUpdate ? (newContent) => onUpdate({ ...block, content: newContent }) : undefined} />
          </motion.h1>
        );
      } else {
        return (
          <motion.h2 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className={\`font-bold text-center overflow-visible px-4 py-4 leading-tight text-balance text-[clamp(1.5rem,6vmin,6rem)] \${t.text}\`}>
            <MarkdownRenderer content={block.content} theme={theme} onUpdate={onUpdate ? (newContent) => onUpdate({ ...block, content: newContent }) : undefined} />
          </motion.h2>
        );
      }

    case 'plain':
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={\`max-w-6xl w-full prose prose-invert overflow-y-auto max-h-full px-[clamp(1rem,4vmin,3rem)] py-[clamp(1rem,3vmin,2rem)] leading-relaxed font-medium text-[clamp(1.25rem,4vmin,4rem)] \${t.text}\`}>
          <MarkdownRenderer content={block.content} theme={theme} onUpdate={onUpdate ? (newContent) => onUpdate({ ...block, content: newContent }) : undefined} />
        </motion.div>
      );

    case 'warning':
      return (
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={\`p-8 sm:p-12 rounded-[2rem] sm:rounded-[3rem] border-4 sm:border-8 max-w-4xl text-center max-h-full overflow-y-auto bg-rose-500/10 border-rose-500 text-rose-200 shadow-[0_0_50px_rgba(244,63,94,0.2)]\`}>
          <div className="flex justify-center mb-[clamp(0.75rem,2vmin,2rem)]"><AlertTriangle className="w-[clamp(3rem,8vmin,6rem)] h-[clamp(3rem,8vmin,6rem)]" /></div>
          <h3 className="font-black uppercase tracking-[0.3em] mb-[clamp(0.75rem,2vmin,2rem)] text-[clamp(1.25rem,4vmin,3rem)]">CRITICAL WARNING</h3>
          <div className="font-bold leading-tight text-[clamp(1.5rem,5vmin,5rem)]">
            <MarkdownRenderer content={block.content} theme={theme} onUpdate={onUpdate ? (newContent) => onUpdate({ ...block, content: newContent }) : undefined} />
          </div>
        </motion.div>
      );

    case 'summary':
      return (
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={\`p-8 sm:p-12 rounded-[2rem] sm:rounded-[3rem] border-4 sm:border-8 max-w-4xl text-center max-h-full overflow-y-auto bg-emerald-500/10 border-emerald-500 text-emerald-200 shadow-[0_0_50px_rgba(16,185,129,0.2)]\`}>
          <div className="flex justify-center mb-[clamp(0.75rem,2vmin,2rem)]"><CheckCircle className="w-[clamp(3rem,8vmin,6rem)] h-[clamp(3rem,8vmin,6rem)]" /></div>
          <h3 className="font-black uppercase tracking-[0.3em] mb-[clamp(0.75rem,2vmin,2rem)] text-[clamp(1.25rem,4vmin,3rem)]">EXECUTIVE SUMMARY</h3>
          <div className="font-bold leading-tight text-[clamp(1.5rem,5vmin,5rem)]">
            <MarkdownRenderer content={block.content} theme={theme} keywords={keywords} onUpdate={onUpdate ? (newContent) => onUpdate({ ...block, content: newContent }) : undefined} />
          </div>
        </motion.div>
      );

    case 'quote':
      return (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className={\`text-center max-w-5xl italic font-serif max-h-full overflow-y-auto px-6 sm:px-10 relative text-[clamp(1.5rem,5vmin,5rem)] \${t.text}\`}>
          <div className={\`absolute -top-[clamp(1rem,4vmin,4rem)] -left-[clamp(0.5rem,2vmin,2rem)] font-serif select-none opacity-20 text-[clamp(4rem,15vmin,12rem)] \${t.text}\`}>“</div>
          <div className="relative z-10 leading-relaxed">
            <MarkdownRenderer content={block.content} theme={theme} keywords={keywords} onUpdate={onUpdate ? (newContent) => onUpdate({ ...block, content: newContent }) : undefined} />
          </div>
          <div className={\`absolute -bottom-[clamp(2rem,8vmin,8rem)] -right-[clamp(0.5rem,2vmin,2rem)] font-serif select-none opacity-20 text-[clamp(4rem,15vmin,12rem)] \${t.text}\`}>”</div>
        </motion.div>
      );

    case 'list':
    case 'step':
      return (
        <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="flex flex-col gap-[clamp(1rem,3vmin,3rem)] w-full max-w-[90vw] md:max-w-5xl max-h-full overflow-y-auto px-4 sm:px-6 py-4">
          {block.items?.map((item, i) => (
            <div key={i} className="flex items-start gap-[clamp(1rem,3vmin,3rem)] group">
              <div className={\`mt-[clamp(0.25rem,1vmin,0.5rem)] shrink-0 w-[clamp(2rem,6vmin,4rem)] h-[clamp(2rem,6vmin,4rem)] rounded-full flex items-center justify-center font-black text-[clamp(1rem,3vmin,2rem)] border backdrop-blur-sm \${t.bg} text-white shadow-lg\`}>
                {block.type === 'step' ? i + 1 : '•'}
              </div>
              <div className={\`font-medium leading-snug text-[clamp(1.25rem,4vmin,4rem)] \${t.text}\`}>
                <MarkdownRenderer content={item} theme={theme} keywords={keywords} onUpdate={onUpdate ? (newContent) => {
                  const newItems = [...(block.items || [])];
                  newItems[i] = newContent;
                  onUpdate({ ...block, items: newItems });
                } : undefined} />
              </div>
            </div>
          ))}
        </motion.div>
      );

    case 'vocabulary':
      return (
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-center max-w-5xl max-h-full overflow-y-auto px-6">
          <span className={\`font-black uppercase tracking-[0.4em] block mb-[clamp(0.75rem,2vmin,2rem)] text-[clamp(1rem,3vmin,2rem)] \${t.text}\`}>Definition</span>
          <h3 className={\`font-black mb-[clamp(0.75rem,2vmin,2rem)] leading-none tracking-tighter text-[clamp(2.5rem,8vmin,8rem)] \${t.text}\`}>
            {block.term}
          </h3>
          <div className={\`h-1 w-[clamp(4rem,10vmin,8rem)] mx-auto mb-[clamp(0.75rem,2vmin,2rem)] rounded-full \${t.bg}\`} />
          <div className={\`italic leading-snug text-[clamp(1.25rem,5vmin,5rem)] \${t.text}\`}>
            <MarkdownRenderer content={block.definition || ''} theme={theme} keywords={keywords} onUpdate={onUpdate ? (newContent) => onUpdate({ ...block, definition: newContent }) : undefined} />
          </div>
        </motion.div>
      );

    case 'table':
      return (
        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className={\`w-full max-w-6xl max-h-full overflow-auto rounded-2xl sm:rounded-3xl border-2 sm:border-4 shadow-2xl backdrop-blur-xl bg-slate-900/40 \${t.border}\`}>
          <table className="w-full border-collapse text-left">
            {block.columns && block.columns.length > 0 && (
              <thead className={\`sticky top-0 z-10 backdrop-blur-md \${t.bg} text-white\`}>
                <tr>
                  {block.columns.map((col, i) => (
                    <th key={i} className={\`px-[clamp(0.5rem,2vmin,2rem)] py-[clamp(0.5rem,2vmin,2rem)] font-black uppercase tracking-widest border-b-2 border-white/20 text-[clamp(1rem,3vmin,2.5rem)]\`}>
                      <MarkdownRenderer content={col} theme={theme} />
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody className={\`divide-y divide-white/10\`}>
              {block.rows?.map((row, i) => (
                <tr key={i} className="hover:bg-white/5 transition-colors group">
                  {row.map((cell, j) => (
                    <td key={j} className={\`px-[clamp(0.5rem,2vmin,2rem)] py-[clamp(0.5rem,2vmin,2rem)] font-medium text-[clamp(0.875rem,2.5vmin,2rem)] text-slate-200\`}>
                      <MarkdownRenderer content={cell} theme={theme} keywords={keywords} onUpdate={onUpdate ? (newContent) => {
                        const newRows = [...(block.rows || [])];
                        newRows[i] = [...newRows[i]];
                        newRows[i][j] = newContent;
                        onUpdate({ ...block, rows: newRows });
                      } : undefined} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      );

    case 'code':
      return (
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className={\`w-full max-w-6xl max-h-full overflow-y-auto rounded-2xl sm:rounded-3xl border-2 sm:border-4 shadow-2xl text-left no-scramble backdrop-blur-md bg-slate-900/80 \${t.border}\`}>
          <div className="flex items-center gap-2 px-4 sm:px-6 py-3 sm:py-4 bg-white/5 border-b border-white/10">
            <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-red-500" />
            <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-amber-500" />
            <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-emerald-500" />
            <span className="ml-2 sm:ml-4 text-[10px] sm:text-xs font-mono text-slate-500 uppercase tracking-widest">{block.language || 'Source Code'}</span>
          </div>
          <div className="p-[clamp(0.75rem,2vmin,2rem)] text-[clamp(0.875rem,2.5vmin,2rem)]">
            <pre className="font-mono text-slate-300 whitespace-pre-wrap break-words">
              {block.content}
            </pre>
          </div>
        </motion.div>
      );

    case 'image':
      return (
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center gap-4 sm:gap-8 w-full max-w-6xl">
          <div className="relative group max-h-[clamp(30vh,60vmin,70vh)] flex items-center justify-center">
            <img src={block.imageUrl} alt={block.imageCaption || 'Presentation'} className="max-h-full w-auto rounded-2xl sm:rounded-[2rem] shadow-2xl border-4 sm:border-8 border-white/10 object-contain" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 rounded-2xl sm:rounded-[2rem] ring-1 ring-inset ring-white/20 pointer-events-none" />
            {block.imageCaption && (
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent text-white text-center text-sm sm:text-xl font-bold italic rounded-b-2xl sm:rounded-b-[2rem]">
                {block.imageCaption}
              </div>
            )}
          </div>
        </motion.div>
      );

    default:
      return null;
  }
};

`;

const newContent = content.replace(target, presentationBlockRendererCode + target);
fs.writeFileSync('src/PdfMode.tsx', newContent);
