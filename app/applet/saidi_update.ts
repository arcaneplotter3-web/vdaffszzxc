import * as fs from 'fs';

let code = fs.readFileSync('src/components/themes/PdfExportSaidi.tsx', 'utf-8');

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

const SaidiBlockRenderer`;

code = code.replace('const SaidiBlockRenderer', matchSubtypeBlock);

const diseaseBlock = `switch (block.type) {
    case 'disease': {
      const subtypes = (block as any).children || block.blocks || [];
      return (
        <View style={{
          marginVertical: 15,
          padding: 24,
          backgroundColor: '#ffffff',
          borderRadius: 8,
          borderWidth: 1,
          borderColor: docColors.border,
          borderTopWidth: 6,
          borderTopColor: docColors.main,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.05,
          shadowRadius: 10,
        }}>
          <View wrap={false} style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 20,
            paddingBottom: 15,
            borderBottomWidth: 1,
            borderBottomColor: '#f1f5f9',
            justifyContent: isRtl ? 'flex-end' : 'flex-start',
          }}>
            <Text style={{
              fontSize: 22,
              color: docColors.dark,
              fontFamily: getTitleFontFamily((block as any).title || block.content || "Disease Focus"),
              fontWeight: 700,
              letterSpacing: 0.5,
              textAlign: isRtl ? 'right' : 'left',
              flex: 1,
            }}>
              {(block as any).title || block.content || "Disease Focus"}
            </Text>
            <Svg width="24" height="24" viewBox="0 0 24 24" style={{ marginLeft: isRtl ? 0 : 15, marginRight: isRtl ? 15 : 0 }}>
              <Circle cx="12" cy="12" r="10" fill="none" stroke={docColors.main} strokeWidth="1.5" />
              <Circle cx="12" cy="12" r="6" fill="none" stroke={docColors.light} strokeWidth="1" strokeDasharray="2,2" />
              <Circle cx="12" cy="12" r="2" fill={docColors.dark} />
            </Svg>
          </View>

          {subtypes.map((subBlock: any, idx: number) => {
            const subtypeKey = matchSubtype(subBlock.subType);
            const label = subBlock.label || subBlock.subType || '';
            const subContent = subBlock.content || '';
            const isSubRtl = isArabic(prepareInteractiveSyntax(subContent));

            const renderSubContent = (customColor?: string) => (
              <SaidiRichText 
                text={subContent} 
                baseStyle={{ 
                  fontSize: 11, 
                  color: customColor || '#334155', 
                  fontFamily: 'Inter', 
                  textAlign: isSubRtl ? 'right' : 'left', 
                  lineHeight: 1.7 
                }} 
              />
            );
            
            const renderIcon = (color: string) => (
              <View style={{ width: 6, height: 6, transform: 'rotate(45deg)', backgroundColor: color, marginTop: 4, marginRight: isSubRtl ? 0 : 10, marginLeft: isSubRtl ? 10 : 0 }} />
            );

            const ElegantView = ({ color, bgColor, icon, children }: any) => (
              <View style={{ 
                marginBottom: 16, 
                backgroundColor: bgColor, 
                padding: 16, 
                borderRadius: 4,
                borderLeftWidth: isSubRtl ? 0 : 3,
                borderRightWidth: isSubRtl ? 3 : 0,
                borderColor: color 
              }}>
                <View style={{ 
                  flexDirection: isSubRtl ? 'row-reverse' : 'row', 
                  alignItems: 'flex-start', 
                  marginBottom: 8 
                }}>
                  {icon}
                  <Text style={{ 
                    fontSize: 10, 
                    color: color, 
                    fontFamily: 'Inter', 
                    fontWeight: 700, 
                    textTransform: 'uppercase', 
                    letterSpacing: 1 
                  }}>{label}</Text>
                </View>
                {children}
              </View>
            );

            switch (subtypeKey) {
              case 'definition':
                return (
                  <View key={idx} style={{ marginBottom: 16 }}>
                    <Text style={{ fontSize: 10, color: docColors.main, fontFamily: 'Inter', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8, textAlign: isSubRtl ? 'right' : 'left' }}>{label}</Text>
                    <View style={{ paddingLeft: isSubRtl ? 0 : 12, paddingRight: isSubRtl ? 12 : 0, borderLeftWidth: isSubRtl ? 0 : 2, borderRightWidth: isSubRtl ? 2 : 0, borderColor: docColors.border }}>
                      <SaidiRichText text={subContent} baseStyle={{ fontSize: 13, color: '#0f172a', fontFamily: getTitleFontFamily(subContent), fontWeight: 500, textAlign: isSubRtl ? 'right' : 'left', lineHeight: 1.6 }} />
                    </View>
                  </View>
                );
              case 'classification':
                return <ElegantView key={idx} color={docColors.main} bgColor="#fdfbf7" icon={renderIcon(docColors.main)}>{renderSubContent()}</ElegantView>;
              case 'etiology':
                return <ElegantView key={idx} color="#b45309" bgColor="#fffbeb" icon={renderIcon("#b45309")}>{renderSubContent()}</ElegantView>;
              case 'riskFactors':
                return <ElegantView key={idx} color="#be123c" bgColor="#fff1f2" icon={renderIcon("#be123c")}>{renderSubContent()}</ElegantView>;
              case 'clinicalFeatures':
                return <ElegantView key={idx} color="#0f766e" bgColor="#f0fdfa" icon={renderIcon("#0f766e")}>{renderSubContent()}</ElegantView>;
              case 'signs':
                return <ElegantView key={idx} color="#0369a1" bgColor="#f0f9ff" icon={renderIcon("#0369a1")}>{renderSubContent()}</ElegantView>;
              case 'symptoms':
                return <ElegantView key={idx} color="#6d28d9" bgColor="#f5f3ff" icon={renderIcon("#6d28d9")}>{renderSubContent()}</ElegantView>;
              case 'diagnosis':
                return (
                  <View key={idx} style={{ 
                    marginBottom: 16, 
                    borderWidth: 1, 
                    borderColor: docColors.border, 
                    borderRadius: 8,
                    padding: 16,
                    backgroundColor: '#ffffff'
                  }}>
                     <View style={{ flexDirection: isSubRtl ? 'row-reverse' : 'row', alignItems: 'center', marginBottom: 12, borderBottomWidth: 1, borderBottomColor: '#f1f5f9', paddingBottom: 8 }}>
                       <Text style={{ fontSize: 11, color: docColors.dark, fontFamily: 'Inter', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, textAlign: isSubRtl ? 'right' : 'left' }}>{label}</Text>
                     </View>
                     {renderSubContent()}
                  </View>
                );
              case 'differentialDiagnosis':
                return (
                  <View key={idx} style={{ marginBottom: 16, padding: 16, backgroundColor: '#f8fafc', borderRadius: 4, borderWidth: 1, borderColor: '#e2e8f0', borderStyle: 'dashed' }}>
                    <Text style={{ fontSize: 10, color: '#475569', fontFamily: 'Inter', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8, textAlign: 'center' }}>:: {label} ::</Text>
                    {renderSubContent()}
                  </View>
                );
              case 'complications':
                return <ElegantView key={idx} color="#9f1239" bgColor="#fff1f2" icon={<Svg width="12" height="12" viewBox="0 0 24 24" style={{ marginRight: isSubRtl ? 0 : 8, marginLeft: isSubRtl ? 8 : 0, marginTop: 1 }}><Path d="M12 2L1 21H23L12 2ZM12 16C11.45 16 11 15.55 11 15V10C11 9.45 11.45 9 12 9C12.55 9 13 9.45 13 10V15C13 15.55 12.55 16 12 16ZM13 19H11V17H13V19Z" fill="#9f1239" /></Svg>}>{renderSubContent()}</ElegantView>;
              case 'management':
                return <ElegantView key={idx} color="#1d4ed8" bgColor="#eff6ff" icon={renderIcon("#1d4ed8")}>{renderSubContent()}</ElegantView>;
              case 'treatment':
                return <ElegantView key={idx} color="#15803d" bgColor="#f0fdf4" icon={renderIcon("#15803d")}>{renderSubContent()}</ElegantView>;
              case 'traps':
                return (
                  <View key={idx} style={{ marginBottom: 16, padding: 16, backgroundColor: docColors.main, borderRadius: 4 }}>
                     <View style={{ flexDirection: isSubRtl ? 'row-reverse' : 'row', alignItems: 'center', marginBottom: 8 }}>
                       <Svg width="14" height="14" viewBox="0 0 24 24" style={{ marginRight: isSubRtl ? 0 : 8, marginLeft: isSubRtl ? 8 : 0 }}>
                         <Path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM13 17H11V15H13V17ZM13 13H11V7H13V13Z" fill="#ffffff" />
                       </Svg>
                       <Text style={{ fontSize: 10, color: '#ffffff', fontFamily: 'Inter', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>{label}</Text>
                     </View>
                     {renderSubContent('#ffffff')}
                  </View>
                );
              default:
                return (
                  <View key={idx} style={{ marginBottom: 16 }}>
                    <Text style={{ fontSize: 10, color: docColors.dark, fontFamily: 'Inter', fontWeight: 700, marginBottom: 4, textAlign: isSubRtl ? 'right' : 'left' }}>{label}</Text>
                    {renderSubContent()}
                  </View>
                );
            }
          })}
        </View>
      );
    }

    case ('disease_subtype' as any): {
      const subtypeKey = matchSubtype(block.subType);
      const label = (block as any).label || block.subType || '';
      const subContent = block.content || '';
      const isSubRtl = isArabic(prepareInteractiveSyntax(subContent));

      const renderSubContent = (customColor?: string) => (
        <SaidiRichText 
          text={subContent} 
          baseStyle={{ 
            fontSize: 11, 
            color: customColor || '#334155', 
            fontFamily: 'Inter', 
            textAlign: isSubRtl ? 'right' : 'left', 
            lineHeight: 1.7 
          }} 
        />
      );
      
      const renderIcon = (color: string) => (
        <View style={{ width: 6, height: 6, transform: 'rotate(45deg)', backgroundColor: color, marginTop: 4, marginRight: isSubRtl ? 0 : 10, marginLeft: isSubRtl ? 10 : 0 }} />
      );

      const ElegantView = ({ color, bgColor, icon, children }: any) => (
        <View style={{ 
          marginBottom: 16, 
          backgroundColor: bgColor, 
          padding: 16, 
          borderRadius: 4,
          borderLeftWidth: isSubRtl ? 0 : 3,
          borderRightWidth: isSubRtl ? 3 : 0,
          borderColor: color 
        }}>
          <View style={{ 
            flexDirection: isSubRtl ? 'row-reverse' : 'row', 
            alignItems: 'flex-start', 
            marginBottom: 8 
          }}>
            {icon}
            <Text style={{ 
              fontSize: 10, 
              color: color, 
              fontFamily: 'Inter', 
              fontWeight: 700, 
              textTransform: 'uppercase', 
              letterSpacing: 1 
            }}>{label}</Text>
          </View>
          {children}
        </View>
      );

      switch (subtypeKey) {
        case 'definition':
          return (
            <View key={bIdx} style={{ marginBottom: 16 }}>
              <Text style={{ fontSize: 10, color: docColors.main, fontFamily: 'Inter', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8, textAlign: isSubRtl ? 'right' : 'left' }}>{label}</Text>
              <View style={{ paddingLeft: isSubRtl ? 0 : 12, paddingRight: isSubRtl ? 12 : 0, borderLeftWidth: isSubRtl ? 0 : 2, borderRightWidth: isSubRtl ? 2 : 0, borderColor: docColors.border }}>
                <SaidiRichText text={subContent} baseStyle={{ fontSize: 13, color: '#0f172a', fontFamily: getTitleFontFamily(subContent), fontWeight: 500, textAlign: isSubRtl ? 'right' : 'left', lineHeight: 1.6 }} />
              </View>
            </View>
          );
        case 'classification':
          return <ElegantView key={bIdx} color={docColors.main} bgColor="#fdfbf7" icon={renderIcon(docColors.main)}>{renderSubContent()}</ElegantView>;
        case 'etiology':
          return <ElegantView key={bIdx} color="#b45309" bgColor="#fffbeb" icon={renderIcon("#b45309")}>{renderSubContent()}</ElegantView>;
        case 'riskFactors':
          return <ElegantView key={bIdx} color="#be123c" bgColor="#fff1f2" icon={renderIcon("#be123c")}>{renderSubContent()}</ElegantView>;
        case 'clinicalFeatures':
          return <ElegantView key={bIdx} color="#0f766e" bgColor="#f0fdfa" icon={renderIcon("#0f766e")}>{renderSubContent()}</ElegantView>;
        case 'signs':
          return <ElegantView key={bIdx} color="#0369a1" bgColor="#f0f9ff" icon={renderIcon("#0369a1")}>{renderSubContent()}</ElegantView>;
        case 'symptoms':
          return <ElegantView key={bIdx} color="#6d28d9" bgColor="#f5f3ff" icon={renderIcon("#6d28d9")}>{renderSubContent()}</ElegantView>;
        case 'diagnosis':
          return (
            <View key={bIdx} style={{ 
              marginBottom: 16, 
              borderWidth: 1, 
              borderColor: docColors.border, 
              borderRadius: 8,
              padding: 16,
              backgroundColor: '#ffffff'
            }}>
               <View style={{ flexDirection: isSubRtl ? 'row-reverse' : 'row', alignItems: 'center', marginBottom: 12, borderBottomWidth: 1, borderBottomColor: '#f1f5f9', paddingBottom: 8 }}>
                 <Text style={{ fontSize: 11, color: docColors.dark, fontFamily: 'Inter', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, textAlign: isSubRtl ? 'right' : 'left' }}>{label}</Text>
               </View>
               {renderSubContent()}
            </View>
          );
        case 'differentialDiagnosis':
          return (
            <View key={bIdx} style={{ marginBottom: 16, padding: 16, backgroundColor: '#f8fafc', borderRadius: 4, borderWidth: 1, borderColor: '#e2e8f0', borderStyle: 'dashed' }}>
              <Text style={{ fontSize: 10, color: '#475569', fontFamily: 'Inter', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8, textAlign: 'center' }}>:: {label} ::</Text>
              {renderSubContent()}
            </View>
          );
        case 'complications':
          return <ElegantView key={bIdx} color="#9f1239" bgColor="#fff1f2" icon={<Svg width="12" height="12" viewBox="0 0 24 24" style={{ marginRight: isSubRtl ? 0 : 8, marginLeft: isSubRtl ? 8 : 0, marginTop: 1 }}><Path d="M12 2L1 21H23L12 2ZM12 16C11.45 16 11 15.55 11 15V10C11 9.45 11.45 9 12 9C12.55 9 13 15.55 12.55 16 12 16ZM13 19H11V17H13V19Z" fill="#9f1239" /></Svg>}>{renderSubContent()}</ElegantView>;
        case 'management':
          return <ElegantView key={bIdx} color="#1d4ed8" bgColor="#eff6ff" icon={renderIcon("#1d4ed8")}>{renderSubContent()}</ElegantView>;
        case 'treatment':
          return <ElegantView key={bIdx} color="#15803d" bgColor="#f0fdf4" icon={renderIcon("#15803d")}>{renderSubContent()}</ElegantView>;
        case 'traps':
          return (
            <View key={bIdx} style={{ marginBottom: 16, padding: 16, backgroundColor: docColors.main, borderRadius: 4 }}>
               <View style={{ flexDirection: isSubRtl ? 'row-reverse' : 'row', alignItems: 'center', marginBottom: 8 }}>
                 <Svg width="14" height="14" viewBox="0 0 24 24" style={{ marginRight: isSubRtl ? 0 : 8, marginLeft: isSubRtl ? 8 : 0 }}>
                   <Path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM13 17H11V15H13V17ZM13 13H11V7H13V13Z" fill="#ffffff" />
                 </Svg>
                 <Text style={{ fontSize: 10, color: '#ffffff', fontFamily: 'Inter', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>{label}</Text>
               </View>
               {renderSubContent('#ffffff')}
            </View>
          );
        default:
          return (
            <View key={bIdx} style={{ marginBottom: 16 }}>
              <Text style={{ fontSize: 10, color: docColors.dark, fontFamily: 'Inter', fontWeight: 700, marginBottom: 4, textAlign: isSubRtl ? 'right' : 'left' }}>{label}</Text>
              {renderSubContent()}
            </View>
          );
      }
    }

    case 'heading':`;

code = code.replace("switch (block.type) {\n    case 'heading':", diseaseBlock);

fs.writeFileSync('src/components/themes/PdfExportSaidi.tsx', code, 'utf-8');
console.log('Update complete');
