fetch('https://cdn.jsdelivr.net/npm/threejs-components@0.0.19/build/cursors/tubes1.js').then(r => r.text()).then(t => {
  const re = /constructor\s*\([^)]*\)\s*{([^}]*)}/;
  console.log(t.substring(0, 1000));
});
