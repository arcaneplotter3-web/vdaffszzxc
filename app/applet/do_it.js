import fs from 'fs';

let content = fs.readFileSync('./src/components/themes/PdfExportTADC.tsx', 'utf8');

const rendererCode = `
const renderTadcDiseaseSubtype = (subtype: string, children: React.ReactNode, isBlockRtl: boolean) => {
  const label = subtype.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase());
  switch (subtype) {
    case 'definition':
      return (
        <BubbleBox borderColor={TADC_COLORS.blue} style={{ marginBottom: 10 }}>
          <Text style={{ fontSize: 16, color: TADC_COLORS.blue, fontFamily: 'Bangers', marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{label}</Text>
          {children}
        </BubbleBox>
      );
    case 'classification':
      return (
        <TadcBox boxColor={TADC_COLORS.green} shadowColor={TADC_COLORS.purple} style={{ backgroundColor: '#FFFFFF', marginBottom: 10 }}>
          <Text style={{ fontSize: 16, color: TADC_COLORS.green, fontFamily: 'Bangers', marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{label}</Text>
          {children}
        </TadcBox>
      );
    case 'etiology':
      return (
        <TicketBox boxColor={TADC_COLORS.checkerLight} borderColor={TADC_COLORS.blue} style={{ marginBottom: 10 }}>
          <Text style={{ fontSize: 16, color: TADC_COLORS.black, fontFamily: 'Bangers', marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{label}</Text>
          {children}
        </TicketBox>
      );
    case 'riskFactors':
      return (
        <CurtainBox style={{ marginBottom: 10 }}>
          <Text style={{ fontSize: 16, color: TADC_COLORS.red, fontFamily: 'Bangers', marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{"⚠️ " + label}</Text>
          {children}
        </CurtainBox>
      );
    case 'clinicalFeatures':
      return (
        <MagicCardBox cardColor={TADC_COLORS.purple} innerBorderColor={TADC_COLORS.yellow} style={{ marginBottom: 10 }}>
          <Text style={{ fontSize: 16, color: TADC_COLORS.purple, fontFamily: 'Bangers', marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{label}</Text>
          {children}
        </MagicCardBox>
      );
    case 'signs':
      return (
        <BubbleBox borderColor={TADC_COLORS.purple} style={{ marginBottom: 10 }}>
          <Text style={{ fontSize: 16, color: TADC_COLORS.purple, fontFamily: 'Bangers', marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{label}</Text>
          {children}
        </BubbleBox>
      );
    case 'symptoms':
      return (
        <BubbleBox borderColor={TADC_COLORS.red} style={{ marginBottom: 10 }}>
          <Text style={{ fontSize: 16, color: TADC_COLORS.red, fontFamily: 'Bangers', marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{label}</Text>
          {children}
        </BubbleBox>
      );
    case 'diagnosis':
      return (
        <TadcBox boxColor={TADC_COLORS.purple} shadowColor={TADC_COLORS.green} style={{ backgroundColor: '#FFFFFF', marginBottom: 10 }}>
          <Text style={{ fontSize: 16, color: TADC_COLORS.purple, fontFamily: 'Bangers', marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{label}</Text>
          {children}
        </TadcBox>
      );
    case 'differentialDiagnosis':
      return (
        <TicketBox boxColor={TADC_COLORS.yellow} borderColor={TADC_COLORS.green} style={{ marginBottom: 10 }}>
          <Text style={{ fontSize: 16, color: TADC_COLORS.green, fontFamily: 'Bangers', marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{label}</Text>
          {children}
        </TicketBox>
      );
    case 'complications':
      return (
        <TicketBox boxColor={TADC_COLORS.red} borderColor={TADC_COLORS.black} style={{ marginBottom: 10 }}>
          <Text style={{ fontSize: 16, color: TADC_COLORS.white, fontFamily: 'Bangers', marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{label}</Text>
          <View style={{ backgroundColor: '#fff', padding: 5, borderRadius: 5, borderWidth: 2, borderColor: '#000' }}>
            {children}
          </View>
        </TicketBox>
      );
    case 'management':
      return (
        <CurtainBox style={{ marginBottom: 10 }}>
          <Text style={{ fontSize: 16, color: TADC_COLORS.blue, fontFamily: 'Bangers', marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{label}</Text>
          {children}
        </CurtainBox>
      );
    case 'treatment':
      return (
        <MagicCardBox cardColor={TADC_COLORS.green} innerBorderColor={TADC_COLORS.red} style={{ marginBottom: 10 }}>
          <Text style={{ fontSize: 16, color: TADC_COLORS.green, fontFamily: 'Bangers', marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{label}</Text>
          {children}
        </MagicCardBox>
      );
    case 'traps':
      return (
        <TadcBox boxColor={TADC_COLORS.yellow} shadowColor={TADC_COLORS.black} style={{ backgroundColor: TADC_COLORS.red, marginBottom: 10 }}>
          <Text style={{ fontSize: 18, color: TADC_COLORS.white, fontFamily: 'Bangers', marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{"⚠️ " + label + " ⚠️"}</Text>
          <View style={{ backgroundColor: '#fff', padding: 5, borderRadius: 5, borderWidth: 2, borderColor: TADC_COLORS.black, borderStyle: 'dashed' }}>
             {children}
          </View>
        </TadcBox>
      );
    default:
      return (
        <TadcBox boxColor={TADC_COLORS.black} shadowColor={TADC_COLORS.checkerDark} style={{ backgroundColor: '#FFFFFF', marginBottom: 10 }}>
          <Text style={{ fontSize: 16, color: TADC_COLORS.black, fontFamily: 'Bangers', marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>{label}</Text>
          {children}
        </TadcBox>
      );
  }
}

const TadcBlockRenderer: React.FC<{ block: PdfBlock }> = ({ block }) => {
  const content = block.content || '';
  const isBlockRtl = isArabic(prepareInteractiveSyntax(content));

  const renderContent = () => {
    switch (block.type) {
      case 'disease':
        return (
          <View style={{
            marginVertical: 12,
            borderWidth: 5,
            borderColor: TADC_COLORS.black,
            borderRadius: 15,
            backgroundColor: '#ffffff',
            overflow: 'hidden'
          }}>
            {block.title && (
              <View style={{ backgroundColor: TADC_COLORS.black, padding: 12 }}>
                <Text style={{ fontSize: 24, fontFamily: 'Bangers', color: TADC_COLORS.white, textAlign: isArabic(block.title) ? 'right' : 'left' }}>
                  {block.title}
                </Text>
              </View>
            )}
            <View style={{ padding: 15, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {block.content && (
                <View style={{ marginBottom: 4 }}>
                   <TadcRichText text={block.content} baseStyle={{ fontSize: 13, fontFamily: getBodyFontFamily(block.content), color: TADC_COLORS.black, lineHeight: 1.5, textAlign: isArabic(prepareInteractiveSyntax(block.content)) ? 'right' : 'left' }} />
                </View>
              )}
              {block.children?.map((child, idx) => (
                <View key={idx} style={{ marginBottom: 4 }}>
                  <TadcBlockRenderer block={child} />
                </View>
              ))}
            </View>
          </View>
        );

      case 'heading':
      case 'subheading':
        return (
          <View style={{ marginTop: 20, marginBottom: 10, alignSelf: isBlockRtl ? 'flex-end' : 'flex-start' }}>
            <Text style={{
              fontSize: block.type === 'heading' ? 24 : 20,
              color: block.type === 'heading' ? TADC_COLORS.purple : TADC_COLORS.blue,
              fontFamily: getTitleFontFamily(content),
              textAlign: isBlockRtl ? 'right' : 'left',
            }}>{content}</Text>
            {block.type === 'heading' ? <View style={{ height: 4, backgroundColor: TADC_COLORS.yellow, width: '100%', marginTop: 2 }} /> : []}
          </View>
        );

      case 'subtitle':
        return (
          <Text style={{ fontSize: 16, color: TADC_COLORS.red, fontFamily: getTitleFontFamily(content), marginTop: 10, marginBottom: 8, textAlign: isBlockRtl ? 'right' : 'left' }}>
            {content}
          </Text>
        );

      case 'image':
        return (
          <View style={{ marginVertical: 15, alignItems: 'center' }}>
            <View style={{
              borderWidth: 5,
              borderColor: TADC_COLORS.yellow,
              borderRadius: 20,
              padding: 5,
              backgroundColor: TADC_COLORS.white,
              transform: 'rotate(1deg)'
            }}>
              <Image src={block.content} style={{ width: '100%', maxHeight: 300, objectFit: 'contain', borderRadius: 15 }} />
              <Text style={{ textAlign: 'center', marginTop: 10, fontFamily: 'Bangers', fontSize: 16, color: TADC_COLORS.red }}>
                {block.imageCaption || 'A WACKY PICTURE!'}
              </Text>
            </View>
          </View>
        );

      case 'dialogue':
        return (
          <BubbleBox>
            <Text style={{ fontSize: 13, fontFamily: getBodyFontFamily(content), color: TADC_COLORS.black, textAlign: isBlockRtl ? 'right' : 'left', lineHeight: 1.5 }}>
              <TadcRichText text={content} baseStyle={{}} />
            </Text>
          </BubbleBox>
        );

      case 'summary':
      case 'high_yield':
        return (
          <TicketBox boxColor={TADC_COLORS.yellow} borderColor={TADC_COLORS.red}>
            <Text style={{ fontSize: 18, color: TADC_COLORS.red, fontFamily: 'Bangers', marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>
              {block.type === 'summary' ? '~ SUMMARY ~' : '!!! IMPORTANT !!!'}
            </Text>
            <TadcRichText text={content} baseStyle={{ fontSize: 13, color: TADC_COLORS.black, textAlign: isBlockRtl ? 'right' : 'left', lineHeight: 1.5 }} />
          </TicketBox>
        );

      case 'quote':
        return (
          <View style={{ marginVertical: 15, paddingHorizontal: 20 }}>
            <Text style={{ fontSize: 40, color: TADC_COLORS.purple, fontFamily: 'Bangers', top: -10, left: 0 }}>"</Text>
            <Text style={{ fontSize: 16, color: TADC_COLORS.black, fontFamily: getTitleFontFamily(content), paddingLeft: 20, paddingRight: 20, textAlign: isBlockRtl ? 'right' : 'left' }}>
              <TadcRichText text={content} baseStyle={{}} />
            </Text>
            <Text style={{ fontSize: 40, color: TADC_COLORS.purple, fontFamily: 'Bangers', bottom: -20, right: 0 }}>"</Text>
          </View>
        );

      case 'vocabulary':
        return (
          <MagicCardBox>
            <Text style={{ fontSize: 16, color: TADC_COLORS.purple, fontFamily: getTitleFontFamily(block.term || ''), marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>
              {block.term || 'TERM'}
            </Text>
            <View style={{ height: 2, backgroundColor: TADC_COLORS.checkerDark, marginBottom: 5 }} />
            <TadcRichText text={block.definition || content} baseStyle={{ fontSize: 13, color: TADC_COLORS.black, textAlign: isBlockRtl ? 'right' : 'left', lineHeight: 1.5 }} />
          </MagicCardBox>
        );

      case 'flashcard':
        return (
          <FlashcardFlipBox 
            front={block.front || block.term || content || 'Front'}
            back={block.back || block.definition || 'Back'}
            isBlockRtl={isBlockRtl}
          />
        );

      case 'list':
        return (
          <View style={{ marginVertical: 10, paddingLeft: isBlockRtl ? 0 : 15, paddingRight: isBlockRtl ? 15 : 0 }}>
            {(block.items || content.split('\\n')).map((item: string, i: number) => (
              <View key={i} style={{ flexDirection: isBlockRtl ? 'row-reverse' : 'row', marginBottom: 6, alignItems: 'flex-start' }}>
                <Text style={{ fontSize: 14, color: TADC_COLORS.yellow, fontFamily: 'Bangers', marginRight: isBlockRtl ? 0 : 8, marginLeft: isBlockRtl ? 8 : 0, marginTop: 2 }}>★</Text>
                <Text style={{ flex: 1, fontSize: 13, fontFamily: getBodyFontFamily(item), color: TADC_COLORS.black, textAlign: isBlockRtl ? 'right' : 'left', lineHeight: 1.5 }}>
                  <TadcRichText text={item} baseStyle={{}} />
                </Text>
              </View>
            ))}
          </View>
        );

      case 'step':
        return (
          <View style={{ marginVertical: 10 }}>
            {(block.items || content.split('\\n')).map((item: string, i: number) => (
              <View key={i} style={{ flexDirection: isBlockRtl ? 'row-reverse' : 'row', marginBottom: 10, alignItems: 'center' }}>
                <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: TADC_COLORS.blue, justifyContent: 'center', alignItems: 'center', marginRight: isBlockRtl ? 0 : 10, marginLeft: isBlockRtl ? 10 : 0 }}>
                  <Text style={{ color: TADC_COLORS.white, fontFamily: 'Bangers', fontSize: 14 }}>{i + 1}</Text>
                </View>
                <View style={{ flex: 1, backgroundColor: '#FFFFFF', padding: 10, borderRadius: 10, borderWidth: 2, borderColor: TADC_COLORS.blue, borderStyle: 'dashed' }}>
                  <Text style={{ fontSize: 13, fontFamily: getBodyFontFamily(item), color: TADC_COLORS.black, textAlign: isBlockRtl ? 'right' : 'left' }}>
                    <TadcRichText text={item} baseStyle={{}} />
                  </Text>
                </View>
              </View>
            ))}
          </View>
        );

      case 'code':
        return (
          <View style={{ marginVertical: 12, backgroundColor: TADC_COLORS.black, padding: 15, borderRadius: 10, borderWidth: 3, borderColor: TADC_COLORS.green }}>
            <Text style={{ color: TADC_COLORS.green, fontFamily: 'Courier', fontSize: 12, lineHeight: 1.5 }}>
              {content}
            </Text>
          </View>
        );

      case 'horizontal_rule':
        return (
          <View style={{ marginVertical: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
            {Array.from({ length: 9 }).map((_, i) => (
              <Circle key={i} cx={0} cy={0} r={4} fill={i % 2 === 0 ? TADC_COLORS.red : TADC_COLORS.yellow} />
            ))}
          </View>
        );

      case 'table':
        try {
          const parseRow = (line: string) => line.split('|').filter((cell: string) => cell.trim().length > 0).map((cell: string) => cell.trim());
          const lines = content.split('\\n').filter((l: string) => l.trim().startsWith('|'));
          if (lines.length >= 3) {
            const header = parseRow(lines[0]);
            const rows = lines.slice(2).map(parseRow);
            const isTableRtl = isArabic(prepareInteractiveSyntax(lines[0]));
            return (
              <View style={{ marginVertical: 12 }}>
                <View style={{ flexDirection: isTableRtl ? 'row-reverse' : 'row', borderBottomWidth: 3, borderBottomColor: TADC_COLORS.black, paddingBottom: 6, marginBottom: 6 }}>
                  {header.map((v: string, i: number) => (
                    <View key={i} style={{ flex: 1, padding: 4 }}>
                      <Text style={{ fontSize: 13, fontFamily: getTitleFontFamily(v), color: TADC_COLORS.blue, fontWeight: 700, textAlign: isTableRtl ? 'right' : 'left' }}>
                        <TadcRichText text={v} baseStyle={{}} />
                      </Text>
                    </View>
                  ))}
                </View>
                {rows.map((row: string[], rI: number) => (
                  <View key={rI} style={{ flexDirection: isTableRtl ? 'row-reverse' : 'row', borderBottomWidth: 1, borderBottomColor: TADC_COLORS.checkerDark, borderStyle: 'dashed', paddingBottom: 4, marginBottom: 4 }}>
                    {row.map((val: string, cI: number) => (
                      <View key={cI} style={{ flex: 1, padding: 4 }}>
                         <Text style={{ fontSize: 12, fontFamily: getBodyFontFamily(val), color: TADC_COLORS.black, textAlign: isTableRtl ? 'right' : 'left' }}>
                           <TadcRichText text={val} baseStyle={{}} />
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
             <TadcRichText text={content} baseStyle={{ fontSize: 13, fontFamily: getTitleFontFamily(content), color: TADC_COLORS.black, lineHeight: 1.5, textAlign: isBlockRtl ? 'right' : 'left' }} />
          </View>
        );

      case 'example':
      case 'explanation':
      case 'note':
      case 'warning':
      case 'tip':
      case 'clinical_correlation':
        let boxColor = TADC_COLORS.blue;
        let shadowColor = TADC_COLORS.red;
        let label = 'NOTICE';
        
        if (block.type === 'example') { boxColor = TADC_COLORS.green; shadowColor = TADC_COLORS.purple; label = 'EXAMPLE!'; }
        else if (block.type === 'explanation') { boxColor = TADC_COLORS.blue; shadowColor = TADC_COLORS.yellow; label = 'EXPLANATION!'; }
        else if (block.type === 'note' || block.type === 'clinical_correlation') { boxColor = TADC_COLORS.yellow; shadowColor = TADC_COLORS.red; label = 'HEY LISTEN!'; }
        else if (block.type === 'warning') { boxColor = TADC_COLORS.red; shadowColor = TADC_COLORS.black; label = 'DANGER!'; }
        else if (block.type === 'tip') { boxColor = TADC_COLORS.purple; shadowColor = TADC_COLORS.green; label = 'PRO-TIP!'; }

        return (
          <View wrap={false} style={{ marginVertical: 12 }}>
            <TadcBox boxColor={boxColor} shadowColor={shadowColor} style={{ backgroundColor: '#FFFFFF' }}>
              <Text style={{ fontSize: 16, color: boxColor, fontFamily: 'Bangers', marginBottom: 5, textAlign: isBlockRtl ? 'right' : 'left' }}>
                {label}
              </Text>
              <TadcRichText text={content} baseStyle={{ fontSize: 13, color: TADC_COLORS.black, textAlign: isBlockRtl ? 'right' : 'left' }} />
            </TadcBox>
          </View>
        );

      case 'bento':
      case 'expandable':
      case 'reveal':
      case 'container':
        return (
          <View style={{ marginVertical: 15, padding: 10, borderWidth: 3, borderColor: TADC_COLORS.black, borderStyle: 'dashed', borderRadius: 10 }}>
             {(block.blocks || []).map((subBlock: any, sIdx: number) => (
               <View key={sIdx} style={{ marginBottom: 5 }}>
                 <TadcRichText text={subBlock.content || ''} baseStyle={{ fontSize: 13, color: TADC_COLORS.black, lineHeight: 1.5, fontFamily: getBodyFontFamily(subBlock.content || ''), textAlign: isArabic(prepareInteractiveSyntax(subBlock.content || '')) ? 'right' : 'left' }} />
               </View>
             ))}
          </View>
        );

      default:
        // Paragraph and fallback
        return (
          <View style={{ marginBottom: 12 }}>
             <TadcRichText text={content} baseStyle={{ 
               fontSize: 13, 
               fontFamily: getBodyFontFamily(content), 
               color: TADC_COLORS.black,
               lineHeight: 1.5,
               textAlign: isBlockRtl ? 'right' : 'left' 
             }} />
          </View>
        );
    }
  };

  const diseaseSubtypes = [
    'definition', 'etiology', 'classification', 'riskFactors', 'clinicalFeatures', 
    'signs', 'symptoms', 'diagnosis', 'differentialDiagnosis', 'complications', 
    'management', 'treatment', 'traps'
  ];

  let matchedSubType = block.subType;
  if (block.subType) {
    const normalized = block.subType.toLowerCase().replace(/[^a-z0-9]/g, '');
    const found = diseaseSubtypes.find(s => s.toLowerCase().replace(/[^a-z0-9]/g, '') === normalized);
    if (found) {
      matchedSubType = found;
    } else {
      if (normalized.includes('trap')) matchedSubType = 'traps';
      else if (normalized.includes('clinical')) matchedSubType = 'clinicalFeatures';
      else if (normalized.includes('differential')) matchedSubType = 'differentialDiagnosis';
      else if (normalized.includes('overview') || normalized.includes('definition')) matchedSubType = 'definition';
      else if (normalized.includes('risk')) matchedSubType = 'riskFactors';
      else if (normalized.includes('symptom')) matchedSubType = 'symptoms';
      else if (normalized.includes('sign')) matchedSubType = 'signs';
      else if (normalized.includes('manage') || normalized.includes('treat')) matchedSubType = 'management';
      else if (normalized.includes('complic')) matchedSubType = 'complications';
      else if (normalized.includes('diagnos')) matchedSubType = 'diagnosis';
      else if (normalized.includes('etiolog')) matchedSubType = 'etiology';
      else if (normalized.includes('classif')) matchedSubType = 'classification';
    }
  }

  if (matchedSubType && diseaseSubtypes.includes(matchedSubType)) {
    return renderTadcDiseaseSubtype(matchedSubType, renderContent(), isBlockRtl);
  }

  return renderContent();
};
`;

const startIndex = content.indexOf('export const ReactPdfOutputTADC');
content = content.slice(0, startIndex) + rendererCode + '\n' + content.slice(startIndex);

const firstPart = content.substring(0, content.indexOf('{doc.blocks.map((block, bIdx) => {'));
const mapStartString = '{doc.blocks.map((block, bIdx) => {';
const mapEndString = '          })}';
const mapEndIndex = content.indexOf(mapEndString, content.indexOf(mapStartString)) + mapEndString.length;

const replacement = '{doc.blocks.map((block, bIdx) => <TadcBlockRenderer key={bIdx} block={block} />)}';

const finalContent = firstPart + replacement + content.substring(mapEndIndex);

fs.writeFileSync('src/components/themes/PdfExportTADC.tsx', finalContent);

console.log('Script executed');
