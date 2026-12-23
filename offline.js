/* অ্যাপ ইনস্টল ও অফলাইনে ডাউনলোড */
(function(){
  var box=document.getElementById('appbox'); if(!box) return;
  if(!('serviceWorker' in navigator)||!window.caches){document.getElementById('app').hidden=true;return;}
  var CACHE='aljaberi-content', KEY='aljaberi-offline';
  var L=window.OFFLINE||{files:[],bytes:0}, BN='০১২৩৪৫৬৭৮৯';
  function bn(n){return String(n).replace(/\d/g,function(d){return BN[d]})}
  var mb=Math.max(1,Math.round(L.bytes/1048576));
  var $=function(id){return document.getElementById(id)};
  var dl=$('dl-btn'),del=$('dl-del'),stop=$('dl-stop'),bar=$('dl-bar'),txt=$('dl-txt'),wrap=$('dl-prog'),inst=$('inst-btn'),ios=$('ios-tip');
  var busy=false,cancel=false;
  $('dl-size').textContent=bn(mb);
  function set(msg){txt.textContent=msg}
  function showIdle(){dl.hidden=false;dl.textContent='⬇ সব ডাউনলোড করুন (প্রায় '+bn(mb)+' MB)';del.hidden=true;stop.hidden=true;wrap.hidden=true;set('এখনো ডাউনলোড করা হয়নি। Wi-Fi-তে করলে ভালো।')}
  function showDone(t){dl.hidden=false;dl.textContent='↻ আবার আপডেট করুন';del.hidden=false;stop.hidden=true;wrap.hidden=true;set('✔ অফলাইনে পড়ার জন্য প্রস্তুত'+(t?' (ডাউনলোড: '+t+')':'')+'। এখন নেট ছাড়াই সব লেখা ও ছবি পড়া যাবে।')}
  function stamp(){var d=new Date();return bn(d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear())}
  function init(){
    var saved=null;try{saved=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
    if(!saved){showIdle();return}
    caches.open(CACHE).then(function(c){return c.keys()}).then(function(k){
      if(k.length>=L.files.length*0.8) showDone(saved.t); else showIdle();
    }).catch(showIdle);
  }
  function run(){
    if(busy) return;
    var conn=navigator.connection;
    if(conn&&conn.type==='cellular'&&!window.confirm('এখন মোবাইল ডেটা চলছে। প্রায় '+bn(mb)+' MB নামবে। চালিয়ে যাবেন?')) return;
    busy=true;cancel=false;dl.hidden=true;del.hidden=true;stop.hidden=false;wrap.hidden=false;bar.style.width='0%';set('ডাউনলোড শুরু হচ্ছে…');
    var q=L.files.filter(function(f){return f!=='./'}).slice(), total=q.length, done=0, failed=[], c=null;
    function tick(){var p=Math.round(done*100/total);bar.style.width=p+'%';bar.setAttribute('aria-valuenow',p);set('ডাউনলোড হচ্ছে… '+bn(p)+'% ('+bn(done)+'/'+bn(total)+')')}
    function worker(){
      if(cancel||!q.length) return Promise.resolve();
      var f=q.shift(), url=new URL(f,location.href).href;
      return c.match(url).then(function(hit){
        if(hit) return;
        return fetch(url).then(function(res){ if(!res.ok) throw 0; return c.put(url,res); });
      }).catch(function(){failed.push(f)}).then(function(){done++;tick();return worker()});
    }
    navigator.serviceWorker.ready.then(function(){return caches.open(CACHE)}).then(function(cc){
      c=cc; tick();
      return Promise.all([worker(),worker(),worker(),worker()]);
    }).then(function(){
      if(cancel){busy=false;init();return}
      // ফন্টও জমিয়ে রাখি
      var fonts=[document.fonts&&document.fonts.load('500 20px "Noto Serif Bengali"','আ'),document.fonts&&document.fonts.load('700 20px "Noto Serif Bengali"','আ'),document.fonts&&document.fonts.load('400 20px "Hind Siliguri"','আ'),document.fonts&&document.fonts.load('600 20px "Hind Siliguri"','আ')];
      return Promise.all(fonts.map(function(p){return p&&p.catch?p.catch(function(){}):p}));
    }).then(function(){
      busy=false;
      if(cancel) return;
      if(failed.length>Math.max(3,L.files.length*0.05)){showIdle();set('কিছু ফাইল নামেনি ('+bn(failed.length)+'টি)। নেট ভালো থাকলে আবার চেষ্টা করুন।');dl.textContent='⬇ আবার চেষ্টা করুন';return}
      try{localStorage.setItem(KEY,JSON.stringify({t:stamp()}))}catch(e){}
      if(navigator.storage&&navigator.storage.persist) navigator.storage.persist();
      showDone(stamp());
    }).catch(function(){busy=false;showIdle();set('ডাউনলোড সম্পূর্ণ হয়নি। আবার চেষ্টা করুন।')});
  }
  dl.addEventListener('click',run);
  stop.addEventListener('click',function(){cancel=true});
  del.addEventListener('click',function(){
    if(!window.confirm('ডাউনলোড করা সব লেখা ও ছবি ফোন থেকে মুছে ফেলবেন?')) return;
    try{localStorage.removeItem(KEY)}catch(e){}
    caches.delete(CACHE).then(init);
  });
  // ইনস্টল
  var standalone=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone;
  var dp=null;
  if(standalone){$('inst').hidden=true}
  else{
    window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();dp=e;inst.hidden=false});
    window.addEventListener('appinstalled',function(){inst.hidden=true;dp=null});
    if(/iphone|ipad|ipod/i.test(navigator.userAgent)) ios.hidden=false;
    inst.addEventListener('click',function(){if(!dp)return;dp.prompt();dp.userChoice.then(function(){dp=null;inst.hidden=true})});
  }
  init();
})();
