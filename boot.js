// Runs before the app, so it starts in the right place.
(function () {
  var home = new URL('.', document.currentScript.src).pathname;

  // An iPhone gets the version of the app card with no fixed start page.
  if (/iPhone|iPad|iPod/.test(navigator.userAgent)) {
    var card = document.querySelector('link[rel=manifest]');
    if (card) card.href = card.href.replace('app.webmanifest', 'iphone.webmanifest');
  }

  var go = new URLSearchParams(location.search).get('go');
  // A notification says where to go.
  if (go && /^((bet|duel|player)\/[0-9a-f-]{36}|standings|store|new\?week=1)$/.test(go)) history.replaceState(null, '', home + go);
  // An iPhone's icon opens whatever page it was added from, which is usually the one
  // explaining how. Start at home, and keep the invite code that came along.
  else if (navigator.standalone && location.pathname !== home) history.replaceState(null, '', home + location.search);

  // The whole opening the first time each day, a shorter one after that, and a flip
  // when a notification is taking them somewhere. The rest is in scripts/intro.mjs.
  var today = new Date().toDateString();
  try {
    if (go) document.documentElement.classList.add('dash');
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
  }, 3400);

  // Some iPhones leave the page nudged up after the keyboard closes (WebKit bug 297779).
  // The page itself never scrolls, so putting it back is always right.
  addEventListener('focusout', function () {
    setTimeout(function () {
      if (!/^(INPUT|TEXTAREA)$/.test(document.activeElement ? document.activeElement.tagName : '')) scrollTo(0, 0);
    }, 60);
  });

  // On a bad connection the logo could sit there forever, and an app on the Home
  // Screen has no reload button. Offer one.
  function offer() {
    var splash = document.getElementById('splash');
    if (!splash || splash.querySelector('button')) return;
    var again = document.createElement('button');
    again.textContent = 'Try again';
    again.onclick = function () {
      location.reload();
    };
    splash.appendChild(again);
  }
  setTimeout(offer, 12000);
  addEventListener('error', function (e) { if (e.target && e.target.tagName === 'SCRIPT') offer(); }, true);
})();
