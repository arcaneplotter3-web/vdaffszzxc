import * as fs from 'fs';

let code = fs.readFileSync('src/components/themes/PdfExportGameAdventureTime.tsx', 'utf-8');

const matchSubtypeBlock = `
const matchSubtype = (subType: string = '') => {
  const norm = subType.toLowerCase().replace(/[^a-z]/g, '');
  if (norm.includes('def') || norm.includes('intro')) return 'definition';
  if (norm.includes('class') || norm.includes('type')) return 'classification';
  if (norm.includes('etiolog') || norm.includes('cause')) return 'etiology';
  if (norm.includes('risk') || norm.includes('predispos')) return 'riskFactors';
  if (norm.includes('clinical') || norm.includes('presentation')) return 'clinicalFeatures';
  if (norm === 'sign' || norm.includes('signs')) return 'signs';
  if (norm.includes('symptom')) return 'symptoms';
  if (norm.includes('diagnos') || norm.includes('investigation') || norm.includes('workup')) return 'diagnosis';
  if (norm.includes('differential')) return 'differentialDiagnosis';
  if (norm.includes('complication') || norm.includes('prognosis')) return 'complications';
  if (norm.includes('manage') || norm.includes('approach')) return 'management';
  if (norm.includes('treat') || norm.includes('therap') || norm.includes('medication')) return 'treatment';
  if (norm.includes('trap') || norm.includes('pitfall') || norm.includes('pearl')) return 'traps';
  return 'default';
};

export const ReactPdfOutputGameAdventureTime`;

// Replace old matchSubtype to the end of AdventureBlockRenderer
const indexA = code.indexOf('const matchSubtype = (raw: string | undefined): string => {');
const indexB = code.indexOf('export const ReactPdfOutputGameAdventureTime');
if (indexA !== -1 && indexB !== -1) {
    code = code.substring(0, indexA) + matchSubtypeBlock + code.substring(indexB + 'export const ReactPdfOutputGameAdventureTime'.length);
}

// Clean up case 'disease'
code = code.replace("                            case 'disease':\n                return <AdventureBlockRenderer key={bIdx} block={block} isRtl={isBlockRtl} />;", "");
code = code.replace("case 'disease':\n                return <AdventureBlockRenderer key={bIdx} block={block} isRtl={isBlockRtl} />;", "");

// Now add the new diseaseBlock right after switch (block.type)
const diseaseBlock = `switch (block.type) {
              case 'disease': {
                const subtypes = (block as any).children || block.blocks || [];
                return (
                  <View key={bIdx} style={{ marginVertical: 16 }}>
                    <View style={{
                      backgroundColor: ADVENTURE_COLORS.finnBlue,
                      borderWidth: 4,
                      borderColor: ADVENTURE_COLORS.jakeNoseBlack,
                      borderRadius: '30px 30px 0 0',
                      padding: 20,
                      alignItems: 'center'
                    }}>
                      <Text style={{ fontFamily: 'Nunito', fontWeight: 700, fontSize: 24, color: '#FFFFFF', textTransform: 'uppercase', textAlign: 'center' }}>
                        {(block as any).title || block.content || "Awesome Analysis"}
                      </Text>
                    </View>
                    <View style={{
                      backgroundColor: '#FFFFFF',
                      borderWidth: 4,
                      borderTopWidth: 0,
                      borderColor: ADVENTURE_COLORS.jakeNoseBlack,
                      borderRadius: '0 0 30px 30px',
                      padding: 20
                    }}>

                    {subtypes.map((subBlock: any, idx: number) => {
                      const subtypeKey = matchSubtype(subBlock.subType);
                      const label = subBlock.label || subBlock.subType || '';
                      const subContent = subBlock.content || '';
                      const isSubRtl = isArabic(prepareInteractiveSyntax(subContent));

                      const renderSubContent = (customColor?: string) => (
                        <AdventureRichText 
                          text={subContent} 
                          baseStyle={{ 
                            fontSize: 12, 
                            color: customColor || ADVENTURE_COLORS.text, 
                            fontFamily: getFontFamily(subContent), 
                            fontWeight: 400,
                            textAlign: isSubRtl ? 'right' : 'left', 
                            lineHeight: 1.5 
                          }} 
                        />
                      );
                      
                      const BmoScreen = ({ children }: any) => (
                        <View wrap={false} key={idx} style={{ 
                          marginBottom: 15, 
                          backgroundColor: ADVENTURE_COLORS['bmoGreen-light'], 
                          borderWidth: 3,
                          borderColor: ADVENTURE_COLORS.bmoGreen,
                          borderRadius: 12,
                          padding: 12 
                        }}>
                          <View style={{ 
                            flexDirection: isSubRtl ? 'row-reverse' : 'row', 
                            alignItems: 'center', 
                            marginBottom: 6,
                            backgroundColor: '#005D3D',
                            padding: 6,
                            borderRadius: 6
                          }}>
                            <Text style={{ 
                              fontSize: 11, 
                              color: '#FFFFFF', 
                              fontFamily: 'Nunito', 
                              fontWeight: 700, 
                              textTransform: 'uppercase',
                              letterSpacing: 1
                            }}>{label}</Text>
                          </View>
                          {children}
                        </View>
                      );
                      
                      const PBstyle = ({ children }: any) => (
                        <View wrap={false} key={idx} style={{ 
                          marginBottom: 15, 
                          backgroundColor: '#Fce7f3', 
                          borderWidth: 3,
                          borderColor: ADVENTURE_COLORS.pbPink,
                          borderRadius: 20,
                          padding: 12 
                        }}>
                          <View style={{ 
                            flexDirection: isSubRtl ? 'row-reverse' : 'row', 
                            alignItems: 'center', 
                            marginBottom: 6,
                          }}>
                            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: ADVENTURE_COLORS.pbDarkPink, marginRight: isSubRtl ? 0 : 8, marginLeft: isSubRtl ? 8 : 0 }} />
                            <Text style={{ 
                              fontSize: 11, 
                              color: ADVENTURE_COLORS.pbDarkPink, 
                              fontFamily: 'Nunito', 
                              fontWeight: 700, 
                              textTransform: 'uppercase'
                            }}>{label}</Text>
                          </View>
                          {children}
                        </View>
                      );

                      switch (subtypeKey) {
                        case 'definition':
                          return (
                            <View wrap={false} key={idx} style={{ marginBottom: 15, padding: 12, borderLeftWidth: 5, borderLeftColor: ADVENTURE_COLORS.finnBlue, backgroundColor: '#F0F9FF', borderRadius: 6 }}>
                               <Text style={{ fontSize: 13, color: ADVENTURE_COLORS.finnBlue, fontFamily: 'Nunito', fontWeight: 700, textTransform: 'uppercase', marginBottom: 6, textAlign: isSubRtl ? 'right' : 'left' }}>{label}</Text>
                               {renderSubContent()}
                            </View>
                          );
                        case 'classification':
                          return PBstyle({ children: renderSubContent() });
                        case 'etiology':
                          return (
                            <View wrap={false} key={idx} style={{ marginBottom: 15, padding: 12, borderLeftWidth: 5, borderLeftColor: ADVENTURE_COLORS.marcelineRed, backgroundColor: '#FEF2F2', borderRadius: 6 }}>
                               <Text style={{ fontSize: 13, color: ADVENTURE_COLORS.marcelineRed, fontFamily: 'Nunito', fontWeight: 700, textTransform: 'uppercase', marginBottom: 6, textAlign: isSubRtl ? 'right' : 'left' }}>{label}</Text>
                               {renderSubContent()}
                            </View>
                          );
                        case 'riskFactors':
                          return (
                            <View wrap={false} key={idx} style={{ marginBottom: 15, padding: 12, backgroundColor: ADVENTURE_COLORS.marcelineRed, borderRadius: 12, borderWidth: 3, borderColor: ADVENTURE_COLORS.jakeNoseBlack }}>
                               <Text style={{ fontSize: 13, color: '#FFFFFF', fontFamily: 'Nunito', fontWeight: 700, textTransform: 'uppercase', marginBottom: 6, textAlign: 'center' }}>🔥 {label} 🔥</Text>
                               {renderSubContent('#FFFFFF')}
                            </View>
                          );
                        case 'clinicalFeatures':
                          return BmoScreen({ children: renderSubContent() });
                        case 'signs':
                          return BmoScreen({ children: renderSubContent() });
                        case 'symptoms':
                          return BmoScreen({ children: renderSubContent() });
                        case 'diagnosis':
                          return (
                            <View wrap={false} key={idx} style={{ marginBottom: 15, padding: 12, backgroundColor: ADVENTURE_COLORS.jakeYellow, borderRadius: 15, borderWidth: 3, borderColor: ADVENTURE_COLORS.jakeNoseBlack }}>
                               <Text style={{ fontSize: 13, color: ADVENTURE_COLORS.text, fontFamily: 'Nunito', fontWeight: 700, textTransform: 'uppercase', marginBottom: 6, textAlign: 'center' }}>{label}</Text>
                               {renderSubContent()}
                            </View>
                          );
                        case 'differentialDiagnosis':
                          return (
                            <View wrap={false} key={idx} style={{ marginBottom: 15, padding: 12, borderStyle: 'dashed', borderWidth: 2, borderColor: '#9CA3AF', borderRadius: 8, backgroundColor: '#F9FAFB' }}>
                               <Text style={{ fontSize: 12, color: '#4B5563', fontFamily: 'Nunito', fontWeight: 700, textTransform: 'uppercase', marginBottom: 6, textAlign: 'center' }}>? {label} ?</Text>
                               {renderSubContent('#4B5563')}
                            </View>
                          );
                        case 'complications':
                          return (
                            <View wrap={false} key={idx} style={{ marginBottom: 15, padding: 12, backgroundColor: '#4C1D95', borderRadius: 8, borderWidth: 3, borderColor: '#101010' }}>
                               <Text style={{ fontSize: 13, color: '#A78BFA', fontFamily: 'Nunito', fontWeight: 700, textTransform: 'uppercase', marginBottom: 6, textAlign: 'center' }}>! {label} !</Text>
                               {renderSubContent('#DDD6FE')}
                            </View>
                          );
                        case 'management':
                          return PBstyle({ children: renderSubContent() });
                        case 'treatment':
                          return PBstyle({ children: renderSubContent() });
                        case 'traps':
                          return (
                            <View wrap={false} key={idx} style={{ marginBottom: 15, padding: 12, backgroundColor: '#101010', borderRadius: 8, borderWidth: 2, borderColor: ADVENTURE_COLORS.marcelineRed }}>
                               <Text style={{ fontSize: 13, color: ADVENTURE_COLORS.marcelineRed, fontFamily: 'Nunito', fontWeight: 700, textTransform: 'uppercase', marginBottom: 6, textAlign: 'center' }}>🦇 {label} 🦇</Text>
                               {renderSubContent('#FFFFFF')}
                            </View>
                          );
                        default:
                          return (
                            <View wrap={false} key={idx} style={{ marginBottom: 15 }}>
                              <Text style={{ fontSize: 12, color: '#6B7280', fontFamily: 'Nunito', fontWeight: 700, textTransform: 'uppercase', marginBottom: 4, textAlign: isSubRtl ? 'right' : 'left' }}>{label}</Text>
                              <View style={{ paddingLeft: isSubRtl ? 0 : 10, paddingRight: isSubRtl ? 10 : 0, borderLeftWidth: isSubRtl ? 0 : 2, borderRightWidth: isSubRtl ? 2 : 0, borderColor: '#D1D5DB' }}>
                                {renderSubContent()}
                              </View>
                            </View>
                          );
                      }
                    })}
                    </View>
                  </View>
                );
              }

              case ('disease_subtype' as any): {
                const subtypeKey = matchSubtype(block.subType);
                const label = (block as any).label || block.subType || '';
                const subContent = block.content || '';
                const isSubRtl = isArabic(prepareInteractiveSyntax(subContent));

                const renderSubContent = (customColor?: string) => (
                  <AdventureRichText 
                    text={subContent} 
                    baseStyle={{ 
                      fontSize: 12, 
                      color: customColor || ADVENTURE_COLORS.text, 
                      fontFamily: getFontFamily(subContent), 
                      fontWeight: 400,
                      textAlign: isSubRtl ? 'right' : 'left', 
                      lineHeight: 1.5 
                    }} 
                  />
                );
                
                const BmoScreen = ({ children }: any) => (
                  <View wrap={false} key={bIdx} style={{ 
                    marginBottom: 15, 
                    backgroundColor: ADVENTURE_COLORS['bmoGreen-light'], 
                    borderWidth: 3,
                    borderColor: ADVENTURE_COLORS.bmoGreen,
                    borderRadius: 12,
                    padding: 12 
                  }}>
                    <View style={{ 
                      flexDirection: isSubRtl ? 'row-reverse' : 'row', 
                      alignItems: 'center', 
                      marginBottom: 6,
                      backgroundColor: '#005D3D',
                      padding: 6,
                      borderRadius: 6
                    }}>
                      <Text style={{ 
                        fontSize: 11, 
                        color: '#FFFFFF', 
                        fontFamily: 'Nunito', 
                        fontWeight: 700, 
                        textTransform: 'uppercase',
                        letterSpacing: 1
                      }}>{label}</Text>
                    </View>
                    {children}
                  </View>
                );
                
                const PBstyle = ({ children }: any) => (
                  <View wrap={false} key={bIdx} style={{ 
                    marginBottom: 15, 
                    backgroundColor: '#Fce7f3', 
                    borderWidth: 3,
                    borderColor: ADVENTURE_COLORS.pbPink,
                    borderRadius: 20,
                    padding: 12 
                  }}>
                    <View style={{ 
                      flexDirection: isSubRtl ? 'row-reverse' : 'row', 
                      alignItems: 'center', 
                      marginBottom: 6,
                    }}>
                      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: ADVENTURE_COLORS.pbDarkPink, marginRight: isSubRtl ? 0 : 8, marginLeft: isSubRtl ? 8 : 0 }} />
                      <Text style={{ 
                        fontSize: 11, 
                        color: ADVENTURE_COLORS.pbDarkPink, 
                        fontFamily: 'Nunito', 
                        fontWeight: 700, 
                        textTransform: 'uppercase'
                      }}>{label}</Text>
                    </View>
                    {children}
                  </View>
                );

                switch (subtypeKey) {
                  case 'definition':
                    return (
                      <View wrap={false} key={bIdx} style={{ marginBottom: 15, padding: 12, borderLeftWidth: 5, borderLeftColor: ADVENTURE_COLORS.finnBlue, backgroundColor: '#F0F9FF', borderRadius: 6 }}>
                         <Text style={{ fontSize: 13, color: ADVENTURE_COLORS.finnBlue, fontFamily: 'Nunito', fontWeight: 700, textTransform: 'uppercase', marginBottom: 6, textAlign: isSubRtl ? 'right' : 'left' }}>{label}</Text>
                         {renderSubContent()}
                      </View>
                    );
                  case 'classification':
                    return PBstyle({ children: renderSubContent() });
                  case 'etiology':
                    return (
                      <View wrap={false} key={bIdx} style={{ marginBottom: 15, padding: 12, borderLeftWidth: 5, borderLeftColor: ADVENTURE_COLORS.marcelineRed, backgroundColor: '#FEF2F2', borderRadius: 6 }}>
                         <Text style={{ fontSize: 13, color: ADVENTURE_COLORS.marcelineRed, fontFamily: 'Nunito', fontWeight: 700, textTransform: 'uppercase', marginBottom: 6, textAlign: isSubRtl ? 'right' : 'left' }}>{label}</Text>
                         {renderSubContent()}
                      </View>
                    );
                  case 'riskFactors':
                    return (
                      <View wrap={false} key={bIdx} style={{ marginBottom: 15, padding: 12, backgroundColor: ADVENTURE_COLORS.marcelineRed, borderRadius: 12, borderWidth: 3, borderColor: ADVENTURE_COLORS.jakeNoseBlack }}>
                         <Text style={{ fontSize: 13, color: '#FFFFFF', fontFamily: 'Nunito', fontWeight: 700, textTransform: 'uppercase', marginBottom: 6, textAlign: 'center' }}>🔥 {label} 🔥</Text>
                         {renderSubContent('#FFFFFF')}
                      </View>
                    );
                  case 'clinicalFeatures':
                    return BmoScreen({ children: renderSubContent() });
                  case 'signs':
                    return BmoScreen({ children: renderSubContent() });
                  case 'symptoms':
                    return BmoScreen({ children: renderSubContent() });
                  case 'diagnosis':
                    return (
                      <View wrap={false} key={bIdx} style={{ marginBottom: 15, padding: 12, backgroundColor: ADVENTURE_COLORS.jakeYellow, borderRadius: 15, borderWidth: 3, borderColor: ADVENTURE_COLORS.jakeNoseBlack }}>
                         <Text style={{ fontSize: 13, color: ADVENTURE_COLORS.text, fontFamily: 'Nunito', fontWeight: 700, textTransform: 'uppercase', marginBottom: 6, textAlign: 'center' }}>{label}</Text>
                         {renderSubContent()}
                      </View>
                    );
                  case 'differentialDiagnosis':
                    return (
                      <View wrap={false} key={bIdx} style={{ marginBottom: 15, padding: 12, borderStyle: 'dashed', borderWidth: 2, borderColor: '#9CA3AF', borderRadius: 8, backgroundColor: '#F9FAFB' }}>
                         <Text style={{ fontSize: 12, color: '#4B5563', fontFamily: 'Nunito', fontWeight: 700, textTransform: 'uppercase', marginBottom: 6, textAlign: 'center' }}>? {label} ?</Text>
                         {renderSubContent('#4B5563')}
                      </View>
                    );
                  case 'complications':
                    return (
                      <View wrap={false} key={bIdx} style={{ marginBottom: 15, padding: 12, backgroundColor: '#4C1D95', borderRadius: 8, borderWidth: 3, borderColor: '#101010' }}>
                         <Text style={{ fontSize: 13, color: '#A78BFA', fontFamily: 'Nunito', fontWeight: 700, textTransform: 'uppercase', marginBottom: 6, textAlign: 'center' }}>! {label} !</Text>
                         {renderSubContent('#DDD6FE')}
                      </View>
                    );
                  case 'management':
                    return PBstyle({ children: renderSubContent() });
                  case 'treatment':
                    return PBstyle({ children: renderSubContent() });
                  case 'traps':
                    return (
                      <View wrap={false} key={bIdx} style={{ marginBottom: 15, padding: 12, backgroundColor: '#101010', borderRadius: 8, borderWidth: 2, borderColor: ADVENTURE_COLORS.marcelineRed }}>
                         <Text style={{ fontSize: 13, color: ADVENTURE_COLORS.marcelineRed, fontFamily: 'Nunito', fontWeight: 700, textTransform: 'uppercase', marginBottom: 6, textAlign: 'center' }}>🦇 {label} 🦇</Text>
                         {renderSubContent('#FFFFFF')}
                      </View>
                    );
                  default:
                    return (
                      <View wrap={false} key={bIdx} style={{ marginBottom: 15 }}>
                        <Text style={{ fontSize: 12, color: '#6B7280', fontFamily: 'Nunito', fontWeight: 700, textTransform: 'uppercase', marginBottom: 4, textAlign: isSubRtl ? 'right' : 'left' }}>{label}</Text>
                        <View style={{ paddingLeft: isSubRtl ? 0 : 10, paddingRight: isSubRtl ? 10 : 0, borderLeftWidth: isSubRtl ? 0 : 2, borderRightWidth: isSubRtl ? 2 : 0, borderColor: '#D1D5DB' }}>
                          {renderSubContent()}
                        </View>
                      </View>
                    );
                }
              }

              case 'heading':`;

code = code.replace("switch (block.type) {\n              case 'heading':", diseaseBlock);

fs.writeFileSync('src/components/themes/PdfExportGameAdventureTime.tsx', code, 'utf-8');
console.log('Update complete');
