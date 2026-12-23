/* শেয়ার কার্ড — লেখা থেকে ছবি বানিয়ে ফেসবুক/হোয়াটসঅ্যাপে শেয়ার */
(function () {
  var poem = document.querySelector('.poem'), tools = document.querySelector('.tools');
  if (!poem || !tools) return;
  var spans = [].slice.call(poem.querySelectorAll('.l')); if (!spans.length) return;
  var total = 0; spans.forEach(function (s) { total += s.textContent.length; });
  var isPoem = total / spans.length < 70;
  var title = (document.querySelector('h1') || {}).textContent || '';
  var cat = (document.querySelector('.cat') || {}).textContent || '';
  var hero = document.querySelector('.hero img');
  var host = /^https?:/.test(location.protocol) ? location.host : '';
  var SERIF = '"Noto Serif Bengali","Hind Siliguri",Georgia,serif', SANS = '"Hind Siliguri","Noto Serif Bengali",system-ui,sans-serif';
  var MAX = 8;

  var btn = document.createElement('button'); btn.type = 'button'; btn.id = 'card-btn'; btn.textContent = '🖼 শেয়ার কার্ড';
  tools.appendChild(btn);

  // ---- নির্বাচন বার (শুধু কবিতা/ছড়ায়) ----
  var bar = document.createElement('div'); bar.className = 'pickbar'; bar.hidden = true;
  bar.innerHTML = '<span class="pb-t"></span><span class="pb-a"><button type="button" class="pb-x">বাতিল</button><button type="button" class="pb-ok">কার্ড বানান</button></span>';
  document.body.appendChild(bar);
  var pbT = bar.querySelector('.pb-t'), pbOk = bar.querySelector('.pb-ok');
  function picked() { return spans.filter(function (s) { return s.classList.contains('pick'); }); }
  function refresh() { var n = picked().length; pbT.textContent = 'কার্ডের লাইনে ট্যাপ করুন · নির্বাচিত ' + n + '/' + MAX; pbOk.disabled = !n; }
  function startPick() {
    spans.forEach(function (s) { s.classList.remove('pick'); });
    spans.slice(0, 4).forEach(function (s) { s.classList.add('pick'); });
    poem.classList.add('picking'); bar.hidden = false; refresh();
    var f = spans[0].getBoundingClientRect(); if (f.top < 60 || f.bottom > window.innerHeight - 120) spans[0].scrollIntoView({ block: 'center' });
  }
  function endPick() { poem.classList.remove('picking'); bar.hidden = true; spans.forEach(function (s) { s.classList.remove('pick'); }); }
  poem.addEventListener('click', function (e) {
    if (!poem.classList.contains('picking')) return;
    var l = e.target.closest ? e.target.closest('.l') : null; if (!l) return;
    if (l.classList.contains('pick')) l.classList.remove('pick');
    else if (picked().length >= MAX) { pbT.textContent = 'সর্বোচ্চ ' + MAX + 'টি লাইন নেওয়া যাবে'; return; }
    else l.classList.add('pick');
    refresh();
  });
  bar.querySelector('.pb-x').onclick = endPick;
  pbOk.onclick = function () { var lines = picked().map(function (s) { return s.textContent.trim(); }); endPick(); make(lines); };
  btn.onclick = function () { if (isPoem) startPick(); else make(null); };

  // ---- ক্যানভাস ----
  function wrap(ctx, text, maxW) {
    var words = text.split(' '), out = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t; });
    if (cur) out.push(cur); return out;
  }
  function bg(ctx, W, H) {
    var g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0b4a30'); g.addColorStop(.62, '#0a7a4b'); g.addColorStop(1, '#1f9a62');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#D1AD66'; ctx.lineWidth = 4; ctx.strokeRect(34, 34, W - 68, H - 68);
  }
  function drawPoem(ctx, W, H, lines) {
    bg(ctx, W, H);
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#D1AD66'; ctx.font = '600 38px ' + SANS; ctx.fillText(cat, W / 2, 130);
    ctx.fillRect(W / 2 - 50, 156, 100, 4);
    var top = 230, bottom = H - 300, size = 62, wrapped, lh;
    for (; size >= 32; size -= 2) {
      ctx.font = '500 ' + size + 'px ' + SERIF; lh = size * 1.6;
      wrapped = lines.map(function (l) { return wrap(ctx, l, W - 220); });
      var n = 0; wrapped.forEach(function (w) { n += w.length; });
      if (n * lh <= bottom - top) break;
    }
    var n2 = 0; wrapped.forEach(function (w) { n2 += w.length; });
    var y = top + ((bottom - top) - n2 * lh) / 2 + size;
    ctx.fillStyle = '#F7F3E8'; ctx.font = '500 ' + size + 'px ' + SERIF;
    wrapped.forEach(function (w) { w.forEach(function (ln) { ctx.fillText(ln, W / 2, y); y += lh; }); });
    ctx.fillStyle = '#D1AD66'; ctx.font = '700 44px ' + SERIF; ctx.fillText('— আল জাবিরী', W / 2, H - 205);
    ctx.fillStyle = '#E6EFEA'; ctx.font = '400 34px ' + SANS; ctx.fillText('‘' + title + '’', W / 2, H - 150);
    if (host) { ctx.globalAlpha = .75; ctx.font = '400 28px ' + SANS; ctx.fillText(host, W / 2, H - 92); ctx.globalAlpha = 1; }
  }
  function drawStory(ctx, W, H) {
    bg(ctx, W, H);
    var iw = W - 120, ih = Math.round(iw * 9 / 16), x = 60, y = 80;
    if (hero && hero.complete && hero.naturalWidth) {
      var sr = hero.naturalWidth / hero.naturalHeight, dr = iw / ih, sx = 0, sy = 0, sw = hero.naturalWidth, sh = hero.naturalHeight;
      if (sr > dr) { sw = sh * dr; sx = (hero.naturalWidth - sw) / 2; } else { sh = sw / dr; sy = (hero.naturalHeight - sh) / 2; }
      ctx.save(); ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, iw, ih, 26); else ctx.rect(x, y, iw, ih); ctx.clip();
      ctx.drawImage(hero, sx, sy, sw, sh, x, y, iw, ih); ctx.restore();
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#D1AD66'; ctx.font = '600 38px ' + SANS; ctx.fillText(cat, W / 2, y + ih + 90);
    ctx.fillRect(W / 2 - 50, y + ih + 112, 100, 4);
    var size = 78, wrapped, lh, maxH = H - (y + ih + 150) - 270;
    for (; size >= 44; size -= 2) { ctx.font = '700 ' + size + 'px ' + SERIF; lh = size * 1.4; wrapped = wrap(ctx, title, W - 200); if (wrapped.length * lh <= maxH) break; }
    ctx.fillStyle = '#F7F3E8'; ctx.font = '700 ' + size + 'px ' + SERIF;
    var ty = y + ih + 150 + size + 20; wrapped.forEach(function (l) { ctx.fillText(l, W / 2, ty); ty += lh; });
    ctx.fillStyle = '#D1AD66'; ctx.font = '700 44px ' + SERIF; ctx.fillText('— আল জাবিরী', W / 2, H - 140);
    if (host) { ctx.fillStyle = '#E6EFEA'; ctx.globalAlpha = .75; ctx.font = '400 28px ' + SANS; ctx.fillText(host, W / 2, H - 90); ctx.globalAlpha = 1; }
  }

  // ---- ডায়ালগ ----
  var modal = null, lastFocus = null, canvas = null;
  function close() { if (!modal) return; document.removeEventListener('keydown', onKey); modal.remove(); modal = null; document.body.classList.remove('modal-open'); if (lastFocus) lastFocus.focus(); }
  function onKey(e) { if (e.key === 'Escape') close(); }
  function blobOf(cb, err) { try { canvas.toBlob(function (b) { if (b) cb(b); else err(); }, 'image/png'); } catch (e) { err(); } }
  function note(t) { var n = modal && modal.querySelector('.cm-note'); if (n) n.textContent = t; }
  function make(lines) {
    lastFocus = document.activeElement;
    modal = document.createElement('div'); modal.className = 'cardmodal'; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-label', 'শেয়ার কার্ড');
    var canShare = !!(navigator.canShare && navigator.share);
    modal.innerHTML = '<div class="cm-box"><canvas class="cm-canvas" width="1080" height="1350" role="img" aria-label="কার্ডের প্রিভিউ"></canvas><p class="cm-note" role="status">কার্ড তৈরি হচ্ছে…</p><div class="cm-btns">' +
      (canShare ? '<button type="button" class="cm-share">শেয়ার করুন</button>' : '') + '<button type="button" class="cm-save">ছবি সংরক্ষণ</button><button type="button" class="cm-close">বন্ধ করুন</button></div></div>';
    document.body.appendChild(modal); document.body.classList.add('modal-open');
    document.addEventListener('keydown', onKey);
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    modal.querySelector('.cm-close').onclick = close; modal.querySelector('.cm-close').focus();
    canvas = modal.querySelector('canvas'); var ctx = canvas.getContext('2d');
    var sample = (lines ? lines.join(' ') : '') + ' ' + title + ' আল জাবিরী ' + cat;
    var ready = function () { if (!modal) return; if (lines) drawPoem(ctx, 1080, 1350, lines); else drawStory(ctx, 1080, 1350); note('প্রিভিউ — শেয়ার করুন বা সংরক্ষণ করুন।'); };
    if (document.fonts && document.fonts.load) {
      Promise.all([document.fonts.load('500 40px "Noto Serif Bengali"', sample), document.fonts.load('700 40px "Noto Serif Bengali"', sample), document.fonts.load('400 30px "Hind Siliguri"', sample)])
        .catch(function () {}).then(ready);
    } else ready();
    var fileName = 'aljaberi-card.png', fail = function () { note('এই ডিভাইস/ব্রাউজারে ছবি সংরক্ষণ করা গেল না। সাইটটি হোস্টিং থেকে (ইন্টারনেট ঠিকানায়) খুলে আবার চেষ্টা করুন।'); };
    modal.querySelector('.cm-save').onclick = function () {
      blobOf(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fileName; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); note('ছবি সংরক্ষণ হয়েছে।'); }, fail);
    };
    var sh = modal.querySelector('.cm-share');
    if (sh) sh.onclick = function () {
      blobOf(function (b) {
        var file = new File([b], fileName, { type: 'image/png' });
        var data = { files: [file], title: title + ' — আল জাবিরী', text: title + ' — আল জাবিরী' + (host ? '\n' + location.href.split('#')[0] : '') };
        if (navigator.canShare(data)) navigator.share(data).catch(function () {}); else note('এই ডিভাইসে ছবি শেয়ার সমর্থিত নয়; "ছবি সংরক্ষণ" চেপে গ্যালারি থেকে শেয়ার করুন।');
      }, fail);
    };
  }
})();
