(function () {
  if (!document.getElementById('torah-v2') || document.querySelector('meta[name="viewport"]')) return;
  var viewport = document.createElement('meta');
  viewport.name = 'viewport';
  viewport.content = 'width=device-width, initial-scale=1';
  document.head.appendChild(viewport);
})();
