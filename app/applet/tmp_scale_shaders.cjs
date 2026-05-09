const fs = require('fs');

let content = fs.readFileSync('src/components/FluidEffects.tsx', 'utf8');

// Find the buttonShaders object block
const startIdx = content.indexOf('const buttonShaders: Record<string, string> = {');
if (startIdx === -1) {
    console.log('buttonShaders not found');
    process.exit(1);
}

// Extract the content up to that point
let preContent = content.substring(0, startIdx);
let remainingContent = content.substring(startIdx);

// We replace each shader body logic.
const shaders = [
    'fluid-blue',
    'fluid-neon',
    'fluid-dark',
    'fluid-gold',
    'fluid-emerald',
    'fluid-crimson',
    'fluid-violet'
];

let outContent = remainingContent;

for (let shaderName of shaders) {
    const keyStr = `'${shaderName}': \``;
    const sIdx = outContent.indexOf(keyStr);
    if (sIdx === -1) continue;
    
    let eIdx = outContent.indexOf('\`', sIdx + keyStr.length);
    let shaderBody = outContent.substring(sIdx + keyStr.length, eIdx);
    
    // Check if hasn't been scaled
    if (!shaderBody.includes('float scale =')) {
        shaderBody = shaderBody.replace(/rad = min\(rad, min\(bSize\.x, bSize\.y\)\);/g, 
            'rad = min(rad, min(bSize.x, bSize.y));\n            float scale = clamp(min(size.x, size.y) / 50.0, 0.7, 5.0);');
        
        // General thickness and borderD replacements
        shaderBody = shaderBody.replace(/float thick(ness)?\s*=\s*([0-9.]+);/g, 'float thick$1 = $2 * scale;');
        
        // emerald specifically: `float borderD = abs(d) - 3.0;`
        shaderBody = shaderBody.replace(/float borderD = abs\(d\) - 3\.0;/g, 'float borderD = abs(d) - (3.0 * scale);');
        // violet specifically: `float borderD = abs(d) - 2.0;`
        shaderBody = shaderBody.replace(/float borderD = abs\(d\) - 2\.0;/g, 'float borderD = abs(d) - (2.0 * scale);');
        
        // smoothstep with borderD: `smoothstep(0.0, 2.0, borderD)`
        shaderBody = shaderBody.replace(/smoothstep\(0\.0,\s*([0-9.]+),\s*borderD\)/g, 'smoothstep(0.0, ($1) * scale, borderD)');
        
        // Glow expansions
        // exp(-abs(d) * N) * M
        // => exp(-abs(d) * (N / scale)) * (M * scale)
        shaderBody = shaderBody.replace(/exp\(-abs\(d\)\s*\*\s*([0-9.]+)\)\s*\*\s*([0-9.]+(?:\s*\+\s*[0-9.]+\s*\*\s*[a-zA-Z]+)?)/g, 'exp(-abs(d) * ($1 / scale)) * ($2 * scale)');
        // Wait, for fluid-neon: `exp(-abs(d) * 0.15) * (0.8 + 1.2 * pulse)` is captured?
        shaderBody = shaderBody.replace(/exp\(-abs\(d\)\s*\*\s*([0-9.]+)\)\s*\*\s*\(([^\)]+)\)/g, 'exp(-abs(d) * ($1 / scale)) * (($2) * scale)');
        shaderBody = shaderBody.replace(/exp\(-abs\(dSegment\)\s*\*\s*([0-9.]+)\)\s*\*\s*([0-9.]+)\s*\*\s*zapActive/g, 'exp(-abs(dSegment) * ($1 / scale)) * (($2) * scale) * zapActive');
        
        // fix any leftover exp * scalar 
        shaderBody = shaderBody.replace(/exp\(-abs\(d\)\s*\*\s*([0-9.]+)\)\s*\*\s*([0-9.]+);/g, 'exp(-abs(d) * ($1 / scale)) * ($2 * scale);');
    }
    
    outContent = outContent.substring(0, sIdx + keyStr.length) + shaderBody + outContent.substring(eIdx);
}

fs.writeFileSync('src/components/FluidEffects.tsx', preContent + outContent);
console.log('Success');
