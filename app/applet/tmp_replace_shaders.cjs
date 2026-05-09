const fs = require('fs');

const path = 'src/components/FluidEffects.tsx';
let content = fs.readFileSync(path, 'utf8');

const replacement = `'fluid-gold': \`
        void main() {
            vec2 size = vButtonParams.xy;
            float rad = vButtonParams.z;
            float seed = vButtonParams.w;
            vec2 margin = vec2(120.0, 120.0);
            vec2 quadSize = size + margin;
            vec2 p = (vUv - 0.5) * quadSize;
            vec2 bSize = size * 0.5;
            rad = min(rad, min(bSize.x, bSize.y));
            float d = sdRoundRect(p, bSize, rad);
            float t = uTime * 0.8 + seed * 100.0;
            
            float wave = sin(atan(p.y, p.x) * 4.0 + t) * 3.0 + snoise(p * 0.01 + t) * 5.0;
            d += wave;
            
            // Time to time animation: Golden Coin drop
            float coinTime = uTime * 0.7 + seed * 11.0;
            float coinCycle = floor(coinTime / 4.0);
            float phase = fract(coinTime / 4.0);
            float activePhase = phase * 4.0;
            
            float isActive = 1.0 - step(2.0, activePhase);
            
            float dropX = (random(vec2(coinCycle, seed)) - 0.5) * (size.x - rad * 2.0);
            float startY = bSize.y - rad;
            
            float form = smoothstep(0.0, 1.0, activePhase);
            float dropY = startY;
            if (activePhase > 1.0) {
               float fall = activePhase - 1.0;
               dropY -= fall * fall * 200.0;
            }
            
            float coinRadius = 12.0 * min(activePhase, 1.0);
            float dCoin = length(p - vec2(dropX, dropY)) - coinRadius;
            float dCoinRidge = abs(dCoin + 3.0);
            
            d = smin(d, dCoin, 15.0);
            
            float sparkle = pow(snoise(p * 0.1 + t * 2.0), 10.0) * 2.0;
            
            float thick = 3.0;
            float borderD = abs(d) - thick;
            
            if (isActive > 0.0 && length(p - vec2(dropX, dropY)) < coinRadius + 5.0) {
                 borderD = min(borderD, dCoinRidge - 1.0);
            }
            
            float alpha = 1.0 - smoothstep(0.0, 3.0, borderD);
            float glow = exp(-abs(d) * 0.1) * 1.5;
            
            vec3 c1 = vec3(1.0, 0.8, 0.2);
            vec3 c2 = vec3(0.8, 0.4, 0.0);
            vec3 minGold = vec3(1.0, 0.9, 0.5);
            
            vec3 mixColor = mix(c1, c2, snoise(p*0.01 + t)*0.5 + 0.5);
            mixColor += minGold * sparkle;
            
            if (isActive > 0.0 && length(p - vec2(dropX, dropY)) < coinRadius) {
                 mixColor += minGold * 0.5;
            }
            
            if(alpha + glow < 0.01) discard;
            float fillAlpha = (1.0 - smoothstep(0.0, 3.0, d)) * 0.1;

            gl_FragColor = vec4(mixColor, clamp(alpha + glow + fillAlpha, 0.0, 1.0));
        }
  \`,
  'fluid-emerald': \`
        void main() {
            vec2 size = vButtonParams.xy;
            float rad = vButtonParams.z;
            float seed = vButtonParams.w;
            vec2 margin = vec2(120.0, 120.0);
            vec2 quadSize = size + margin;
            vec2 p = (vUv - 0.5) * quadSize;
            vec2 bSize = size * 0.5;
            rad = min(rad, min(bSize.x, bSize.y));
            float d = sdRoundRect(p, bSize, rad);
            float t = uTime * 1.5 + seed * 20.0;
            
            // Bubbling irregular border
            d += snoise(p * 0.04 - vec2(0.0, t*2.0)) * 6.0;
            d += pow(snoise(p * 0.08 + t), 2.0) * 3.0; // small acidic boils
            
            // Large floating toxic bubbles
            float bubbleTime = uTime * 1.2 + seed * 10.0;
            float bPhase = fract(bubbleTime / 2.0);
            float bRad = 8.0 + sin(bPhase * 3.14) * 4.0;
            vec2 bubblePos = vec2( 
                sin(bubbleTime * 0.5) * bSize.x * 0.8,
                -bSize.y + bPhase * (bSize.y * 2.0 + 40.0)
            );
            float dBubble = length(p - bubblePos) - bRad;
            
            d = smin(d, dBubble, 10.0);
            
            float borderD = abs(d) - 3.0;
            float alpha = 1.0 - smoothstep(0.0, 3.0, borderD);
            float glow = exp(-abs(d) * 0.1) * 2.5; // High toxic glow
            
            // Radiation bursts
            float burst = smoothstep(0.9, 1.0, snoise(p * 0.2 - t * 3.0));
            
            vec3 neonGreen = vec3(0.2, 1.0, 0.0);
            vec3 toxicYellow = vec3(0.8, 1.0, 0.0);
            vec3 mixColor = mix(neonGreen, toxicYellow, snoise(p * 0.05 + t)*0.5+0.5);
            mixColor += vec3(1.0, 1.0, 0.5) * burst * 2.0; // white flashes
            
            if(alpha + glow < 0.01) discard;
            float fillAlpha = (1.0 - smoothstep(0.0, 4.0, d)) * 0.2;
            gl_FragColor = vec4(mixColor, clamp(alpha + glow + fillAlpha, 0.0, 1.0));
        }
  \`,
  'fluid-crimson': \`
        void main() {
            vec2 size = vButtonParams.xy;
            float rad = vButtonParams.z;
            float seed = vButtonParams.w;
            vec2 margin = vec2(120.0, 120.0);
            vec2 quadSize = size + margin;
            vec2 p = (vUv - 0.5) * quadSize;
            vec2 bSize = size * 0.5;
            rad = min(rad, min(bSize.x, bSize.y));
            float d = sdRoundRect(p, bSize, rad);
            float t = uTime * 2.0;

            // Blobs on border
            float blob = snoise(p * 0.03 + t * 0.5) * 4.0;
            // Spiky uneven border
            float spike = snoise(p * 0.1 - t) * 2.0;
            d += blob + spike;
            
            // Blood dripping down
            float dripPhase = fract(p.x * 0.02 + sin(p.x * 0.1) * 0.5 - uTime * 0.3 + seed * 2.0);
            float isBottom = step(0.0, -p.y);
            // Drips elongated downwards
            float drip = smoothstep(0.8, 1.0, dripPhase) * 25.0 * isBottom;
            
            d -= drip * smoothstep(0.0, -bSize.y - 40.0, p.y); // Pull distance field down to create drips
            
            // Flowing internal veins
            float vein = snoise(p * vec2(0.1, 0.5) + vec2(0.0, uTime)) * 2.0;
            
            float thick = 2.5;
            float borderD = abs(d) - thick;
            
            float alpha = 1.0 - smoothstep(0.0, 2.5, borderD);
            float glow = exp(-abs(d) * 0.1) * 1.8;
            
            vec3 c1 = vec3(0.9, 0.0, 0.05); // deep red
            vec3 c2 = vec3(0.3, 0.0, 0.0);  // dark blood
            
            vec3 mixColor = mix(c1, c2, sin(t + length(p)*0.01 + vein)*0.5+0.5);
            mixColor += vec3(1.0, 0.0, 0.0) * exp(-abs(borderD)*0.5) * 0.5; // Extra intense red on the inner edge
            
            if(alpha + glow < 0.01) discard;
            float fillAlpha = (1.0 - smoothstep(0.0, 3.0, d)) * 0.15;
            gl_FragColor = vec4(mixColor, clamp(alpha + glow + fillAlpha, 0.0, 1.0));
        }
  \`,
  'fluid-violet': \`
        void main() {
            vec2 size = vButtonParams.xy;
            float rad = vButtonParams.z;
            float seed = vButtonParams.w;
            vec2 margin = vec2(120.0, 120.0);
            vec2 quadSize = size + margin;
            vec2 p = (vUv - 0.5) * quadSize;
            vec2 bSize = size * 0.5;
            rad = min(rad, min(bSize.x, bSize.y));
            float d = sdRoundRect(p, bSize, rad);
            float t = uTime * 0.8 + seed * 30.0;
            
            // Swirling arcane energy
            float angle = atan(p.y, p.x);
            float dist = length(p);
            
            // Layers of magic
            for(float i=1.0; i<=3.0; i++) {
                float a = angle * i + t * (0.5 + i*0.2);
                d += sin(a + dist * 0.05) * 3.0;
            }
            
            // Floating runes (little geometric sparks)
            float runeGrid = snoise(floor(p * 0.2) + t);
            float isRune = smoothstep(0.8, 1.0, abs(runeGrid));
            float runeGlow = isRune * exp(-abs(d) * 0.15) * 2.0;
            
            float borderD = abs(d) - 2.0;
            float alpha = 1.0 - smoothstep(0.0, 2.5, borderD);
            float glow = exp(-abs(d) * 0.12) * 1.5;
            
            vec3 darkPurple = vec3(0.3, 0.0, 0.5);
            vec3 brightPink = vec3(0.9, 0.2, 1.0);
            vec3 runeColor = vec3(0.5, 0.8, 1.0); // Cyan/blue runes
            
            vec3 mixColor = mix(darkPurple, brightPink, sin(dist * 0.02 - t)*0.5+0.5);
            mixColor += runeColor * runeGlow;
            
            if(alpha + glow < 0.01) discard;
            float fillAlpha = (1.0 - smoothstep(0.0, 4.0, d)) * 0.1;
            gl_FragColor = vec4(mixColor, clamp(alpha + glow + fillAlpha, 0.0, 1.0));
        }
  \``;

const regex = /'fluid-gold': `[\s\S]*?`\s*};\s*$/;
const match = content.match(regex);
if (match) {
    content = content.substring(0, match.index) + replacement + '\n};\n';
    fs.writeFileSync(path, content);
    console.log("Success! Updated fluid shaders");
} else {
    console.log("Could not find button shaders replacement location.");
}
