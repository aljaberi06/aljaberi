/* রাতের/দিনের মোড — পছন্দ মনে রাখে */
(function () {
  var root = document.documentElement, KEY = 'aljaberi-theme';
  function current() {
    var t = root.getAttribute('data-theme');
    if (t === 'dark' || t === 'light') return t;
    return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  var inReader = document.querySelector('.poem') && document.querySelector('.tools');
  var b = document.createElement('button'); b.type = 'button';
  function ui() {
    var dark = current() === 'dark';
    b.setAttribute('aria-pressed', dark);
    b.setAttribute('aria-label', dark ? 'দিনের মোডে যান' : 'রাতের মোডে যান');
    b.textContent = inReader ? (dark ? '☀ দিনের মোড' : '☾ রাতের মোড') : (dark ? '☀' : '☾');
  }
  b.onclick = function () {
    var t = current() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', t);
    try { localStorage.setItem(KEY, t); } catch (e) {}
    ui();
  };
  if (inReader) { b.id = 'theme-btn'; document.querySelector('.tools').appendChild(b); }
  else { b.className = 'themefab'; document.body.appendChild(b); }
  ui();
})();
