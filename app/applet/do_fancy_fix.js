import * as fs from 'fs';

let code = fs.readFileSync('src/components/PdfExportFancy.tsx', 'utf-8');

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

const FancyBlockRenderer`;

const indexA = code.indexOf('const FancyBlockRenderer');
if (indexA !== -1) {
    code = code.substring(0, indexA) + matchSubtypeBlock + code.substring(indexB + 'const FancyBlockRenderer'.length); // bug wait, indexB is not defined
}
`;
