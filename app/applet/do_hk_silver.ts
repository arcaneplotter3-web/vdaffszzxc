import * as fs from 'fs';

const filepath = 'src/components/themes/PdfExportGameHollowKnight.tsx';
let content = fs.readFileSync(filepath, 'utf8');

const regex = /switch \(subtypeKey\) \{[\s\S]*?default:\s*\/\/ generic\s*return \(\s*<View wrap=\{false\} key=\{idx\} style=\{\{ marginBottom: 14 \}\}>\s*<Text style=\{\{ fontSize: 13, color: docColors\.primary, fontFamily: 'Cinzel', fontWeight: 700, marginBottom: 8, opacity: 0\.8 \}\}>— \{label\}<\/Text>\s*\{renderChild\(\)\}\s*<\/View>\s*\);\s*\}/;

const newSwitch = `switch (subtypeKey) {
                case 'definition':
                  // Pale Ore / Pure Theme
                  return (
                    <View wrap={false} key={idx} style={{ marginBottom: 16, padding: 16, position: 'relative', borderTopWidth: 2, borderBottomWidth: 2, borderColor: '#E8EDF2' }}>
                      <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: '#E8EDF2', opacity: 0.05 }} />
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10, justifyContent: 'center' }}>
                        <Svg width="24" height="24" viewBox="0 0 24 24" style={{ marginRight: 8 }}>
                           <Path d="M 12 2 L 15 10 L 23 12 L 15 14 L 12 22 L 9 14 L 1 12 L 9 10 Z" fill="none" stroke="#E8EDF2" strokeWidth="1" />
                           <Circle cx="12" cy="12" r="3" fill="#FFFFFF" />
                        </Svg>
                        <Text style={{ fontSize: 13, color: '#FFFFFF', fontFamily: 'Cinzel', fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase' }}>{label}</Text>
                      </View>
                      <View style={{ paddingHorizontal: 4 }}>
                        {renderChild()}
                      </View>
                    </View>
                  );

                case 'etiology':
                  // Silver Nails/Spikes Theme
                  return (
                    <View wrap={false} key={idx} style={{ marginBottom: 16, padding: 14, position: 'relative' }}>
                      <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, backgroundColor: '#A0AAB5' }} />
                      <View style={{ position: 'absolute', left: 4, top: '20%', bottom: '20%', width: 1, backgroundColor: '#D1D8E0', opacity: 0.5 }} />
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8, paddingLeft: 12 }}>
                        <Svg width="18" height="18" viewBox="0 0 20 20" style={{ marginRight: 8 }}>
                           <Path d="M 10 0 L 14 20 L 10 16 L 6 20 Z" fill="#D1D8E0" />
                        </Svg>
                        <Text style={{ fontSize: 13, color: '#D1D8E0', fontFamily: 'Cinzel', fontWeight: 700 }}>{label}</Text>
                      </View>
                      <View style={{ paddingLeft: 12 }}>{renderChild()}</View>
                    </View>
                  );

                case 'classification':
                  // White Palace Tablet Theme
                  return (
                    <View wrap={false} key={idx} style={{ marginBottom: 16, padding: 16, position: 'relative' }}>
                      <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, borderWidth: 1, borderColor: '#B0B8C1', borderStyle: 'dotted', opacity: 0.6 }} />
                      <View style={{ alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#B0B8C1', paddingBottom: 6, marginBottom: 10, marginHorizontal: 20 }}>
                         <Text style={{ fontSize: 12, color: '#CBD5E1', fontFamily: 'Cinzel', fontWeight: 700, letterSpacing: 3, textTransform: 'uppercase' }}>+ {label} +</Text>
                      </View>
                      <View style={{ paddingHorizontal: 12 }}>{renderChild()}</View>
                    </View>
                  );

                case 'riskFactors':
                  // Shattered Silver Focus Theme
                  return (
                    <View wrap={false} key={idx} style={{ marginBottom: 16, padding: 12, position: 'relative', backgroundColor: 'rgba(232, 237, 242, 0.04)' }}>
                      <View style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 2, backgroundColor: '#8792A1' }} />
                      <View style={{ position: 'absolute', right: 4, top: 0, bottom: 0, width: 1, backgroundColor: '#8792A1', borderStyle: 'dashed' }} />
                      <View style={{ flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', marginBottom: 8, paddingRight: 12 }}>
                        <Text style={{ fontSize: 13, color: '#E8EDF2', fontFamily: 'Cinzel', fontWeight: 700, marginRight: 8, letterSpacing: 1 }}>{label}</Text>
                        <Svg width="16" height="16" viewBox="0 0 20 20">
                          <Path d="M 0 0 L 20 20 M 20 0 L 0 20" stroke="#8792A1" strokeWidth="2" />
                          <Circle cx="10" cy="10" r="3" fill="#FFFFFF" />
                        </Svg>
                      </View>
                      <View style={{ paddingRight: 10 }}>{renderChild()}</View>
                    </View>
                  );

                case 'clinicalFeatures':
                  // Pale King Aura / Crown (Silver/White)
                  return (
                    <View wrap={false} key={idx} style={{ marginBottom: 16, padding: 16, position: 'relative' }}>
                      <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: '#FFFFFF', opacity: 0.05, borderRadius: 8 }} />
                      <View style={{ position: 'absolute', top: 0, left: 0, width: 30, height: 30, borderTopWidth: 1, borderLeftWidth: 1, borderColor: '#FFFFFF', borderTopLeftRadius: 8 }} />
                      <View style={{ position: 'absolute', bottom: 0, right: 0, width: 30, height: 30, borderBottomWidth: 1, borderRightWidth: 1, borderColor: '#FFFFFF', borderBottomRightRadius: 8 }} />
                      
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10, justifyContent: 'center' }}>
                         <Svg width="30" height="15" viewBox="0 0 30 15" style={{ marginRight: 10 }}>
                            <Path d="M 0 15 L 5 0 L 15 10 L 25 0 L 30 15 Z" fill="none" stroke="#E8EDF2" strokeWidth="1" />
                            <Circle cx="15" cy="5" r="2" fill="#FFFFFF" />
                         </Svg>
                         <Text style={{ fontSize: 13, color: '#FFFFFF', fontFamily: 'Cinzel', fontWeight: 700, letterSpacing: 1 }}>{label}</Text>
                      </View>
                      {renderChild()}
                    </View>
                  );

                case 'signs':
                case 'symptoms':
                  const isSigns = subtypeKey === 'signs';
                  // Elegant pale drops
                  return (
                    <View wrap={false} key={idx} style={{ marginBottom: 14, padding: 12, position: 'relative' }}>
                      <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 2, backgroundColor: '#CFD8E3', opacity: 0.5 }} />
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6, paddingLeft: 10 }}>
                         <Svg width="12" height="12" viewBox="0 0 20 20" style={{ marginRight: 6 }}>
                            <Path d={isSigns ? "M 10 0 C 15 10 20 20 10 20 C 0 20 5 10 10 0 Z" : "M 10 0 L 20 10 L 10 20 L 0 10 Z"} fill="none" stroke="#FFFFFF" strokeWidth="1.5" />
                            <Circle cx="10" cy={isSigns ? 13 : 10} r={isSigns ? 2 : 3} fill="#FFFFFF" opacity="0.8" />
                         </Svg>
                         <Text style={{ fontSize: 12, color: '#F1F5F9', fontFamily: 'Cinzel', fontWeight: 700 }}>{label}</Text>
                      </View>
                      <View style={{ paddingLeft: 12 }}>{renderChild()}</View>
                    </View>
                  );

                case 'diagnosis':
                   // Silver Bench / Iron Gates Theme
                  return (
                    <View wrap={false} key={idx} style={{ marginBottom: 16, padding: 16, position: 'relative' }}>
                      <View style={{ position: 'absolute', top: 0, left: '10%', right: '10%', height: 1, backgroundColor: '#94A3B8' }} />
                      <View style={{ position: 'absolute', bottom: 0, left: '10%', right: '10%', height: 1, backgroundColor: '#94A3B8' }} />
                      <View style={{ alignItems: 'center', marginBottom: 12 }}>
                        <Svg width="40" height="15" viewBox="0 0 40 15">
                           <Line x1="0" y1="7" x2="40" y2="7" stroke="#CBD5E1" strokeWidth="1" opacity="0.6" />
                           <Circle cx="20" cy="7" r="4" fill="#FFFFFF" />
                           <Circle cx="20" cy="7" r="1.5" fill="#0A0B10" />
                        </Svg>
                        <Text style={{ fontSize: 13, color: '#E2E8F0', fontFamily: 'Cinzel', fontWeight: 700, marginTop: 4, letterSpacing: 1 }}>{label}</Text>
                      </View>
                      <View style={{ paddingHorizontal: 10 }}>{renderChild()}</View>
                    </View>
                  );

                case 'differentialDiagnosis':
                  // Faint White Web Theme / Dreamcatcher
                  return (
                    <View wrap={false} key={idx} style={{ marginBottom: 16, padding: 14, position: 'relative' }}>
                      <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: 1, backgroundColor: '#E2E8F0', opacity: 0.4 }} />
                      <View style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: 1, backgroundColor: '#E2E8F0', opacity: 0.4 }} />
                      
                      <View style={{ alignItems: 'center', marginBottom: 10 }}>
                         <Svg width="40" height="15" viewBox="0 0 40 15" style={{ opacity: 0.7, marginBottom: 4 }}>
                            <Path d="M 0 0 L 20 15 L 40 0" fill="none" stroke="#FFFFFF" strokeWidth="0.5" />
                            <Path d="M 10 0 L 20 10 L 30 0" fill="none" stroke="#FFFFFF" strokeWidth="0.5" />
                         </Svg>
                         <Text style={{ fontSize: 13, color: '#F1F5F9', fontFamily: 'Cinzel', fontWeight: 700 }}>{label}</Text>
                      </View>
                      <View style={{ paddingHorizontal: 10 }}>{renderChild()}</View>
                    </View>
                  );

                case 'complications':
                  // Silver Thorns / Ruined Vines
                  return (
                    <View wrap={false} key={idx} style={{ marginBottom: 16, padding: 14, position: 'relative', backgroundColor: 'rgba(255, 255, 255, 0.02)' }}>
                      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 4 }}>
                         <Svg width="100%" height="4" viewBox="0 0 100 4" preserveAspectRatio="none">
                            <Path d="M 0 2 Q 10 0 20 2 T 40 2 T 60 2 T 80 2 T 100 2" fill="none" stroke="#94A3B8" strokeWidth="1" opacity="0.6" />
                            <Path d="M 5 2 L 10 0 M 25 2 L 30 4 M 45 2 L 50 0 M 65 2 L 70 4 M 85 2 L 90 0" fill="none" stroke="#FFFFFF" strokeWidth="1" opacity="0.8" />
                         </Svg>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8, paddingLeft: 10 }}>
                         <Text style={{ fontSize: 13, color: '#E8EDF2', fontFamily: 'Cinzel', fontWeight: 700 }}>{label}</Text>
                      </View>
                      <View style={{ paddingHorizontal: 10, paddingBottom: 6 }}>{renderChild()}</View>
                    </View>
                  );

                case 'management':
                  // Silver Notches / Charms
                  return (
                    <View wrap={false} key={idx} style={{ marginBottom: 16, padding: 14, position: 'relative' }}>
                      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, borderWidth: 1, borderColor: '#CBD5E1', opacity: 0.3, borderRadius: 2 }} />
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10, paddingLeft: 4 }}>
                        <Svg width="16" height="16" viewBox="0 0 20 20" style={{ marginRight: 8 }}>
                           <Circle cx="10" cy="10" r="9" fill="none" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.9" />
                           <Circle cx="10" cy="10" r="4" fill="none" stroke="#FFFFFF" strokeWidth="1" />
                           <Circle cx="10" cy="10" r="1" fill="#FFFFFF" />
                        </Svg>
                        <Text style={{ fontSize: 13, color: '#F1F5F9', fontFamily: 'Cinzel', fontWeight: 700, letterSpacing: 1 }}>{label}</Text>
                      </View>
                      <View style={{ paddingLeft: 10 }}>{renderChild()}</View>
                    </View>
                  );

                case 'treatment':
                  // Silver Soul/Focus Container
                  return (
                    <View wrap={false} key={idx} style={{ marginBottom: 16, padding: 16, position: 'relative' }}>
                      <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: '#FFFFFF', opacity: 0.04, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0' }} />
                      <View style={{ alignItems: 'center', marginBottom: 10 }}>
                        <Svg width="20" height="20" viewBox="0 0 20 20" style={{ marginBottom: 4 }}>
                           <Circle cx="10" cy="10" r="8" fill="none" stroke="#FFFFFF" strokeWidth="1" opacity="0.5" />
                           <Path d="M 10 4 L 14 10 L 10 16 L 6 10 Z" fill="#FFFFFF" opacity="0.8" />
                        </Svg>
                        <Text style={{ fontSize: 13, color: '#FFFFFF', fontFamily: 'Cinzel', fontWeight: 700, letterSpacing: 1 }}>{label}</Text>
                      </View>
                      <View style={{ paddingHorizontal: 6 }}>{renderChild()}</View>
                    </View>
                  );

                case 'traps':
                  // Shade / Void Theme but inverted to Silver/Ash
                  return (
                    <View wrap={false} key={idx} style={{ marginBottom: 16, padding: 14, position: 'relative' }}>
                      <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: '#1E293B', opacity: 0.4 }} />
                      <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, backgroundColor: '#94A3B8', opacity: 0.8 }} />
                      
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8, zIndex: 1, paddingLeft: 10 }}>
                        <Svg width="18" height="18" viewBox="0 0 20 20" style={{ marginRight: 8 }}>
                          <Path d="M 10 2 C 16 2 18 10 15 18 C 5 18 2 10 8 2 Z" fill="none" stroke="#FFFFFF" strokeWidth="1" strokeDasharray="1 2" />
                          <Circle cx="7" cy="10" r="1.5" fill="#FFFFFF" />
                          <Circle cx="13" cy="10" r="1.5" fill="#FFFFFF" />
                        </Svg>
                        <Text style={{ fontSize: 13, color: '#FFFFFF', fontFamily: 'Cinzel', fontWeight: 700, letterSpacing: 1 }}>{label}</Text>
                      </View>
                      <View style={{ zIndex: 1, paddingLeft: 10 }}>{renderChild()}</View>
                    </View>
                  );

                default:
                  // generic
                  return (
                    <View wrap={false} key={idx} style={{ marginBottom: 14 }}>
                      <Text style={{ fontSize: 13, color: '#CBD5E1', fontFamily: 'Cinzel', fontWeight: 700, marginBottom: 8, opacity: 0.8 }}>— {label}</Text>
                      {renderChild()}
                    </View>
                  );
              }`;

const match = content.match(regex);
if (match) {
  content = content.replace(regex, newSwitch);
  fs.writeFileSync(filepath, content);
  console.log('Update Complete.');
} else {
  console.log('Regex did not match.');
}
