/* সার্ভিস ওয়ার্কার চালু করে — এতেই সাইট অফলাইনে চলে */
(function(){
  if(!('serviceWorker' in navigator)) return;
  var cs=document.currentScript, base=cs&&cs.src?cs.src.replace(/[^\/]*$/,''):(location.pathname.indexOf('/lekha/')>-1?'../':'');
  window.addEventListener('load',function(){navigator.serviceWorker.register(base+'sw.js').catch(function(){})});
})();
