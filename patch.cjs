const fs = require('fs');

let content = fs.readFileSync('src/components/FluidEffects.tsx', 'utf8');

// remove edgeFade logic
content = content.replace(/vec2 distToEdge = quadSize \* 0\.5 - abs\(p\);\s*float edgeFade = smoothstep\(0\.0, 30\.0, min\(distToEdge\.x, distToEdge\.y\)\);\s*finalAlpha \*= edgeFade;/g, '');
content = content.replace(/vec2 distToEdge = quadSize \* 0\.5 - abs\(p\);\s*float edgeFade = smoothstep\(0\.0, 30\.0, min\(distToEdge\.x, distToEdge\.y\)\);\s*float finalAlpha = \(alpha \+ glow\) \* edgeFade;/g, 'float finalAlpha = clamp(alpha + glow, 0.0, 1.0);');
content = content.replace(/fillAlpha \*= edgeFade;/g, '');
content = content.replace(/(\* [0-9.]+) \* edgeFade;/g, '$1;');

// fix gl_FragColor
content = content.replace(/gl_FragColor = vec4\(([^,]+), clamp\(finalAlpha \+ fillAlpha, 0\.0, 1\.0\)\);/g, 'float outA = clamp(finalAlpha + fillAlpha, 0.0, 1.0);\n            gl_FragColor = vec4($1 * outA, outA);');

fs.writeFileSync('src/components/FluidEffects.tsx', content);
