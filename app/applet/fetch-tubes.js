fetch('https://cdn.jsdelivr.net/npm/threejs-components@0.0.19/build/cursors/tubes1.min.js').then(r => r.text()).then(t => {
  console.log(t.substring(t.indexOf('tubes:{'), t.indexOf('tubes:{') + 500));
  console.log('---');
  console.log(t.substring(t.indexOf('options:{'), t.indexOf('options:{') + 500));
});
