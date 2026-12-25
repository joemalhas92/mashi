// Runs before the app, so it starts in the right place.
(function () {
  var home = new URL('.', document.currentScript.src).pathname;

  // An iPhone gets the version of the app card with no fixed start page.
  if (/iPhone|iPad|iPod/.test(navigator.userAgent)) {
    var card = document.querySelector('link[rel=manifest]');
    if (card) card.href = card.href.replace('app.webmanifest', 'iphone.webmanifest');
  }

  // Its icon then opens whatever page it was added from, which is usually the one
  // explaining how. Start at home, and keep the invite code that came along.
  if (navigator.standalone && location.pathname !== home) history.replaceState(null, '', home + location.search);
})();
