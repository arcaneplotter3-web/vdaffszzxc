const fs = require('fs');

let code = fs.readFileSync('/app/applet/src/components/themes/PdfExportUndertale.tsx', 'utf-8');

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

const UndertaleBackground`;

code = code.replace('const UndertaleBackground', matchSubtypeBlock);

const diseaseBlock = `switch (block.type) {
              case 'disease': {
                const subtypes = (block as any).children || block.blocks || [];
                return (
                  <View key={bIdx} style={{
                    marginVertical: 15,
                    padding: 16,
                    backgroundColor: UNDERTALE_COLORS.black,
                    borderWidth: 4,
                    borderColor: UNDERTALE_COLORS.white,
                  }}>
                    <View style={{
                      borderBottomWidth: 4,
                      borderBottomColor: UNDERTALE_COLORS.white,
                      paddingBottom: 10,
                      marginBottom: 16,
                      flexDirection: isBlockRtl ? 'row-reverse' : 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <View style={{ marginRight: isBlockRtl ? 0 : 10, marginLeft: isBlockRtl ? 10 : 0 }}>
                        <SaveStar />
                      </View>
                      <Text style={{ fontSize: 18, color: UNDERTALE_COLORS.yellow, fontFamily: 'PressStart2P', textAlign: 'center', textTransform: 'uppercase' }}>
                        {(block as any).title || block.content || "Target Analysis"}
                      </Text>
                       <View style={{ marginLeft: isBlockRtl ? 0 : 10, marginRight: isBlockRtl ? 10 : 0 }}>
                        <SaveStar />
                      </View>
                    </View>

                    {subtypes.map((subBlock: any, idx: number) => {
                      const subtypeKey = matchSubtype(subBlock.subType);
                      const label = subBlock.label || subBlock.subType || '';
                      const subContent = subBlock.content || '';
                      const isSubRtl = isArabic(prepareInteractiveSyntax(subContent));

                      const renderSubContent = () => (
                        <UndertaleRichText 
                          text={subContent} 
                          baseStyle={{ 
                            fontSize: 14, 
                            color: UNDERTALE_COLORS.white, 
                            fontFamily: 'DotGothic16', 
                            textAlign: isSubRtl ? 'right' : 'left', 
                            lineHeight: 1.6 
                          }} 
                        />
                      );
                      
                      const uiStyle = (color: string, bgColor: string, icon: any) => (
                        <View wrap={false} key={idx} style={{ 
                          marginBottom: 15, 
                          borderWidth: 2, 
                          borderColor: color, 
                          backgroundColor: bgColor, 
                          padding: 12 
                        }}>
                          <View style={{ 
                            flexDirection: isSubRtl ? 'row-reverse' : 'row', 
                            alignItems: 'center', 
                            marginBottom: 8,
                            borderBottomWidth: 1,
                            borderBottomColor: color,
                            paddingBottom: 4
                          }}>
                            {icon}
                            <Text style={{ 
                              fontSize: 12, 
                              color: color, 
                              fontFamily: 'PressStart2P', 
                              marginLeft: isSubRtl ? 0 : 10,
                              marginRight: isSubRtl ? 10 : 0, 
                              textTransform: 'uppercase'
                            }}>{label}</Text>
                          </View>
                          {renderSubContent()}
                        </View>
                      );

                      switch (subtypeKey) {
                        case 'definition':
                          return uiStyle(UNDERTALE_COLORS.white, '#111111', <Rect width={8} height={8} fill={UNDERTALE_COLORS.white} />);
                        case 'classification':
                          return uiStyle(UNDERTALE_COLORS.blue, '#050515', <Rect width={8} height={8} fill={UNDERTALE_COLORS.blue} />);
                        case 'etiology':
                          return uiStyle(UNDERTALE_COLORS.orange, '#1a1005', <UndertaleHeart color={UNDERTALE_COLORS.orange} />);
                        case 'riskFactors':
                          return uiStyle(UNDERTALE_COLORS.red, '#1a0505', <Text style={{fontSize:10, color:UNDERTALE_COLORS.red, fontFamily:'PressStart2P'}}>!</Text>);
                        case 'clinicalFeatures':
                          return uiStyle(UNDERTALE_COLORS.green, '#051a05', <Rect width={8} height={8} fill={UNDERTALE_COLORS.green} />);
                        case 'signs':
                          return uiStyle('#00FFCC', '#001a1a', <Rect width={8} height={8} fill={'#00FFCC'} />); 
                        case 'symptoms':
                          return uiStyle('#FF00FF', '#1a001a', <Rect width={8} height={8} fill={'#FF00FF'} />); 
                        case 'diagnosis':
                          return (
                            <View wrap={false} key={idx} style={{ marginBottom: 15, padding: 12, borderLeftWidth: 4, borderLeftColor: UNDERTALE_COLORS.yellow, borderRightWidth: 4, borderRightColor: UNDERTALE_COLORS.yellow, backgroundColor: '#111100' }}>
                               <Text style={{ fontSize: 12, color: UNDERTALE_COLORS.yellow, fontFamily: 'PressStart2P', marginBottom: 8, textAlign: isSubRtl ? 'right' : 'left' }}>{\`* [ \${label} ]\`}</Text>
                               {renderSubContent()}
                            </View>
                          );
                        case 'differentialDiagnosis':
                          return uiStyle('#AAAAAA', '#111111', <Text style={{fontSize:10, color:'#AAAAAA', fontFamily:'PressStart2P'}}>?</Text>);
                        case 'complications':
                          return (
                            <View wrap={false} key={idx} style={{ marginBottom: 15, padding: 12, borderWidth: 4, borderColor: UNDERTALE_COLORS.red, backgroundColor: '#000000', borderStyle: 'dashed' }}>
                               <Text style={{ fontSize: 12, color: UNDERTALE_COLORS.red, fontFamily: 'PressStart2P', marginBottom: 8, textAlign: 'center' }}>{\`!!! \${label} !!!\`}</Text>
                               {renderSubContent()}
                            </View>
                          );
                        case 'management':
                          return uiStyle('#5555FF', '#050511', <Rect width={8} height={8} fill={'#5555FF'} />);
                        case 'treatment':
                          return uiStyle('#55FF55', '#051105', <UndertaleHeart color={'#55FF55'} />);
                        case 'traps':
                          return (
                            <View wrap={false} key={idx} style={{ marginBottom: 15, padding: 12, backgroundColor: UNDERTALE_COLORS.orange, borderWidth: 2, borderColor: UNDERTALE_COLORS.white }}>
                               <Text style={{ fontSize: 12, color: UNDERTALE_COLORS.black, fontFamily: 'PressStart2P', marginBottom: 8, textAlign: isSubRtl ? 'right' : 'left' }}>{label}</Text>
                               <UndertaleRichText text={subContent} baseStyle={{ fontSize: 14, color: UNDERTALE_COLORS.black, fontFamily: 'DotGothic16', textAlign: isSubRtl ? 'right' : 'left', lineHeight: 1.6 }} />
                            </View>
                          );
                        default:
                          return (
                            <View wrap={false} key={idx} style={{ marginBottom: 15, paddingLeft: 12, borderLeftWidth: 4, borderLeftColor: UNDERTALE_COLORS.white }}>
                              <Text style={{ fontSize: 12, color: '#888', fontFamily: 'PressStart2P', marginBottom: 4, textAlign: isSubRtl ? 'right' : 'left' }}>{label}</Text>
                              {renderSubContent()}
                            </View>
                          );
                      }
                    })}
                  </View>
                );
              }

              case 'heading':`;

code = code.replace("switch (block.type) {\n              case 'heading':", diseaseBlock);

fs.writeFileSync('/app/applet/src/components/themes/PdfExportUndertale.tsx', code, 'utf-8');
console.log('Update complete');
