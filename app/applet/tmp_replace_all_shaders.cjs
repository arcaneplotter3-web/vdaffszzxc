const fs = require('fs');

let content = fs.readFileSync('src/components/FluidEffects.tsx', 'utf8');

// The replacement scale logic:
const scaleLogic = `            rad = min(rad, min(bSize.x, bSize.y));
            float scale = clamp(min(size.x, size.y) / 50.0, 0.6, 5.0);`;

// specific replacements per shader for safe application
const reps = [
  // fluid-blue
  {
    from: `rad = min(rad, min(bSize.x, bSize.y));\n            \n            float d = sdRoundRect(p, bSize, rad);`,
    to:   `rad = min(rad, min(bSize.x, bSize.y));\n            float scale = clamp(min(size.x, size.y) / 50.0, 0.6, 5.0);\n            float d = sdRoundRect(p, bSize, rad);`
  },
  {
    from: `float thickness = 2.5;\n            float borderD = abs(d) - thickness;`,
    to:   `float thickness = 2.5 * scale;\n            float borderD = abs(d) - thickness;`
  },
  {
    from: `float alpha = 1.0 - smoothstep(0.0, 2.0, borderD);\n            float glow = exp(-abs(d) * 0.12) * 0.8;`,
    to:   `float alpha = 1.0 - smoothstep(0.0, 2.0 * scale, borderD);\n            float glow = exp(-abs(d) * (0.12 / scale)) * 0.8 * scale;`
  },
  // fluid-neon
  {
    from: `rad = min(rad, min(bSize.x, bSize.y));\n            \n            float d = sdRoundRect(p, bSize, rad);`,
    to:   `rad = min(rad, min(bSize.x, bSize.y));\n            float scale = clamp(min(size.x, size.y) / 50.0, 0.6, 5.0);\n            float d = sdRoundRect(p, bSize, rad);`
  },
  {
    from: `float thickness = 1.5;\n            float borderD = abs(d) - thickness;`,
    to:   `float thickness = 1.5 * scale;\n            float borderD = abs(d) - thickness;`
  },
  {
    from: `float alpha = 1.0 - smoothstep(0.0, 2.0, borderD);\n            float glow = exp(-abs(d) * 0.15) * (0.8 + 1.2 * pulse);`,
    to:   `float alpha = 1.0 - smoothstep(0.0, 2.0 * scale, borderD);\n            float glow = exp(-abs(d) * (0.15 / scale)) * (0.8 + 1.2 * pulse) * scale;`
  },
  {
    from: `float boltGlow = exp(-abs(dSegment) * 0.25) * 3.0 * zapActive;`,
    to:   `float boltGlow = exp(-abs(dSegment) * (0.25 / scale)) * 3.0 * scale * zapActive;`
  },
  // fluid-dark
  {
    from: `float thickness = 2.5;\n            float borderD = abs(d) - thickness;`,
    to:   `float thickness = 2.5 * scale;\n            float borderD = abs(d) - thickness;`
  },
  {
    from: `float alpha = 1.0 - smoothstep(0.0, 2.5, borderD);\n            float glow = exp(-abs(d) * 0.08) * 0.8 + exp(-abs(d) * 0.02) * 0.4;`,
    to:   `float alpha = 1.0 - smoothstep(0.0, 2.5 * scale, borderD);\n            float glow = exp(-abs(d) * (0.08 / scale)) * 0.8 * scale + exp(-abs(d) * (0.02 / scale)) * 0.4 * scale;`
  },
  // fluid-gold
  {
    from: `rad = min(rad, min(bSize.x, bSize.y));\n            float d = sdRoundRect(p, bSize, rad);`,
    to:   `rad = min(rad, min(bSize.x, bSize.y));\n            float scale = clamp(min(size.x, size.y) / 50.0, 0.6, 5.0);\n            float d = sdRoundRect(p, bSize, rad);`
  },
  {
    from: `float thick = 3.0;\n            float borderD = abs(d) - thick;\n            \n            if (isActive > 0.0 && length(p - vec2(dropX, dropY)) < coinRadius + 5.0) {\n                 borderD = min(borderD, dCoinRidge - 1.0);\n            }\n            \n            float alpha = 1.0 - smoothstep(0.0, 3.0, borderD);\n            float glow = exp(-abs(d) * 0.1) * 1.5;`,
    to:   `float thick = 3.0 * scale;\n            float borderD = abs(d) - thick;\n            \n            if (isActive > 0.0 && length(p - vec2(dropX, dropY)) < coinRadius + 5.0) {\n                 borderD = min(borderD, dCoinRidge - 1.0 * scale);\n            }\n            \n            float alpha = 1.0 - smoothstep(0.0, 3.0 * scale, borderD);\n            float glow = exp(-abs(d) * (0.1 / scale)) * 1.5 * scale;`
  },
  // fluid-emerald
  {
    from: `float borderD = abs(d) - 3.0;\n            float alpha = 1.0 - smoothstep(0.0, 3.0, borderD);\n            float glow = exp(-abs(d) * 0.1) * 2.5;`,
    to:   `float borderD = abs(d) - 3.0 * scale;\n            float alpha = 1.0 - smoothstep(0.0, 3.0 * scale, borderD);\n            float glow = exp(-abs(d) * (0.1 / scale)) * 2.5 * scale;`
  },
  // fluid-crimson
  {
    from: `float thick = 2.5;\n            float borderD = abs(d) - thick;\n            \n            float alpha = 1.0 - smoothstep(0.0, 2.5, borderD);\n            float glow = exp(-abs(d) * 0.1) * 1.8;`,
    to:   `float thick = 2.5 * scale;\n            float borderD = abs(d) - thick;\n            \n            float alpha = 1.0 - smoothstep(0.0, 2.5 * scale, borderD);\n            float glow = exp(-abs(d) * (0.1 / scale)) * 1.8 * scale;`
  },
  {
    from: `mixColor += vec3(1.0, 0.0, 0.0) * exp(-abs(borderD)*0.5) * 0.5;`,
    to:   `mixColor += vec3(1.0, 0.0, 0.0) * exp(-abs(borderD)*(0.5 / scale)) * 0.5 * scale;`
  },
  // fluid-violet
  {
    from: `float borderD = abs(d) - 2.0;\n            float alpha = 1.0 - smoothstep(0.0, 2.5, borderD);\n            float glow = exp(-abs(d) * 0.12) * 1.5;`,
    to:   `float borderD = abs(d) - 2.0 * scale;\n            float alpha = 1.0 - smoothstep(0.0, 2.5 * scale, borderD);\n            float glow = exp(-abs(d) * (0.12 / scale)) * 1.5 * scale;`
  }
];

let modified = content;
reps.forEach(rep => {
    modified = modified.replace(rep.from, rep.to);
});

fs.writeFileSync('src/components/FluidEffects.tsx', modified);
console.log('done replacing');
