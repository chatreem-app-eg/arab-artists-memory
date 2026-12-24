(function(g,paths){
 var i=0, previous=window[g+'_READY'];
 if(previous)return;
 window[g+'_READY']=new Promise(function(resolve,reject){
  window[g]=null;
  function next(){
   if(i===paths.length){resolve(window[g]);return}
   var cur=document.currentScript||{};
   var mm=(cur.src||'').match(/[?&]v=([^&]+)/);
   var vq=mm?'?v='+mm[1]:'';
   var s=document.createElement('script');s.src='data/'+paths[i++]+vq;
   s.onload=next;s.onerror=reject;document.head.appendChild(s);
  }
  next();
 }).catch(function(e){window[g]=null;window[g+'_READY']=null;throw e});
})("D_ARTICLES",["articles-01.js","articles-02.js","articles-03.js","articles-04.js","articles-05.js","articles-06.js","articles-07.js","articles-08.js","articles-09.js","articles-10.js","articles-11.js","articles-12.js","articles-13.js","articles-14.js","articles-15.js"]);
