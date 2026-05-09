import * as fs from 'fs';

const content = fs.readFileSync('src/PdfMode.tsx', 'utf-8');
const target = 'export const PdfViewer = ({ documents: initialDocuments, onBack }: { documents: PdfDocument[], onBack: () => void }) => {';

const presentationViewerCode = `
export const PresentationViewer = ({ documents, setDocuments, onBack }: { documents: PdfDocument[], setDocuments: React.Dispatch<React.SetStateAction<PdfDocument[]>>, onBack: () => void }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  // Flatten documents into slides
  const groups = [...new Set(documents.map(d => d.group || 'Ungrouped'))];
  const slides = documents.flatMap(doc => {
    const gIdx = groups.indexOf(doc.group || 'Ungrouped');
    const theme = colorSequence[gIdx % colorSequence.length] || 'indigo';
    
    const keywords: Record<string, string> = {};
    doc.blocks.forEach(b => {
      if (b.type === 'vocabulary' && b.term && b.definition) {
        keywords[b.term] = b.definition;
      }
    });

    return doc.blocks.map((block, bIdx) => ({
      docTitle: doc.title,
      block,
      bIdx,
      theme,
      keywords,
      doc
    }));
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Space') {
        setCurrentSlide(s => Math.min(s + 1, slides.length - 1));
      } else if (e.key === 'ArrowLeft') {
        setCurrentSlide(s => Math.max(s - 1, 0));
      } else if (e.key === 'Escape') {
        onBack();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [slides.length, onBack]);

  const handleTouchStart = (e: React.TouchEvent) => setTouchStart(e.touches[0].clientX);
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const touchEnd = e.changedTouches[0].clientX;
    const diff = touchStart - touchEnd;
    if (diff > 50) setCurrentSlide(s => Math.min(s + 1, slides.length - 1));
    if (diff < -50) setCurrentSlide(s => Math.max(s - 1, 0));
    setTouchStart(null);
  };

  const nextSlide = () => setCurrentSlide(s => Math.min(s + 1, slides.length - 1));
  const prevSlide = () => setCurrentSlide(s => Math.max(s - 1, 0));

  const slide = slides[currentSlide];

  if (!slide) return null;

  return (
    <div 
      className="fixed inset-0 z-[100] bg-slate-950 flex flex-col text-white"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between p-4 sm:p-6 bg-slate-900/50 backdrop-blur-sm border-b border-slate-800">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors font-bold text-sm uppercase tracking-widest">
          <X className="w-5 h-5" /> Exit
        </button>
        <div className="text-slate-500 font-bold text-sm">
          {currentSlide + 1} / {slides.length}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1 bg-slate-800 w-full">
        <div 
          className={\`h-full \${colorThemes[slide.theme].bg} transition-all duration-300\`} 
          style={{ width: \`\${((currentSlide + 1) / slides.length) * 100}%\` }} 
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 relative overflow-hidden flex items-center justify-center p-4 sm:p-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.05, y: -20 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-6xl max-h-full flex flex-col"
          >
            <div className="bg-white dark:bg-slate-900 rounded-[2rem] sm:rounded-[3rem] shadow-2xl p-6 sm:p-16 border border-slate-100 dark:border-slate-800 overflow-y-auto custom-scrollbar flex-1 flex flex-col">
              <div className="text-xs sm:text-sm font-black text-slate-400 uppercase tracking-[0.2em] mb-8 border-b border-slate-100 dark:border-slate-800 pb-4 flex items-center gap-3 shrink-0">
                <div className={\`w-2 h-2 rounded-full \${colorThemes[slide.theme].bg}\`} />
                {slide.docTitle}
              </div>
              
              <div className="flex-1 flex flex-col justify-center">
                <div className="presentation-content-wrapper text-xl sm:text-2xl md:text-3xl">
                  <PdfBlockRenderer 
                    block={slide.block} 
                    theme={slide.theme} 
                    keywords={slide.keywords}
                    onUpdate={(newBlock) => {
                      setDocuments(prev => {
                        const newDocs = [...prev];
                        const docIndex = newDocs.findIndex(d => d.title === slide.doc.title);
                        if (docIndex !== -1) {
                          const newBlocks = [...newDocs[docIndex].blocks];
                          newBlocks[slide.bIdx] = newBlock;
                          newDocs[docIndex] = { ...newDocs[docIndex], blocks: newBlocks };
                        }
                        return newDocs;
                      });
                    }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation Overlays */}
        <button 
          onClick={prevSlide}
          disabled={currentSlide === 0}
          className="absolute left-0 top-0 bottom-0 w-16 sm:w-32 hidden sm:flex items-center justify-start pl-4 sm:pl-8 opacity-0 hover:opacity-100 transition-opacity disabled:hidden group z-10"
        >
          <div className="w-12 h-12 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center text-white group-hover:scale-110 transition-transform">
            <ChevronLeft className="w-6 h-6" />
          </div>
        </button>
        <button 
          onClick={nextSlide}
          disabled={currentSlide === slides.length - 1}
          className="absolute right-0 top-0 bottom-0 w-16 sm:w-32 hidden sm:flex items-center justify-end pr-4 sm:pr-8 opacity-0 hover:opacity-100 transition-opacity disabled:hidden group z-10"
        >
          <div className="w-12 h-12 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center text-white group-hover:scale-110 transition-transform">
            <ChevronRight className="w-6 h-6" />
          </div>
        </button>
      </div>

      {/* Mobile Navigation Bar (Visible only on small screens) */}
      <div className="sm:hidden flex items-center justify-between p-4 bg-slate-900 border-t border-slate-800 pb-safe">
        <button 
          onClick={prevSlide}
          disabled={currentSlide === 0}
          className="p-4 bg-slate-800 rounded-2xl disabled:opacity-50 text-white"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button 
          onClick={nextSlide}
          disabled={currentSlide === slides.length - 1}
          className={\`p-4 \${colorThemes[slide.theme].bg} rounded-2xl disabled:opacity-50 text-white flex-1 mx-4 flex items-center justify-center font-black uppercase tracking-widest\`}
        >
          Next
        </button>
      </div>
    </div>
  );
};

`;

const newContent = content.replace(target, presentationViewerCode + target);
fs.writeFileSync('src/PdfMode.tsx', newContent);
