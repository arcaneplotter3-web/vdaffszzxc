import * as fs from 'fs';

const filepath = 'src/components/themes/PdfExportArcane.tsx';
let content = fs.readFileSync(filepath, 'utf8');

const regex = /case 'page_break':/;

const match = content.match(regex);
if (!match) {
  console.log('Regex did not match.');
  process.exit(1);
}

const matchSubtypeFn = `
const matchSubtype = (subType: string): string => {
  if (!subType) return 'generic';
  const s = subType.toLowerCase().trim();
  if (s.includes('def')) return 'definition';
  if (s.includes('etiology') || s.includes('cause')) return 'etiology';
  if (s.includes('class')) return 'classification';
  if (s.includes('risk')) return 'riskFactors';
  if (s.includes('clinical') || s.includes('feature')) return 'clinicalFeatures';
  if (s.includes('sign')) return 'signs';
  if (s.includes('symptom')) return 'symptoms';
  if (s.includes('differential') || s.includes('diff')) return 'differentialDiagnosis';
  if (s.includes('diagnos')) return 'diagnosis';
  if (s.includes('complication')) return 'complications';
  if (s.includes('manage')) return 'management';
  if (s.includes('treat')) return 'treatment';
  if (s.includes('trap')) return 'traps';
  return 'generic';
};
`;

const textToInsert = `    case 'disease': {
      const subtypes = (block as any).children || block.blocks || [];
      return (
        <View style={{ marginVertical: 24, padding: 2, position: 'relative' }}>
          {/* Main Disease Banner */}
          <View wrap={false} style={{
            backgroundColor: docColors.bgDarkest || '#020617',
            padding: 24,
            alignItems: 'flex-start',
            borderBottomWidth: 3,
            borderBottomColor: docColors.neon,
            borderTopWidth: 1,
            borderTopColor: docColors.neonMuted,
            position: 'relative'
          }}>
             <View style={{ position: 'absolute', top: 0, left: 0, width: 20, height: 20, borderTopWidth: 2, borderLeftWidth: 2, borderColor: docColors.gold }} />
             <View style={{ position: 'absolute', bottom: 0, right: 0, width: 20, height: 20, borderBottomWidth: 2, borderRightWidth: 2, borderColor: docColors.gold }} />
             
             <Text style={{ fontSize: 10, color: docColors.gold, fontFamily: 'Inter', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 8 }}>
               [ Subject Record ]
             </Text>
             <Text style={{ fontSize: 26, color: '#FFFFFF', fontFamily: 'Inter', fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase' }}>
               {(block as any).title || block.content || "Pathological Entity"}
             </Text>
          </View>

          <View style={{ paddingTop: 16 }}>
            {subtypes.map((subBlock: any, idx: number) => {
              const subtypeKey = matchSubtype(subBlock.subType);
              const label = subBlock.label || subBlock.subType || '';
              const renderChild = () => <ArcaneBlockRenderer block={subBlock} docColors={docColors} isExam={isExam} />;
              
              switch (subtypeKey) {
                case 'definition':
                  // Blueprint / Schematic Look
                  return (
                    <View key={idx} style={{ marginBottom: 16, padding: 16, position: 'relative', backgroundColor: 'rgba(56, 189, 248, 0.03)', borderWidth: 1, borderColor: 'rgba(56, 189, 248, 0.2)', borderStyle: 'dashed' }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                        <Svg width="18" height="18" viewBox="0 0 20 20" style={{ marginRight: 8 }}>
                           <Path d="M 2 10 L 10 2 L 18 10 L 10 18 Z" fill="none" stroke={docColors.neon} strokeWidth="1.5" />
                           <Circle cx="10" cy="10" r="2" fill={docColors.neon} />
                        </Svg>
                        <Text style={{ fontSize: 11, color: docColors.neon, fontFamily: 'Inter', fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase' }}>{label}</Text>
                      </View>
                      <View style={{ paddingLeft: 10, borderLeftWidth: 1, borderLeftColor: 'rgba(56, 189, 248, 0.3)' }}>
                        {renderChild()}
                      </View>
                    </View>
                  );

                case 'etiology':
                  // Shimmer / Toxic / Zaun
                  return (
                    <View key={idx} style={{ marginBottom: 16, padding: 14, position: 'relative', borderLeftWidth: 4, borderLeftColor: '#10b981' }}>
                      <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(16, 185, 129, 0.05)' }} />
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8, paddingLeft: 10 }}>
                        <Svg width="16" height="16" viewBox="0 0 20 20" style={{ marginRight: 8 }}>
                           <Path d="M 10 0 C 15 5 20 10 10 20 C 0 10 5 5 10 0 Z" fill="#10b981" opacity="0.8" />
                           <Circle cx="10" cy="13" r="3" fill="#059669" />
                        </Svg>
                        <Text style={{ fontSize: 11, color: '#34d399', fontFamily: 'Inter', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1 }}>{label}</Text>
                      </View>
                      <View style={{ paddingLeft: 10 }}>{renderChild()}</View>
                    </View>
                  );

                case 'classification':
                  // Enforcer / Piltover Registry
                  return (
                    <View key={idx} style={{ marginBottom: 16, padding: 16, position: 'relative', borderTopWidth: 2, borderBottomWidth: 2, borderColor: docColors.gold }}>
                      <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: docColors.gold, opacity: 0.02 }} />
                      <View style={{ alignItems: 'center', marginBottom: 10 }}>
                         <Svg width="60" height="10" viewBox="0 0 60 10" style={{ marginBottom: 4 }}>
                            <Line x1="0" y1="5" x2="60" y2="5" stroke={docColors.gold} strokeWidth="1" strokeDasharray="3 3" />
                         </Svg>
                         <Text style={{ fontSize: 10, color: docColors.gold, fontFamily: 'Inter', fontWeight: 800, letterSpacing: 3, textTransform: 'uppercase' }}>{label}</Text>
                      </View>
                      <View style={{ paddingHorizontal: 12 }}>{renderChild()}</View>
                    </View>
                  );

                case 'riskFactors':
                  // Hazard / Warning theme
                  return (
                    <View key={idx} style={{ marginBottom: 16, padding: 14, position: 'relative', backgroundColor: 'rgba(239, 68, 68, 0.05)', borderWidth: 1, borderColor: '#ef4444' }}>
                      <View style={{ position: 'absolute', right: 0, top: 0, width: 20, height: 20, borderBottomWidth: 1, borderLeftWidth: 1, borderColor: '#ef4444', backgroundColor: 'rgba(239, 68, 68, 0.1)' }} />
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                        <Text style={{ fontSize: 11, color: '#fca5a5', fontFamily: 'Inter', fontWeight: 700, marginRight: 8, letterSpacing: 1, textTransform: 'uppercase' }}>{label}</Text>
                        <Svg width="14" height="14" viewBox="0 0 20 20">
                          <Polygon points="10,0 20,20 0,20" fill="none" stroke="#fca5a5" strokeWidth="1.5" />
                          <Line x1="10" y1="8" x2="10" y2="14" stroke="#fca5a5" strokeWidth="2" />
                          <Circle cx="10" cy="17" r="1.5" fill="#fca5a5" />
                        </Svg>
                      </View>
                      <View>{renderChild()}</View>
                    </View>
                  );

                case 'clinicalFeatures':
                  // Hex Core glow
                  return (
                    <View key={idx} style={{ marginBottom: 16, padding: 16, position: 'relative', borderRadius: 8, borderWidth: 1, borderColor: docColors.neon }}>
                      <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: docColors.neon, opacity: 0.05, borderRadius: 8 }} />
                      
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10, justifyContent: 'center' }}>
                         <Text style={{ fontSize: 11, color: '#bae6fd', fontFamily: 'Inter', fontWeight: 800, letterSpacing: 2, textTransform: 'uppercase' }}>{label}</Text>
                      </View>
                      {renderChild()}
                    </View>
                  );

                case 'signs':
                case 'symptoms':
                  const isSigns = subtypeKey === 'signs';
                  const clr = isSigns ? '#38bdf8' : '#fbbf24';
                  return (
                    <View key={idx} style={{ marginBottom: 14, padding: 12, position: 'relative', borderLeftWidth: 2, borderLeftColor: clr }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6, paddingLeft: 8 }}>
                         <Svg width="12" height="12" viewBox="0 0 20 20" style={{ marginRight: 6 }}>
                            <Circle cx="10" cy="10" r="8" fill="none" stroke={clr} strokeWidth="2" opacity="0.8" />
                            <Circle cx="10" cy="10" r="3" fill={clr} />
                         </Svg>
                         <Text style={{ fontSize: 11, color: clr, fontFamily: 'Inter', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>{label}</Text>
                      </View>
                      <View style={{ paddingLeft: 10 }}>{renderChild()}</View>
                    </View>
                  );

                case 'diagnosis':
                   // Data Logs / Diagnostic Scanner
                  return (
                    <View key={idx} style={{ marginBottom: 16, padding: 14, position: 'relative', backgroundColor: docColors.bgDarkest, borderWidth: 1, borderColor: '#475569' }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10, borderBottomWidth: 1, borderBottomColor: '#334155', paddingBottom: 6 }}>
                        <Svg width="20" height="20" viewBox="0 0 20 20" style={{ marginRight: 8 }}>
                           <Rect x="2" y="4" width="16" height="12" fill="none" stroke="#94a3b8" strokeWidth="1.5" />
                           <Line x1="2" y1="8" x2="18" y2="8" stroke="#94a3b8" strokeWidth="1.5" />
                           <Circle cx="6" cy="12" r="1.5" fill="#38bdf8" />
                        </Svg>
                        <Text style={{ fontSize: 11, color: '#cbd5e1', fontFamily: 'Inter', fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase' }}>{label}</Text>
                      </View>
                      <View>{renderChild()}</View>
                    </View>
                  );

                case 'differentialDiagnosis':
                  // Firelight / Rebel
                  return (
                    <View key={idx} style={{ marginBottom: 16, padding: 14, position: 'relative', borderLeftWidth: 3, borderLeftColor: '#d946ef' }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8, paddingLeft: 8 }}>
                         <Svg width="16" height="16" viewBox="0 0 20 20" style={{ marginRight: 8 }}>
                            <Polygon points="10,0 20,10 10,20 0,10" fill="none" stroke="#d946ef" strokeWidth="1.5" />
                            <Circle cx="10" cy="10" r="3" fill="#f0abfc" />
                         </Svg>
                         <Text style={{ fontSize: 11, color: '#e879f9', fontFamily: 'Inter', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>{label}</Text>
                      </View>
                      <View style={{ paddingLeft: 8 }}>{renderChild()}</View>
                    </View>
                  );

                case 'complications':
                  // Chemtech / Green-Yellow
                  return (
                    <View key={idx} style={{ marginBottom: 16, padding: 14, position: 'relative', backgroundColor: 'rgba(132, 2cc, 22, 0.05)', borderWidth: 1, borderColor: '#84cc16' }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                         <Svg width="16" height="16" viewBox="0 0 20 20" style={{ marginRight: 8 }}>
                            <Path d="M 0 10 Q 5 0 10 10 T 20 10" fill="none" stroke="#84cc16" strokeWidth="2" />
                            <Path d="M 0 14 Q 5 4 10 14 T 20 14" fill="none" stroke="#65a30d" strokeWidth="1" opacity="0.6"/>
                         </Svg>
                         <Text style={{ fontSize: 11, color: '#bef264', fontFamily: 'Inter', fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase' }}>{label}</Text>
                      </View>
                      {renderChild()}
                    </View>
                  );

                case 'management':
                  // Hexgate / Arcane Rings
                  return (
                    <View key={idx} style={{ marginBottom: 16, padding: 14, position: 'relative' }}>
                      <View style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: 2, backgroundColor: docColors.gold }} />
                      <View style={{ position: 'absolute', top: 0, left: 6, bottom: 0, width: 1, backgroundColor: docColors.neon, opacity: 0.5 }} />
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10, paddingLeft: 16 }}>
                        <Svg width="20" height="20" viewBox="0 0 20 20" style={{ marginRight: 8 }}>
                           <Circle cx="10" cy="10" r="8" fill="none" stroke={docColors.gold} strokeWidth="1.5" />
                           <Circle cx="10" cy="10" r="4" fill="none" stroke={docColors.neon} strokeWidth="1" />
                           <Circle cx="10" cy="10" r="1.5" fill={docColors.neon} />
                        </Svg>
                        <Text style={{ fontSize: 11, color: docColors.gold, fontFamily: 'Inter', fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase' }}>{label}</Text>
                      </View>
                      <View style={{ paddingLeft: 16 }}>{renderChild()}</View>
                    </View>
                  );

                case 'treatment':
                  // Injection / Vial theme
                  return (
                    <View key={idx} style={{ marginBottom: 16, padding: 16, position: 'relative', borderRadius: 0, borderWidth: 1, borderColor: '#0ea5e9', backgroundColor: 'rgba(14, 165, 233, 0.05)' }}>
                      <View style={{ alignItems: 'center', marginBottom: 10 }}>
                        <Svg width="24" height="24" viewBox="0 0 20 20" style={{ marginBottom: 4 }}>
                           <Rect x="6" y="2" width="8" height="12" fill="none" stroke="#7dd3fc" strokeWidth="1.5" ry="2" />
                           <Rect x="7" y="6" width="6" height="7" fill="#38bdf8" opacity="0.6" ry="1" />
                           <Line x1="10" y1="14" x2="10" y2="18" stroke="#7dd3fc" strokeWidth="1" />
                        </Svg>
                        <Text style={{ fontSize: 11, color: '#38bdf8', fontFamily: 'Inter', fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase' }}>{label}</Text>
                      </View>
                      <View style={{ paddingHorizontal: 6 }}>{renderChild()}</View>
                    </View>
                  );

                case 'traps':
                  // Jinx / Chaos theme
                  return (
                    <View key={idx} style={{ marginBottom: 16, padding: 14, position: 'relative', backgroundColor: 'rgba(217, 70, 239, 0.05)', borderWidth: 2, borderColor: '#d946ef', borderStyle: 'dotted' }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8, zIndex: 1 }}>
                        <Svg width="20" height="20" viewBox="0 0 20 20" style={{ marginRight: 8 }}>
                          <Path d="M 10 2 C 16 5 18 10 15 18 C 5 18 2 10 8 2 Z" fill="#d946ef" opacity="0.6" />
                          <Path d="M 5 5 L 15 15 M 15 5 L 5 15" stroke="#fdf4ff" strokeWidth="1.5" />
                        </Svg>
                        <Text style={{ fontSize: 13, color: '#f0abfc', fontFamily: 'Inter', fontWeight: 800, letterSpacing: 3, textTransform: 'uppercase' }}>{label}</Text>
                      </View>
                      <View style={{ zIndex: 1 }}>{renderChild()}</View>
                    </View>
                  );

                default:
                  // generic
                  return (
                    <View key={idx} style={{ marginBottom: 14, borderLeftWidth: 2, borderLeftColor: docColors.neon, paddingLeft: 10 }}>
                      <Text style={{ fontSize: 10, color: docColors.neon, fontFamily: 'Inter', fontWeight: 800, marginBottom: 6, opacity: 0.8, textTransform: 'uppercase', letterSpacing: 1 }}>{label}</Text>
                      {renderChild()}
                    </View>
                  );
              }
            })}
          </View>
        </View>
      );
    }
    case 'page_break':`;

if (!content.includes('const matchSubtype =')) {
  // insert matchSubtype at top level, maybe before ArcaneRichText
  content = content.replace(/const ArcaneRichText/, matchSubtypeFn + '\nconst ArcaneRichText');
}

content = content.replace(regex, textToInsert);
fs.writeFileSync(filepath, content);
console.log('Update Arcane completed.');
