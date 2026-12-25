// An iPhone gets the version of the app card with no fixed start page.
if (/iPhone|iPad|iPod/.test(navigator.userAgent)) {
  var card = document.querySelector('link[rel=manifest]');
  if (card) card.href = card.href.replace('app.webmanifest', 'iphone.webmanifest');
}
