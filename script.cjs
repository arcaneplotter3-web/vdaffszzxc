const fs = require('fs');
const https = require('https');

https.get('https://cdn.jsdelivr.net/npm/threejs-components@0.0.19/build/cursors/tubes1.min.js', (res) => {
  let data = '';
  res.on('data', (d) => { data += d; });
  res.on('end', () => {
    fs.writeFileSync('tubes1.js', data);
    console.log('Done');
  });
});
