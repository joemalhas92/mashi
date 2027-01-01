// Runs before the app, so it starts in the right place.
(function () {
  var home = new URL('.', document.currentScript.src).pathname;

  // An iPhone gets the version of the app card with no fixed start page.
  if (/iPhone|iPad|iPod/.test(navigator.userAgent)) {
    var card = document.querySelector('link[rel=manifest]');
    if (card) card.href = card.href.replace('app.webmanifest', 'iphone.webmanifest');
  }

  var go = new URLSearchParams(location.search).get('go');
  // A notification says where to go. So does a bet someone sent, which brings the invite code along.
  var code = new URLSearchParams(location.search).get('join');
  var join = code && /^[A-Za-z0-9]{4,12}$/.test(code) ? '?join=' + code : '';
  if (go && /^((bet|duel|player)\/[0-9a-f-]{36}|standings|store|new\?week=1|year\/\d{4}\?crown=1)$/.test(go)) history.replaceState(null, '', home + go + join);
  // An iPhone's icon opens whatever page it was added from, which is usually the one
  // explaining how. Start at home, and keep the invite code that came along.
  else if (navigator.standalone && location.pathname !== home) history.replaceState(null, '', home + location.search);

  // The whole opening the first time each day, a shorter one after that, and a flip
  // when a notification is taking them somewhere. The rest is in scripts/intro.mjs.
  var today = new Date().toDateString();
  try {
    if (go && !join) document.documentElement.classList.add('dash');
    else if (localStorage.getItem('mashi.hello') !== today) {
      document.documentElement.classList.add('hello');
      localStorage.setItem('mashi.hello', today);
    }
  } catch (e) {
    // No storage, so no way to know. Keep it short.
  }
  // Still loading after all that? Keep the bars moving.
  setTimeout(function () {
    var splash = document.getElementById('splash');
    if (splash && !splash.classList.contains('up')) splash.classList.add('wait');
  }, 5000);

  // Some iPhones leave the page nudged up after the keyboard closes (WebKit bug 297779).
  // The page itself never scrolls, so putting it back is always right.
  addEventListener('focusout', function () {
    setTimeout(function () {
      if (!/^(INPUT|TEXTAREA)$/.test(document.activeElement ? document.activeElement.tagName : '')) scrollTo(0, 0);
    }, 60);
  });

  // On a slow connection the download can take a while, and starting over throws
  // away what's already here. So say it's still coming. Only offer to start over
  // once it has really failed. An app on the Home Screen has no reload button.
  function under(what, text) {
    var splash = document.getElementById('splash');
    if (!splash || splash.querySelector('button')) return;
    var old = splash.querySelector('em');
    if (old) old.remove();
    var it = document.createElement(what);
    it.textContent = text;
    splash.appendChild(it);
    return it;
  }
  function offer() {
    var again = under('button', 'Try again');
    if (again) again.onclick = function () { location.reload(); };
  }
  setTimeout(function () { under('em', 'Still downloading, so keep this open.'); }, 12000);
  // It never arrived.
  addEventListener('error', function (e) { if (e.target && e.target.tagName === 'SCRIPT') offer(); }, true);
  // It arrived and didn't start.
  document.addEventListener('load', function (e) { if (e.target.tagName === 'SCRIPT' && /entry-/.test(e.target.src)) setTimeout(offer, 8000); }, true);
  // It's been so long that it isn't coming.
  setTimeout(offer, 120000);
})();
