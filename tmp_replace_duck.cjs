const fs = require('fs');
let content = fs.readFileSync('src/components/themes/PdfExportDuck.tsx', 'utf8');

const rendererCode = `
const matchSubtype = (subType: string = '') => {
  const normalized = subType.toLowerCase().replace(/[^a-z]/g, '');
  if (normalized.includes('def')) return 'definition';
  if (normalized.includes('etiolog') || normalized.includes('cause')) return 'etiology';
  if (normalized.includes('class')) return 'classification';
  if (normalized.includes('risk')) return 'riskFactors';
  if (normalized.includes('clinical')) return 'clinicalFeatures';
  if (normalized.includes('sign')) return 'signs';
  if (normalized.includes('symptom')) return 'symptoms';
  if (normalized.includes('differential')) return 'differentialDiagnosis';
  if (normalized.includes('diag')) return 'diagnosis';
  if (normalized.includes('complicat')) return 'complications';
  if (normalized.includes('manage')) return 'management';
  if (normalized.includes('treat')) return 'treatment';
  if (normalized.includes('trap')) return 'traps';
  return 'unknown';
};

const DuckBlockRenderer = ({ block }: { block: PdfBlock }) => {
  const content = block.content || '';
  const isBlockRtl = isArabic(prepareInteractiveSyntax(content));

  switch (block.type) {
    case 'disease':
      return (
        <View style={{
          marginVertical: 12,
          padding: 16,
          backgroundColor: '#FFFFFF',
          borderRadius: 24,
          borderWidth: 4,
          borderColor: DUCK_COLORS.yellow,
        }}>
          {block.blocks && block.blocks.map((subBlock, idx) => (
            <DuckBlockRenderer key={idx} block={subBlock} />
          ))}
        </View>
      );

    case 'disease_subtype': {
      const subtype = matchSubtype(block.subType);
      const label = block.label || block.subType || '';
      
      const renderContent = () => <DuckRichText text={content} baseStyle={{ fontSize: 13, color: '#334155', textAlign: isBlockRtl ? 'right' : 'left', lineHeight: 1.6 }} />;

      switch (subtype) {
        case 'definition':
          return (
            <View wrap={false}>
              <PondBox style={{ marginBottom: 10 }}>
                <Text style={{ fontSize: 14, color: '#0369A1', fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{label}</Text>
                {renderContent()}
              </PondBox>
            </View>
          );
        case 'classification':
          return (
            <View wrap={false}>
              <NestBox style={{ marginBottom: 10 }}>
                <Text style={{ fontSize: 14, color: '#C2410C', fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{label}</Text>
                {renderContent()}
              </NestBox>
            </View>
          );
        case 'etiology':
          return (
            <View wrap={false}>
              <EggBox style={{ marginBottom: 10 }}>
                <Text style={{ fontSize: 14, color: '#CA8A04', fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{label}</Text>
                {renderContent()}
              </EggBox>
            </View>
          );
        case 'riskFactors':
          return (
            <View wrap={false}>
              <BeakBox style={{ marginBottom: 10 }}>
                <Text style={{ fontSize: 14, color: '#C2410C', fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{label}</Text>
                {renderContent()}
              </BeakBox>
            </View>
          );
        case 'clinicalFeatures':
          return (
            <View wrap={false}>
              <FeatherBox style={{ marginBottom: 10 }}>
                <Text style={{ fontSize: 14, color: '#64748B', fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{label}</Text>
                {renderContent()}
              </FeatherBox>
            </View>
          );
        case 'signs':
          return (
             <View wrap={false}>
              <SoftBox bgColor="#E0F2FE" borderColor="#38BDF8" style={{ marginBottom: 10 }}>
                <Text style={{ fontSize: 14, color: '#0284C7', fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{label}</Text>
                {renderContent()}
              </SoftBox>
             </View>
          );
        case 'symptoms':
          return (
             <View wrap={false}>
              <SoftBox bgColor="#FFEDD5" borderColor="#FB923C" style={{ marginBottom: 10 }}>
                <Text style={{ fontSize: 14, color: '#C2410C', fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{label}</Text>
                {renderContent()}
              </SoftBox>
             </View>
          );
        case 'diagnosis':
          return (
             <View wrap={false}>
              <PondBox style={{ backgroundColor: '#F0FDF4', borderBottomColor: '#4ADE80', marginBottom: 10 }}>
                <Text style={{ fontSize: 14, color: '#166534', fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{label}</Text>
                {renderContent()}
              </PondBox>
             </View>
          );
        case 'differentialDiagnosis':
          return (
            <View wrap={false}>
              <NestBox style={{ backgroundColor: '#FAF5FF', borderBottomColor: '#C084FC', marginBottom: 10 }}>
                <Text style={{ fontSize: 14, color: '#7E22CE', fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{label}</Text>
                {renderContent()}
              </NestBox>
            </View>
          );
        case 'complications':
          return (
             <View wrap={false}>
              <SoftBox bgColor="#FEF2F2" borderColor="#F87171" style={{ marginBottom: 10 }}>
                <Text style={{ fontSize: 14, color: '#DC2626', fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{label}</Text>
                {renderContent()}
              </SoftBox>
             </View>
          );
        case 'management':
          return (
             <View wrap={false}>
              <BeakBox style={{ borderLeftColor: '#3B82F6', backgroundColor: '#EFF6FF', marginBottom: 10 }}>
                <Text style={{ fontSize: 14, color: '#1D4ED8', fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{label}</Text>
                {renderContent()}
              </BeakBox>
             </View>
          );
        case 'treatment':
          return (
             <View wrap={false}>
              <FeatherBox style={{ borderColor: '#34D399', backgroundColor: '#ECFDF5', marginBottom: 10 }}>
                <Text style={{ fontSize: 14, color: '#059669', fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{label}</Text>
                {renderContent()}
              </FeatherBox>
             </View>
          );
        case 'traps':
          return (
            <View wrap={false}>
              <SoftBox bgColor="#FFFBEB" borderColor="#FDE047" style={{ marginBottom: 10 }}>
                <Text style={{ fontSize: 14, color: '#A16207', fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{"⚠️ " + label}</Text>
                {renderContent()}
              </SoftBox>
            </View>
          );
        default:
          return (
            <View wrap={false}>
              <SoftBox style={{ marginBottom: 10 }}>
                <Text style={{ fontSize: 14, color: DUCK_COLORS.darkOrange, fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{label}</Text>
                {renderContent()}
              </SoftBox>
            </View>
          );
      }
    }

    case 'heading':
    case 'subheading':
      return (
        <View style={{ marginTop: 20, marginBottom: 10 }}>
          <DuckRichText 
            text={content} 
            baseStyle={{
              fontSize: block.type === 'heading' ? 22 : 18,
              color: block.type === 'heading' ? DUCK_COLORS.text : DUCK_COLORS.orange,
              fontWeight: 700,
              textAlign: isBlockRtl ? 'right' : 'left',
            }} 
          />
        </View>
      );

    case 'subtitle':
      return (
        <View style={{ marginTop: 10, marginBottom: 8 }}>
          <DuckRichText 
            text={content} 
            baseStyle={{ 
              fontSize: 16, 
              color: DUCK_COLORS.blue, 
              textAlign: isBlockRtl ? 'right' : 'left' 
            }} 
          />
        </View>
      );

    case 'image':
      return (
        <View style={{ marginVertical: 15, alignItems: 'center' }}>
          <View style={{
            borderRadius: 20,
            padding: 10,
            backgroundColor: DUCK_COLORS.white,
            borderWidth: 2,
            borderColor: DUCK_COLORS.blue,
          }}>
            <Image src={block.content} style={{ width: '100%', maxHeight: 300, objectFit: 'contain', borderRadius: 12 }} />
            <Text style={{ textAlign: 'center', marginTop: 10, fontFamily: 'Quicksand', fontSize: 14, color: DUCK_COLORS.text }}>
              {block.imageCaption || 'A cute picture!'}
            </Text>
          </View>
        </View>
      );

    case 'dialogue':
      return (
        <View style={{ position: 'relative', marginBottom: 20, marginLeft: isBlockRtl ? 0 : 15, marginRight: isBlockRtl ? 15 : 0 }}>
          <View style={{ backgroundColor: '#FFF3E0', borderWidth: 2, borderColor: '#F4A261', borderRadius: 20, borderBottomLeftRadius: isBlockRtl ? 20 : 0, borderBottomRightRadius: isBlockRtl ? 0 : 20, padding: 16 }}>
            <DuckRichText text={content} baseStyle={{ fontSize: 13, color: '#B45309', textAlign: isBlockRtl ? 'right' : 'left', lineHeight: 1.6 }} />
          </View>
        </View>
      );

    case 'summary':
    case 'high_yield':
      return (
        <View style={{ marginVertical: 15, padding: 16, backgroundColor: DUCK_COLORS.yellow, borderRadius: 24, borderWidth: 3, borderColor: DUCK_COLORS.darkOrange, borderStyle: 'dashed' }}>
          <Text style={{ fontSize: 16, color: DUCK_COLORS.darkOrange, fontWeight: 700, fontFamily: 'Quicksand', marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>
            {block.type === 'summary' ? '~ Wrapped Up! ~' : '! Quack Note !'}
          </Text>
          <DuckRichText text={content} baseStyle={{ fontSize: 13, color: '#78350F', textAlign: isBlockRtl ? 'right' : 'left', lineHeight: 1.6 }} />
        </View>
      );

    case 'quote':
      return (
        <View style={{ marginVertical: 15, padding: 20, backgroundColor: '#F0F9FF', borderRadius: 20, position: 'relative', overflow: 'hidden' }}>
          <Text style={{ position: 'absolute', top: -5, left: 10, fontSize: 60, color: '#BAE6FD', fontFamily: 'Quicksand', fontWeight: 700, opacity: 0.5 }}>"</Text>
          <Text style={{ fontSize: 15, color: '#0C4A6E', fontFamily: getFontFamily(content), fontStyle: 'italic', textAlign: isBlockRtl ? 'right' : 'left', lineHeight: 1.6, paddingHorizontal: 15, zIndex: 1 }}>
            <DuckRichText text={content} baseStyle={{}} />
          </Text>
          <Text style={{ position: 'absolute', bottom: -35, right: 10, fontSize: 60, color: '#BAE6FD', fontFamily: 'Quicksand', fontWeight: 700, opacity: 0.5 }}>"</Text>
        </View>
      );

    case 'vocabulary':
      return (
        <View style={{ marginVertical: 12, padding: 16, backgroundColor: '#FFFFFF', borderRadius: 16, borderLeftWidth: 6, borderLeftColor: DUCK_COLORS.blue, borderWidth: 1, borderColor: '#E5E7EB' }}>
          <View style={{ marginBottom: 5 }}>
            <DuckRichText text={\`• \${block.term || 'TERM'}\`} baseStyle={{ fontSize: 16, color: DUCK_COLORS.blue, fontWeight: 700, textAlign: isBlockRtl ? 'right' : 'left' }} />
          </View>
          <DuckRichText text={block.definition || content} baseStyle={{ fontSize: 13, color: '#334155', textAlign: isBlockRtl ? 'right' : 'left', lineHeight: 1.6 }} />
        </View>
      );

    case 'flashcard':
      return (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
          <View style={{ flex: 1, marginRight: 10, borderRadius: 16, borderWidth: 2, borderColor: DUCK_COLORS.orange, backgroundColor: '#FFF7ED', overflow: 'hidden' }}>
            <View style={{ backgroundColor: DUCK_COLORS.orange, padding: 6, alignItems: 'center' }}>
                <Text style={{ fontSize: 10, color: '#FFFFFF', fontWeight: 700, fontFamily: 'Quicksand', letterSpacing: 1 }}>Q U E S T I O N</Text>
            </View>
            <View style={{ padding: 15, minHeight: 60, justifyContent: 'center' }}>
              <DuckRichText text={block.front || block.term || content || ''} baseStyle={{ fontSize: 13, color: '#78350F', textAlign: isBlockRtl ? 'right' : 'left', lineHeight: 1.6 }} />
            </View>
          </View>
          <View style={{ flex: 1, marginLeft: 10, borderRadius: 16, borderWidth: 2, borderColor: DUCK_COLORS.blue, backgroundColor: '#F0F9FF', overflow: 'hidden' }}>
            <View style={{ backgroundColor: DUCK_COLORS.blue, padding: 6, alignItems: 'center' }}>
                <Text style={{ fontSize: 10, color: '#FFFFFF', fontWeight: 700, fontFamily: 'Quicksand', letterSpacing: 1 }}>A N S W E R</Text>
            </View>
            <View style={{ padding: 15, minHeight: 60, justifyContent: 'center' }}>
              <DuckRichText text={block.back || block.definition || ''} baseStyle={{ fontSize: 13, color: '#0C4A6E', textAlign: isBlockRtl ? 'right' : 'left', lineHeight: 1.6 }} />
            </View>
          </View>
        </View>
      );

    case 'list':
      return (
        <View style={{ marginVertical: 10, paddingLeft: isBlockRtl ? 0 : 15, paddingRight: isBlockRtl ? 15 : 0 }}>
          {(block.items || content.split('\\n')).map((item: string, i: number) => (
            <View key={i} style={{ flexDirection: isBlockRtl ? 'row-reverse' : 'row', marginBottom: 8, alignItems: 'flex-start' }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: DUCK_COLORS.yellow, borderWidth: 2, borderColor: DUCK_COLORS.orange, marginTop: 4, marginRight: isBlockRtl ? 0 : 10, marginLeft: isBlockRtl ? 10 : 0 }} />
              <Text style={{ flex: 1, fontSize: 13, fontFamily: getFontFamily(item), color: DUCK_COLORS.text, textAlign: isBlockRtl ? 'right' : 'left', lineHeight: 1.6 }}>
                <DuckRichText text={item} baseStyle={{}} />
              </Text>
            </View>
          ))}
        </View>
      );

    case 'step':
      return (
        <View style={{ marginVertical: 16, backgroundColor: '#E0F2FE', padding: 16, borderRadius: 24, borderWidth: 2, borderColor: '#BAE6FD' }}>
          {(block.items || content.split('\\n')).map((item: string, i: number) => (
            <View key={i} style={{ flexDirection: isBlockRtl ? 'row-reverse' : 'row', marginBottom: 10, alignItems: 'center' }}>
              <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center', marginRight: isBlockRtl ? 0 : 12, marginLeft: isBlockRtl ? 12 : 0, borderWidth: 2, borderColor: '#38BDF8' }}>
                <Text style={{ color: '#0369A1', fontFamily: 'Quicksand', fontWeight: 700, fontSize: 14 }}>{i + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, fontFamily: getFontFamily(item), color: '#0C4A6E', textAlign: isBlockRtl ? 'right' : 'left', lineHeight: 1.6 }}>
                  <DuckRichText text={item} baseStyle={{}} />
                </Text>
              </View>
            </View>
          ))}
        </View>
      );

    case 'code':
      return (
        <View style={{ marginVertical: 12, backgroundColor: '#1E293B', padding: 16, borderRadius: 16, borderTopWidth: 6, borderTopColor: '#38BDF8' }}>
          <Text style={{ color: '#E0F2FE', fontFamily: 'Courier', fontSize: 12, lineHeight: 1.6 }}>
            {content}
          </Text>
        </View>
      );

    case 'horizontal_rule':
      return (
        <View style={{ marginVertical: 20, alignItems: 'center' }}>
          <View style={{ width: '50%', height: 2, backgroundColor: DUCK_COLORS.yellow, borderRadius: 1 }} />
        </View>
      );

    case 'table':
      try {
        const parseRow = (line: string) => line.split('|').filter((cell: string) => cell.trim().length > 0).map((cell: string) => cell.trim());
        const lines = content.split('\\n').filter((l: string) => l.trim().startsWith('|'));
        if (lines.length >= 3) {
          const header = parseRow(lines[0]);
          const rows = lines.slice(2).map(parseRow);
          const isBlockRtl = isArabic(prepareInteractiveSyntax(lines[0] || ''));
          return (
            <View style={{ marginVertical: 12, borderRadius: 15, overflow: 'hidden', borderWidth: 1, borderColor: DUCK_COLORS.blue }}>
              <View style={{ flexDirection: isBlockRtl ? 'row-reverse' : 'row', backgroundColor: DUCK_COLORS.blue, padding: 8 }}>
                {header.map((v: string, i: number) => (
                  <View key={i} style={{ flex: 1, padding: 4 }}>
                    <Text style={{ fontSize: 13, fontFamily: getFontFamily(v), color: DUCK_COLORS.white, fontWeight: 700, textAlign: isBlockRtl ? 'right' : 'left' }}>
                      <DuckRichText text={v} baseStyle={{}} />
                    </Text>
                  </View>
                ))}
              </View>
              {rows.map((row: string[], rI: number) => (
                <View key={rI} style={{ flexDirection: isBlockRtl ? 'row-reverse' : 'row', backgroundColor: rI % 2 === 0 ? DUCK_COLORS.white : DUCK_COLORS.lightGray, padding: 8 }}>
                  {row.map((val: string, cI: number) => (
                    <View key={cI} style={{ flex: 1, padding: 4 }}>
                        <Text style={{ fontSize: 12, fontFamily: getFontFamily(val), color: DUCK_COLORS.text, textAlign: isBlockRtl ? 'right' : 'left' }}>
                          <DuckRichText text={val} baseStyle={{}} />
                        </Text>
                    </View>
                  ))}
                </View>
              ))}
            </View>
          );
        }
      } catch (e) {
        // fallback
      }
      return (
        <View style={{ marginBottom: 12 }}>
            <DuckRichText text={content} baseStyle={{ fontSize: 13, fontFamily: getFontFamily(content), color: DUCK_COLORS.text, lineHeight: 1.6, textAlign: isBlockRtl ? 'right' : 'left' }} />
        </View>
      );

    case 'example':
    case 'explanation':
    case 'note':
    case 'warning':
    case 'tip':
    case 'clinical_correlation':
      let BoxComp = SoftBox;
      let boxLabel = 'NOTICE';
      let boxLabelColor = DUCK_COLORS.blue;
      
      if (block.type === 'example') { BoxComp = PondBox; boxLabel = 'EXAMPLE'; boxLabelColor = '#0369A1'; }
      else if (block.type === 'explanation') { BoxComp = EggBox; boxLabel = 'EXPLANATION'; boxLabelColor = '#CA8A04'; }
      else if (block.type === 'note' || block.type === 'clinical_correlation') { BoxComp = NestBox; boxLabel = 'NOTE'; boxLabelColor = '#C2410C'; }
      else if (block.type === 'warning') { BoxComp = BeakBox; boxLabel = 'WATCH OUT!'; boxLabelColor = '#C2410C'; }
      else if (block.type === 'tip') { BoxComp = FeatherBox; boxLabel = 'PRO-TIP'; boxLabelColor = '#64748B'; }

      return (
        <BoxComp>
          <Text style={{ fontSize: 14, color: boxLabelColor, fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>
            {boxLabel}
          </Text>
          <DuckRichText text={content} baseStyle={{ fontSize: 13, color: '#334155', textAlign: isBlockRtl ? 'right' : 'left', lineHeight: 1.6 }} />
        </BoxComp>
      );

    case 'bento':
    case 'expandable':
    case 'reveal':
    case 'container':
      return (
        <View style={{ marginVertical: 15, padding: 16, borderWidth: 3, borderColor: '#7DD3FC', borderStyle: 'dotted', borderRadius: 24, backgroundColor: '#F0F9FF' }}>
            {(block.blocks || []).map((subBlock, sIdx) => (
              <DuckBlockRenderer key={sIdx} block={subBlock} />
            ))}
        </View>
      );

    default:
      // Paragraph and fallback
      return (
        <View style={{ marginBottom: 12 }}>
            <DuckRichText text={content} baseStyle={{ 
              fontSize: 13, 
              fontFamily: getFontFamily(content), 
              color: DUCK_COLORS.text,
              lineHeight: 1.6,
              textAlign: isBlockRtl ? 'right' : 'left' 
            }} />
        </View>
      );
  }
};
`;

const startIndex = content.indexOf('export const ReactPdfOutputDuck');
const preContent = content.substring(0, startIndex);

let finalContent = preContent + rendererCode + "\n" + content.substring(startIndex);

const mapStartString = '{doc.blocks.map((block, bIdx) => {';
const mapStartMatches = finalContent.split(mapStartString);
if(mapStartMatches.length >= 2) {
  const c = finalContent;
  const idxStart = c.indexOf(mapStartString);
  const endString = '          <View fixed style={{ position: \\\'absolute\\\', bottom: 30, left: 40, right: 40, flexDirection: \\\'row\\\', justify';
  const idxEnd = c.indexOf('          <View fixed style={{ position: \'absolute\', bottom: 30', idxStart);
  if(idxStart > 0 && idxEnd > idxStart) {
    const replacement = `          {doc.blocks.map((block, bIdx) => <DuckBlockRenderer key={bIdx} block={block} />)}\n          \n`;
    finalContent = c.substring(0, idxStart) + replacement + c.substring(idxEnd);
    fs.writeFileSync('src/components/themes/PdfExportDuck.tsx', finalContent);
    console.log("SUCCESS");
  } else {
    console.log("FAILED to find map bounds", idxStart, idxEnd);
  }
} else {
  console.log("FAILED to find mapStartString in new content");
}
