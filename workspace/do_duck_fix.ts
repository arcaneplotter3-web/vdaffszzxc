import * as fs from 'fs';

let code = fs.readFileSync('src/components/themes/PdfExportDuck.tsx', 'utf-8');

const regex = /case 'disease':[\s\S]*?case \('disease_subtype' as any\): \{[\s\S]*?\}\n    \}/;

const replacement = `    case 'disease': {
      const subtypes = (block as any).children || block.blocks || [];
      return (
        <View style={{
          marginVertical: 12,
          padding: 16,
          backgroundColor: '#FFFFFF',
          borderRadius: 24,
          borderWidth: 4,
          borderColor: DUCK_COLORS.yellow,
        }}>
          <View style={{
            backgroundColor: DUCK_COLORS.yellow,
            borderRadius: 20,
            padding: 12,
            marginBottom: 16,
            alignItems: 'center'
          }}>
            <Text style={{ fontSize: 20, color: '#FFFFFF', fontFamily: 'Quicksand', fontWeight: 700, textAlign: 'center', textTransform: 'uppercase' }}>
              {(block as any).title || block.content || "Disease Profile"}
            </Text>
          </View>

          {subtypes.map((subBlock: any, idx: number) => {
            const subtypeKey = matchSubtype(subBlock.subType);
            const label = subBlock.label || subBlock.subType || '';
            const isItemRtl = false; // The DuckRichText will handle it mostly, but let's default to isBlockRtl
            
            const renderChild = () => <DuckBlockRenderer block={subBlock} />;

            switch (subtypeKey) {
              case 'definition':
                return (
                  <View wrap={false} key={idx}>
                    <PondBox style={{ marginBottom: 10 }}>
                      <Text style={{ fontSize: 14, color: '#0369A1', fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5 }}>{label}</Text>
                      {renderChild()}
                    </PondBox>
                  </View>
                );
              case 'classification':
                return (
                  <View wrap={false} key={idx}>
                    <NestBox style={{ marginBottom: 10 }}>
                      <Text style={{ fontSize: 14, color: '#C2410C', fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5 }}>{label}</Text>
                      {renderChild()}
                    </NestBox>
                  </View>
                );
              case 'etiology':
                return (
                  <View wrap={false} key={idx}>
                    <EggBox style={{ marginBottom: 10 }}>
                      <Text style={{ fontSize: 14, color: '#CA8A04', fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5 }}>{label}</Text>
                      {renderChild()}
                    </EggBox>
                  </View>
                );
              case 'riskFactors':
                return (
                  <View wrap={false} key={idx}>
                    <BeakBox style={{ marginBottom: 10 }}>
                      <Text style={{ fontSize: 14, color: '#C2410C', fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5 }}>{label}</Text>
                      {renderChild()}
                    </BeakBox>
                  </View>
                );
              case 'clinicalFeatures':
                return (
                  <View wrap={false} key={idx}>
                    <FeatherBox style={{ marginBottom: 10 }}>
                      <Text style={{ fontSize: 14, color: '#64748B', fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5 }}>{label}</Text>
                      {renderChild()}
                    </FeatherBox>
                  </View>
                );
              case 'signs':
                return (
                  <View wrap={false} key={idx}>
                    <SoftBox bgColor="#E0F2FE" borderColor="#38BDF8" style={{ marginBottom: 10 }}>
                      <Text style={{ fontSize: 14, color: '#0284C7', fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5 }}>{label}</Text>
                      {renderChild()}
                    </SoftBox>
                  </View>
                );
              case 'symptoms':
                return (
                  <View wrap={false} key={idx}>
                    <SoftBox bgColor="#FFEDD5" borderColor="#FB923C" style={{ marginBottom: 10 }}>
                      <Text style={{ fontSize: 14, color: '#C2410C', fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5 }}>{label}</Text>
                      {renderChild()}
                    </SoftBox>
                  </View>
                );
              case 'diagnosis':
                return (
                  <View wrap={false} key={idx}>
                    <PondBox style={{ backgroundColor: '#F0FDF4', borderBottomColor: '#4ADE80', marginBottom: 10 }}>
                      <Text style={{ fontSize: 14, color: '#166534', fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5 }}>{label}</Text>
                      {renderChild()}
                    </PondBox>
                  </View>
                );
              case 'management':
              case 'treatment':
                return (
                  <View wrap={false} key={idx}>
                    <BeakBox style={{ backgroundColor: '#FEF3C7', borderBottomColor: '#F59E0B', marginBottom: 10 }}>
                      <Text style={{ fontSize: 14, color: '#92400E', fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5 }}>{label}</Text>
                      {renderChild()}
                    </BeakBox>
                  </View>
                );
              case 'traps':
              case 'complications':
              case 'differentialDiagnosis':
                return (
                  <View wrap={false} key={idx}>
                    <PondBox style={{ backgroundColor: '#FEF2F2', borderBottomColor: '#F87171', marginBottom: 10 }}>
                      <Text style={{ fontSize: 14, color: '#991B1B', fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5 }}>{label}</Text>
                      {renderChild()}
                    </PondBox>
                  </View>
                );
              default:
                return (
                  <View wrap={false} key={idx}>
                    <SoftBox bgColor="#F8FAFC" borderColor="#94A3B8" style={{ marginBottom: 10 }}>
                      <Text style={{ fontSize: 14, color: '#475569', fontFamily: 'Quicksand', fontWeight: 700, marginBottom: 5 }}>{label}</Text>
                      {renderChild()}
                    </SoftBox>
                  </View>
                );
            }
          })}
        </View>
      );
    }`;

const result = code.replace(regex, replacement);

if (result !== code) {
  fs.writeFileSync('src/components/themes/PdfExportDuck.tsx', result, 'utf-8');
  console.log('Successfully applied replacements');
} else {
  console.log('Regex did not match');
}
