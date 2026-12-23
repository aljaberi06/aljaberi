/* পড়ে শোনান — ব্রাউজারের নিজস্ব টেক্সট-টু-স্পিচ (বিনামূল্যে, কোনো অডিও ফাইল লাগে না) */
(function () {
  var poem = document.querySelector('.poem'), tools = document.querySelector('.tools');
  if (!poem || !tools) return;
  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') return;
  var synth = window.speechSynthesis;

  var spans = [].slice.call(poem.querySelectorAll('.l'));
  if (!spans.length) return;
  var total = 0; spans.forEach(function (s) { total += s.textContent.length; });
  var lineMode = total / spans.length < 70;   // কবিতা/ছড়া: লাইন ধরে; গল্প: বাক্য ধরে

  function splitLong(t) {
    var out = [];
    while (t.length > 200) {
      var cut = Math.max(t.lastIndexOf(', ', 200), t.lastIndexOf('; ', 200), t.lastIndexOf(' ', 200));
      if (cut < 60) cut = 200;
      out.push(t.slice(0, cut + 1).trim()); t = t.slice(cut + 1);
    }
    if (t.trim()) out.push(t.trim());
    return out;
  }
  var chunks = [];
  spans.forEach(function (s) {
    var text = s.textContent.trim(); if (!text) return;
    if (lineMode) { chunks.push({ t: text, el: s }); return; }
    var parts = text.match(/[^।!?]+[।!?]+["”’]*\s*|[^।!?]+$/g) || [text];
    var buf = '';
    parts.forEach(function (p) {
      buf += p;
      if (buf.length >= 25) { splitLong(buf).forEach(function (x) { chunks.push({ t: x, el: s.parentNode }); }); buf = ''; }
    });
    if (buf.trim()) splitLong(buf).forEach(function (x) { chunks.push({ t: x, el: s.parentNode }); });
  });
  if (!chunks.length) return;

  // ---- ইন্টারফেস ----
  var play = document.createElement('button'); play.type = 'button'; play.id = 'rd-play';
  var stop = document.createElement('button'); stop.type = 'button'; stop.id = 'rd-stop'; stop.hidden = true; stop.textContent = '■ থামান';
  var sel = document.createElement('select'); sel.id = 'rd-rate'; sel.setAttribute('aria-label', 'পড়ার গতি');
  [['0.8', 'ধীরে'], ['1', 'স্বাভাবিক'], ['1.2', 'দ্রুত']].forEach(function (o) { sel.add(new Option(o[1], o[0])); });
  var note = document.createElement('p'); note.className = 'rd-note'; note.hidden = true; note.setAttribute('role', 'status');
  tools.appendChild(play); tools.appendChild(stop); tools.appendChild(sel);
  tools.parentNode.insertBefore(note, tools.nextSibling);

  var rate = 1;
  try { var r = parseFloat(localStorage.getItem('aljaberi-rate')); if (r >= .7 && r <= 1.4) rate = r; } catch (e) {}
  sel.value = String(rate); if (sel.value !== String(rate)) sel.value = '1';
  sel.onchange = function () { rate = parseFloat(sel.value); try { localStorage.setItem('aljaberi-rate', rate); } catch (e) {} if (state === 'playing') { restartAt(idx); } };

  var state = 'idle', idx = 0, gen = 0, marked = null, voice = null;
  function label() { play.textContent = state === 'playing' ? '⏸ বিরতি' : state === 'paused' ? '▶ আবার চালান' : '▶ পড়ে শোনান'; stop.hidden = state === 'idle'; play.setAttribute('aria-pressed', state === 'playing'); }
  function say(msg) { note.textContent = msg; note.hidden = !msg; }
  function pick() {
    var vs = synth.getVoices() || []; voice = null;
    for (var i = 0; i < vs.length; i++) if (/^bn/i.test(vs[i].lang)) { voice = vs[i]; if (/bn[-_]bd/i.test(vs[i].lang)) break; }
    return voice;
  }
  if (synth.addEventListener) synth.addEventListener('voiceschanged', pick);
  function mark(el) {
    if (marked) marked.classList.remove('speaking');
    marked = el; if (!el) return;
    el.classList.add('speaking');
    var b = el.getBoundingClientRect();
    if (b.top < 70 || b.bottom > window.innerHeight - 40) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function finish() { state = 'idle'; idx = 0; mark(null); label(); }
  function fail() { gen++; try { synth.cancel(); } catch (e) {} state = 'idle'; mark(null); label();
    say('এই ডিভাইসে বাংলা ভয়েস চালু করা যায়নি। ফোনের Settings → Text-to-speech (বা Language) থেকে বাংলা ভয়েস ইনস্টল করে আবার চেষ্টা করুন।'); }
  function speakAt(i) {
    if (i >= chunks.length) { finish(); return; }
    idx = i; mark(chunks[i].el);
    var u = new SpeechSynthesisUtterance(chunks[i].t), g = gen;
    u.lang = voice ? voice.lang : 'bn-BD'; if (voice) u.voice = voice; u.rate = rate;
    u.onend = function () { if (g === gen) speakAt(i + 1); };
    u.onerror = function (e) { if (g !== gen) return; if (e && (e.error === 'canceled' || e.error === 'interrupted')) return; fail(); };
    synth.speak(u);
  }
  function restartAt(i) { gen++; try { synth.cancel(); } catch (e) {} setTimeout(function () { speakAt(i); }, 60); }
  play.onclick = function () {
    if (state === 'playing') { gen++; try { synth.cancel(); } catch (e) {} state = 'paused'; label(); return; }
    say(''); pick();
    if (!voice) say('বাংলা ভয়েস পাওয়া না গেলে ফোনের Text-to-speech সেটিংস থেকে বাংলা ইনস্টল করুন।');
    state = 'playing'; label(); restartAt(state === 'paused' ? idx : idx);
  };
  stop.onclick = function () { gen++; try { synth.cancel(); } catch (e) {} finish(); say(''); };
  window.addEventListener('pagehide', function () { try { synth.cancel(); } catch (e) {} });
  label();
})();
