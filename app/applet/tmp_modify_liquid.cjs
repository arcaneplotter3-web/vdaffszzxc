import fs from 'fs';

let content = fs.readFileSync('src/components/LiquidGlassEffects.tsx', 'utf8');

// Replace loadContent body
const newBody = `    const loadContent = async () => {
      if (isVideo) {
        setLoading(true);
        const proxyUrl = '/api/proxy?url=' + encodeURIComponent(targetUrl);
        let cacheData = await getCachedVideo(targetUrl);
        let blobUrl = cacheData?.url || null;
        let blobType = cacheData?.type || 'video/mp4';
        
        if (!blobUrl && !targetUrl.startsWith('liquid-glass-custom-')) {
          try {
            const response = await fetch(proxyUrl);
            const blob = await response.blob();
            await cacheVideo(targetUrl, blob);
            blobUrl = URL.createObjectURL(blob);
            blobType = blob.type;
          } catch (e) {
            console.error('Video/Image fetch failed', e);
            blobUrl = null;
          }
        }
        
        if (!active) {
           if (blobUrl) URL.revokeObjectURL(blobUrl);
           return;
        }
        
        setLoading(false);
        if (!blobUrl) return;

        if (blobType.startsWith('image/')) {
          if (videoRef.current) {
            videoRef.current.pause();
            videoRef.current.src = "";
          }
          new THREE.TextureLoader().load(blobUrl, (tex) => {
             if (!active) {
                URL.revokeObjectURL(blobUrl);
                return;
             }
             tex.minFilter = THREE.LinearFilter;
             tex.magFilter = THREE.LinearFilter;
             if (uniformsRef.current) {
               uniformsRef.current.uBgTex.value = tex;
               uniformsRef.current.uBgAspect.value = tex.image.width / tex.image.height;
             }
          });
        } else {
          if (!videoRef.current) {
            const video = document.createElement('video');
            video.crossOrigin = 'anonymous';
            video.loop = true;
            video.muted = true;
            video.playsInline = true;
            videoRef.current = video;
          }

          videoRef.current.src = blobUrl;
          videoRef.current.play().catch(() => {});

          const tex = new THREE.VideoTexture(videoRef.current);
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          if (uniformsRef.current) {
            uniformsRef.current.uBgTex.value = tex;
            const checkSize = () => {
               if (videoRef.current && videoRef.current.videoWidth > 0) {
                 uniformsRef.current.uBgAspect.value = videoRef.current.videoWidth / videoRef.current.videoHeight;
               } else if (active) {
                 requestAnimationFrame(checkSize);
               }
            };
            checkSize();
          }
        }
      } else {
        setLoading(false);
        if (videoRef.current) {
          videoRef.current.pause();
          videoRef.current.src = "";
        }
        new THREE.TextureLoader().load(defaultBg, (tex) => {
          if (!active) return;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          if (uniformsRef.current) {
            uniformsRef.current.uBgTex.value = tex;
            uniformsRef.current.uBgAspect.value = tex.image.width / tex.image.height;
          }
        });
      }
    };`;

const startIdx = content.indexOf('const loadContent = async () => {');
const endIdx = content.indexOf('loadContent();');
if (startIdx !== -1 && endIdx !== -1) {
    content = content.substring(0, startIdx) + newBody + '\n\n    ' + content.substring(endIdx);
    fs.writeFileSync('src/components/LiquidGlassEffects.tsx', content);
    console.log('Done');
} else {
    console.log('Not found');
}
