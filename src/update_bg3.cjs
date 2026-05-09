const fs = require('fs');

let code = fs.readFileSync('src/components/PdfExportFancy.tsx', 'utf-8');

const coverTarget = `<Rect x="0" y="0" width="595" height="842" fill={tColors.dark} />
            
            {/* Dense Geometric Grid System Layer */}
            {Array.from({ length: 80 }).map((_, i) => (
              <Line key={\`grid-h-\${i}\`} x1="0" y1={i * 10.525} x2="595" y2={i * 10.525} stroke={tColors.light} strokeWidth={i % 5 === 0 ? "0.6" : "0.2"} opacity={i % 5 === 0 ? "0.15" : "0.05"} />
            ))}
            {Array.from({ length: 56 }).map((_, i) => (
              <Line key={\`grid-v-\${i}\`} x1={i * 10.625} y1="0" x2={i * 10.625} y2="842" stroke={tColors.light} strokeWidth={i % 5 === 0 ? "0.6" : "0.2"} opacity={i % 5 === 0 ? "0.15" : "0.05"} />
            ))}

            {/* Organic Fluid & Abstract Blobs Layer */}
            <Path d="M-100,500 C150,200 300,800 750,400 L750,900 L-100,900 Z" fill={tColors.main} opacity="0.3" />
            <Path d="M-50,600 C200,450 400,900 850,550 L850,950 L-50,950 Z" fill={tColors.main} opacity="0.5" />
            <Path d="M-150,200 C150,50 400,300 700,-50 L700,-150 L-150,-150 Z" fill={tColors.main} opacity="0.2" />
            <Path d="M400,842 C350,600 500,400 650,200 L750,200 L750,842 Z" fill={tColors.light} opacity="0.05" />

            {/* Angular & Architectural Intersections */}
            <Path d="M0,842 L350,450 L0,450 Z" fill={tColors.light} opacity="0.04" />
            <Path d="M595,0 L250,450 L595,450 Z" fill={tColors.main} opacity="0.15" />
            <Path d="M0,0 L250,0 L150,150 Z" fill={tColors.main} opacity="0.2" />
            <Path d="M595,842 L400,842 L500,700 Z" fill={tColors.main} opacity="0.2" />

            {/* Complex Circular Constellations Layer */}
            <Circle cx="450" cy="150" r="280" fill={tColors.bgLight} opacity="0.03" />
            <Circle cx="450" cy="150" r="278" stroke={tColors.light} strokeWidth="2" opacity="0.1" fill="none" />
            <Circle cx="450" cy="150" r="180" stroke={tColors.light} strokeWidth="1" opacity="0.2" strokeDasharray="10,5,2,5" fill="none" />
            <Circle cx="450" cy="150" r="120" stroke={tColors.bgLight} strokeWidth="0.5" opacity="0.3" strokeDasharray="4,4" fill="none" />
            <Circle cx="450" cy="150" r="60" fill={tColors.light} opacity="0.05" />

            <Circle cx="100" cy="350" r="150" fill={tColors.light} opacity="0.04" />
            <Circle cx="100" cy="350" r="148" stroke={tColors.light} strokeWidth="1" opacity="0.15" fill="none" />
            <Circle cx="100" cy="350" r="90" stroke={tColors.light} strokeWidth="0.75" opacity="0.25" strokeDasharray="6,6" fill="none" />
            <Circle cx="100" cy="350" r="40" stroke={tColors.light} strokeWidth="0.5" opacity="0.4" strokeDasharray="2,4" fill="none" />
            
            <Circle cx="500" cy="650" r="120" stroke={tColors.light} strokeWidth="1.5" opacity="0.1" fill="none" />
            <Circle cx="500" cy="650" r="100" stroke={tColors.light} strokeWidth="0.5" opacity="0.25" fill="none" />
            <Circle cx="500" cy="650" r="80" stroke={tColors.main} strokeWidth="1" opacity="0.4" strokeDasharray="1,6" fill="none" />
            <Circle cx="500" cy="650" r="20" fill={tColors.light} opacity="0.15" />

            {/* Tech/Schematic Linear Structures Layer */}
            <Line x1="80" y1="0" x2="80" y2="842" stroke={tColors.light} strokeWidth="1.5" opacity="0.25" />
            <Line x1="95" y1="0" x2="95" y2="842" stroke={tColors.light} strokeWidth="0.5" opacity="0.1" />
            <Line x1="110" y1="0" x2="110" y2="842" stroke={tColors.light} strokeWidth="0.25" opacity="0.05" />
            <Line x1="115" y1="0" x2="115" y2="842" stroke={tColors.light} strokeWidth="0.25" opacity="0.05" strokeDasharray="5,10" />
            
            <Line x1="0" y1="650" x2="595" y2="650" stroke={tColors.light} strokeWidth="1.5" opacity="0.15" />
            <Line x1="0" y1="665" x2="595" y2="665" stroke={tColors.light} strokeWidth="0.5" opacity="0.08" />
            
            <Line x1="0" y1="200" x2="150" y2="200" stroke={tColors.light} strokeWidth="1" opacity="0.2" />
            <Line x1="150" y1="200" x2="200" y2="250" stroke={tColors.light} strokeWidth="1" opacity="0.2" />
            <Line x1="200" y1="250" x2="595" y2="250" stroke={tColors.light} strokeWidth="1" opacity="0.2" />

            {/* Dense Data Scatter (Crosses, Dots, Nodes) */}
            {Array.from({ length: 15 }).map((_, i) => (
              <Path 
                key={\`cross-top-\${i}\`} 
                d={\`M \${50 + i * 40} \${100 + (Math.sin(i) * 50)} L \${60 + i * 40} \${100 + (Math.sin(i) * 50)} M \${55 + i * 40} \${95 + (Math.sin(i) * 50)} L \${55 + i * 40} \${105 + (Math.sin(i) * 50)}\`} 
                stroke={tColors.light} 
                strokeWidth="0.75" 
                opacity="0.25" 
              />
            ))}
            {Array.from({ length: 25 }).map((_, i) => (
              <Circle 
                key={\`dot-scatter-\${i}\`}
                cx={150 + Math.cos(i * 1.5) * 300}
                cy={500 + Math.sin(i * 0.8) * 300}
                r="1.5"
                fill={tColors.light}
                opacity={(i % 3 === 0) ? "0.6" : "0.2"}
              />
            ))}

            {/* Hatching / Blueprint Shading Block */}
            {Array.from({ length: 25 }).map((_, i) => (
              <Line key={\`hatch-cov-\${i}\`} x1={520 + i * 4} y1="720" x2={470 + i * 4} y2="770" stroke={tColors.light} strokeWidth="0.5" opacity="0.15" />
            ))}
            {Array.from({ length: 25 }).map((_, i) => (
              <Line key={\`hatch-cov2-\${i}\`} x1={50 + i * 4} y1="70" x2={0 + i * 4} y2="120" stroke={tColors.main} strokeWidth="0.5" opacity="0.3" />
            ))}

            {/* Large Floating Interface Elements (Abstract Nodes) */}
            <Rect x="480" y="320" width="40" height="40" fill="none" stroke={tColors.light} strokeWidth="0.5" opacity="0.2" />
            <Rect x="485" y="325" width="30" height="30" fill="none" stroke={tColors.light} strokeWidth="0.5" opacity="0.2" />
            <Rect x="490" y="330" width="20" height="20" fill={tColors.light} opacity="0.05" />
            
            <Rect x="90" y="550" width="60" height="15" fill={tColors.main} opacity="0.2" />
            <Rect x="90" y="570" width="40" height="5" fill={tColors.light} opacity="0.1" />

            {/* Concentric Frame Edges */}
            <Rect x="20" y="20" width="555" height="802" fill="none" stroke={tColors.light} strokeWidth="0.5" opacity="0.1" />
            <Rect x="30" y="30" width="535" height="782" fill="none" stroke={tColors.light} strokeWidth="1" opacity="0.1" />`;

const contentTarget = `<Rect x="0" y="0" width="595" height="842" fill="#ffffff" />
            
            {/* Fine Blueprint Grid */}
            {Array.from({ length: 80 }).map((_, i) => (
              <Line key={\`pg-grid-h-\${i}\`} x1="0" y1={i * 10.525} x2="595" y2={i * 10.525} stroke={tColors.light} strokeWidth="0.25" opacity="0.2" />
            ))}
            {Array.from({ length: 56 }).map((_, i) => (
              <Line key={\`pg-grid-v-\${i}\`} x1={i * 10.625} y1="0" x2={i * 10.625} y2="842" stroke={tColors.light} strokeWidth="0.25" opacity="0.2" />
            ))}

            {/* Subtle Diagonal Cut & Corner Graphics */}
            <Path d="M0,842 L200,642 L0,642 Z" fill={tColors.main} opacity="0.02" />
            <Path d="M595,0 L395,200 L595,200 Z" fill={tColors.main} opacity="0.02" />
            
            <Circle cx="595" cy="0" r="150" fill={tColors.main} fillOpacity="0.02" stroke={tColors.main} strokeWidth="0.5" opacity="0.1" />
            <Circle cx="595" cy="0" r="120" fill="none" stroke={tColors.main} strokeWidth="0.5" opacity="0.1" strokeDasharray="4,4" />
            
            <Circle cx="0" cy="842" r="200" fill={tColors.main} fillOpacity="0.02" stroke={tColors.main} strokeWidth="0.5" opacity="0.08" />
            <Circle cx="0" cy="842" r="180" fill="none" stroke={tColors.main} strokeWidth="1" opacity="0.05" strokeDasharray="1,8" />

            {/* Margin Lines */}
            <Line x1="40" y1="0" x2="40" y2="842" stroke={tColors.light} strokeWidth="0.5" opacity="0.5" />
            <Line x1="45" y1="0" x2="45" y2="842" stroke={tColors.light} strokeWidth="0.2" opacity="0.3" />
            <Line x1="555" y1="0" x2="555" y2="842" stroke={tColors.light} strokeWidth="0.2" opacity="0.3" />
            
            {/* Small nodes in margins */}
            {Array.from({ length: 15 }).map((_, i) => (
              <Circle key={\`margin-node-\${i}\`} cx="42.5" cy={100 + i * 50} r="1" fill={tColors.main} opacity="0.3" />
            ))}`;

const coverReplacement = `<Rect x="0" y="0" width="595" height="842" fill={tColors.dark} />
            
            {/* Extremely Dense Geometric System Layer */}
            {Array.from({ length: 120 }).map((_, i) => (
              <Line key={\`grid-h-\${i}\`} x1="0" y1={i * 7.016} x2="595" y2={i * 7.016} stroke={tColors.light} strokeWidth={i % 10 === 0 ? "0.8" : "0.15"} opacity={i % 10 === 0 ? "0.15" : "0.06"} />
            ))}
            {Array.from({ length: 85 }).map((_, i) => (
              <Line key={\`grid-v-\${i}\`} x1={i * 7.0} y1="0" x2={i * 7.0} y2="842" stroke={tColors.light} strokeWidth={i % 10 === 0 ? "0.8" : "0.15"} opacity={i % 10 === 0 ? "0.15" : "0.06"} />
            ))}
            
            {/* Diagonal Hatching in specific areas */}
            {Array.from({ length: 60 }).map((_, i) => (
              <Line key={\`diag-1-\${i}\`} x1={-200 + i * 15} y1="0" x2={i * 15} y2="200" stroke={tColors.main} strokeWidth="0.5" opacity="0.15" />
            ))}
            {Array.from({ length: 80 }).map((_, i) => (
              <Line key={\`diag-2-\${i}\`} x1={400 + i * 10} y1="842" x2={200 + i * 10} y2="642" stroke={tColors.main} strokeWidth="0.25" opacity="0.2" />
            ))}

            {/* Expansive Abstract Blobs - Accent Colors */}
            <Path d="M-100,600 C100,200 350,900 800,300 L800,950 L-100,950 Z" fill={tColors.main} opacity="0.35" />
            <Path d="M-50,700 C250,500 500,950 900,450 L900,1050 L-50,1050 Z" fill={tColors.main} opacity="0.5" />
            <Path d="M-200,100 C150,-50 450,400 750,-100 L750,-250 L-200,-250 Z" fill={tColors.main} opacity="0.25" />
            <Path d="M300,842 C200,500 600,300 750,100 L850,100 L850,842 Z" fill={tColors.light} opacity="0.04" />
            
            <Circle cx="100" cy="800" r="400" fill={tColors.main} opacity="0.1" />
            <Circle cx="500" cy="50" r="300" fill={tColors.main} opacity="0.1" />

            {/* Architectural & Constructivist Shapes */}
            <Path d="M0,842 L400,400 L0,400 Z" fill={tColors.light} opacity="0.03" />
            <Path d="M595,0 L200,400 L595,400 Z" fill={tColors.main} opacity="0.2" />
            <Path d="M0,0 L300,0 L150,200 Z" fill={tColors.main} opacity="0.25" />
            <Path d="M595,842 L300,842 L450,650 Z" fill={tColors.main} opacity="0.3" />
            
            <Polygon points="100,100 150,50 200,100 150,150" fill={tColors.main} opacity="0.3" />
            <Polygon points="450,700 500,650 550,700 500,750" fill="none" stroke={tColors.light} strokeWidth="1" opacity="0.3" />

            {/* Intense Circular Radar & Orbital Rings */}
            <Circle cx="450" cy="150" r="320" fill={tColors.bgLight} opacity="0.02" />
            <Circle cx="450" cy="150" r="318" stroke={tColors.light} strokeWidth="1.5" opacity="0.1" fill="none" />
            <Circle cx="450" cy="150" r="240" stroke={tColors.main} strokeWidth="0.5" opacity="0.4" strokeDasharray="3,3" fill="none" />
            <Circle cx="450" cy="150" r="180" stroke={tColors.light} strokeWidth="1" opacity="0.2" strokeDasharray="15,5,2,5" fill="none" />
            <Circle cx="450" cy="150" r="130" stroke={tColors.main} strokeWidth="2" opacity="0.25" strokeDasharray="1,12" fill="none" />
            <Circle cx="450" cy="150" r="80" fill={tColors.light} opacity="0.04" />
            <Circle cx="450" cy="150" r="40" stroke={tColors.main} strokeWidth="0.5" opacity="0.7" fill="none" />

            <Circle cx="50" cy="450" r="220" fill={tColors.main} opacity="0.05" />
            <Circle cx="50" cy="450" r="218" stroke={tColors.light} strokeWidth="1" opacity="0.12" fill="none" />
            <Circle cx="50" cy="450" r="160" stroke={tColors.main} strokeWidth="1" opacity="0.3" strokeDasharray="8,4" fill="none" />
            <Circle cx="50" cy="450" r="100" stroke={tColors.light} strokeWidth="0.5" opacity="0.3" strokeDasharray="2,6" fill="none" />
            <Circle cx="50" cy="450" r="40" fill={tColors.main} opacity="0.2" />
            
            <Circle cx="450" cy="700" r="180" stroke={tColors.light} strokeWidth="1" opacity="0.08" fill="none" />
            <Circle cx="450" cy="700" r="160" stroke={tColors.main} strokeWidth="0.5" opacity="0.3" fill="none" />
            <Circle cx="450" cy="700" r="120" stroke={tColors.light} strokeWidth="2" opacity="0.1" strokeDasharray="5,15" fill="none" />
            <Circle cx="450" cy="700" r="70" stroke={tColors.main} strokeWidth="1.5" opacity="0.4" strokeDasharray="1,6" fill="none" />
            <Circle cx="450" cy="700" r="25" fill={tColors.main} opacity="0.2" />

            {/* Precision Schematic Scale Markers */}
            <Line x1="70" y1="0" x2="70" y2="842" stroke={tColors.light} strokeWidth="1.5" opacity="0.2" />
            <Line x1="85" y1="0" x2="85" y2="842" stroke={tColors.main} strokeWidth="0.5" opacity="0.3" />
            {Array.from({ length: 80 }).map((_, i) => (
               <Line key={\`scale-v-\${i}\`} x1="65" y1={i * 10.525} x2="70" y2={i * 10.525} stroke={tColors.light} strokeWidth="0.5" opacity="0.4" />
            ))}
            
            <Line x1="0" y1="720" x2="595" y2="720" stroke={tColors.light} strokeWidth="1.5" opacity="0.15" />
            <Line x1="0" y1="735" x2="595" y2="735" stroke={tColors.main} strokeWidth="0.5" opacity="0.25" />
            {Array.from({ length: 60 }).map((_, i) => (
               <Line key={\`scale-h-\${i}\`} x1={i * 10} y1="715" x2={i * 10} y2="720" stroke={tColors.light} strokeWidth="0.5" opacity="0.3" />
            ))}
            
            {/* Intense Data Nodes and Scatters */}
            {Array.from({ length: 25 }).map((_, i) => (
              <Path 
                key={\`cross-top-\${i}\`} 
                d={\`M \${40 + i * 20} \${80 + (Math.sin(i) * 30)} L \${50 + i * 20} \${80 + (Math.sin(i) * 30)} M \${45 + i * 20} \${75 + (Math.sin(i) * 30)} L \${45 + i * 20} \${85 + (Math.sin(i) * 30)}\`} 
                stroke={tColors.main} 
                strokeWidth="1.5" 
                opacity="0.5" 
              />
            ))}
            {Array.from({ length: 45 }).map((_, i) => (
              <Circle 
                key={\`dot-scatter-\${i}\`}
                cx={200 + Math.cos(i * 1.8) * 350}
                cy={450 + Math.sin(i * 1.1) * 350}
                r={i % 4 === 0 ? "2.5" : "1"}
                fill={i % 3 === 0 ? tColors.main : tColors.light}
                opacity={(i % 2 === 0) ? "0.8" : "0.4"}
              />
            ))}
            {Array.from({ length: 30 }).map((_, i) => (
              <Rect 
                key={\`rect-scatter-\${i}\`}
                x={300 + Math.cos(i * 2.3) * 200}
                y={600 + Math.sin(i * 1.4) * 200}
                width="4" height="4"
                fill={tColors.main}
                opacity="0.6"
              />
            ))}

            {/* Thick Graphical Marker Bars */}
            <Rect x="85" y="450" width="80" height="25" fill={tColors.main} opacity="0.35" />
            <Rect x="85" y="485" width="40" height="8" fill={tColors.main} opacity="0.6" />
            <Rect x="85" y="500" width="20" height="4" fill={tColors.light} opacity="0.3" />
            
            <Rect x="420" y="70" width="10" height="50" fill={tColors.main} opacity="0.5" />
            <Rect x="440" y="70" width="4" height="30" fill={tColors.light} opacity="0.3" />

            {/* Overlapping Frame Geometries */}
            <Rect x="20" y="20" width="555" height="802" fill="none" stroke={tColors.light} strokeWidth="0.5" opacity="0.1" />
            <Rect x="30" y="30" width="535" height="782" fill="none" stroke={tColors.main} strokeWidth="1.5" opacity="0.15" />
            <Rect x="40" y="40" width="515" height="762" fill="none" stroke={tColors.light} strokeWidth="0.25" opacity="0.2" strokeDasharray="10,10" />`;

const contentReplacement = `<Rect x="0" y="0" width="595" height="842" fill="#ffffff" />
            
            {/* Fine Technical Blueprint Grid */}
            {Array.from({ length: 120 }).map((_, i) => (
              <Line key={\`pg-grid-h-\${i}\`} x1="0" y1={i * 7.016} x2="595" y2={i * 7.016} stroke={tColors.light} strokeWidth="0.2" opacity="0.3" />
            ))}
            {Array.from({ length: 85 }).map((_, i) => (
              <Line key={\`pg-grid-v-\${i}\`} x1={i * 7.0} y1="0" x2={i * 7.0} y2="842" stroke={tColors.light} strokeWidth="0.2" opacity="0.3" />
            ))}

            {/* Bold Abstract Fluid Graphics in background */}
            <Path d="M0,842 L250,550 L0,550 Z" fill={tColors.main} opacity="0.08" />
            <Path d="M595,0 L350,250 L595,250 Z" fill={tColors.main} opacity="0.08" />
            <Path d="M-50,400 C100,300 200,600 400,400 L0,200 Z" fill={tColors.main} opacity="0.06" />
            <Path d="M595,600 C480,500 400,750 200,600 L595,400 Z" fill={tColors.main} opacity="0.06" />
            
            {/* Massive Tech Orbital Rings */}
            <Circle cx="595" cy="0" r="240" fill={tColors.main} fillOpacity="0.04" stroke={tColors.main} strokeWidth="1" opacity="0.2" />
            <Circle cx="595" cy="0" r="200" fill="none" stroke={tColors.main} strokeWidth="0.5" opacity="0.3" strokeDasharray="5,10" />
            <Circle cx="595" cy="0" r="140" fill="none" stroke={tColors.light} strokeWidth="2" opacity="0.15" />
            <Circle cx="595" cy="0" r="80" fill="none" stroke={tColors.main} strokeWidth="0.5" opacity="0.4" strokeDasharray="2,4" />
            
            <Circle cx="0" cy="842" r="300" fill={tColors.main} fillOpacity="0.04" stroke={tColors.main} strokeWidth="1" opacity="0.2" />
            <Circle cx="0" cy="842" r="250" fill="none" stroke={tColors.main} strokeWidth="0.5" opacity="0.3" strokeDasharray="10,15" />
            <Circle cx="0" cy="842" r="180" fill="none" stroke={tColors.light} strokeWidth="2" opacity="0.12" strokeDasharray="1,6" />
            <Circle cx="0" cy="842" r="100" fill="none" stroke={tColors.main} strokeWidth="0.5" opacity="0.3" />

            {/* Strong Structured Margin Architecture */}
            <Line x1="35" y1="0" x2="35" y2="842" stroke={tColors.main} strokeWidth="1.5" opacity="0.3" />
            <Line x1="42" y1="0" x2="42" y2="842" stroke={tColors.light} strokeWidth="0.5" opacity="0.5" />
            <Line x1="47" y1="0" x2="47" y2="842" stroke={tColors.main} strokeWidth="0.2" opacity="0.4" strokeDasharray="5,5" />
            
            <Line x1="560" y1="0" x2="560" y2="842" stroke={tColors.main} strokeWidth="1.5" opacity="0.2" />
            <Line x1="553" y1="0" x2="553" y2="842" stroke={tColors.light} strokeWidth="0.5" opacity="0.4" />
            
            <Rect x="20" y="20" width="15" height="15" fill={tColors.main} opacity="0.25" />
            <Rect x="20" y="807" width="15" height="15" fill={tColors.main} opacity="0.25" />
            <Rect x="560" y="20" width="15" height="15" fill={tColors.main} opacity="0.25" />
            <Rect x="560" y="807" width="15" height="15" fill={tColors.main} opacity="0.25" />
            
            {/* Tech nodes ascending margins */}
            {Array.from({ length: 25 }).map((_, i) => (
              <Circle key={\`margin-node-l-\${i}\`} cx="38.5" cy={60 + i * 30} r={i % 3 === 0 ? "1.5" : "0.75"} fill={tColors.main} opacity={i % 3 === 0 ? "0.7" : "0.4"} />
            ))}
            {Array.from({ length: 25 }).map((_, i) => (
              <Circle key={\`margin-node-r-\${i}\`} cx="556.5" cy={60 + i * 30} r={i % 5 === 0 ? "1.5" : "0.75"} fill={tColors.main} opacity={i % 5 === 0 ? "0.6" : "0.3"} />
            ))}
            
            {/* Horizontal Data bars */}
            <Rect x="50" y="25" width="100" height="4" fill={tColors.main} opacity="0.3" />
            <Rect x="50" y="32" width="60" height="2" fill={tColors.light} opacity="0.3" />
            <Rect x="445" y="813" width="100" height="4" fill={tColors.main} opacity="0.3" />
            <Rect x="485" y="820" width="60" height="2" fill={tColors.light} opacity="0.3" />`;

if (code.includes(coverTarget)) {
    code = code.replace(coverTarget, coverReplacement);
    console.log("Cover background replaced successfully.");
} else {
    console.log("Could not find cover background target.");
}

if (code.includes(contentTarget)) {
    code = code.replace(contentTarget, contentReplacement);
    console.log("Content background replaced successfully.");
} else {
    console.log("Could not find content background target.");
}

fs.writeFileSync('src/components/PdfExportFancy.tsx', code);
