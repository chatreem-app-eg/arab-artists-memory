(function(g,paths){
 var i=0, previous=window[g+'_READY'];
 if(previous)return;
 window[g+'_READY']=new Promise(function(resolve,reject){
  window[g]=null;
  function next(){
   if(i===paths.length){resolve(window[g]);return}
   var s=document.createElement('script');s.src='data/'+paths[i++]+"?v=20261212h50";
   s.onload=next;s.onerror=reject;document.head.appendChild(s);
  }
  next();
 }).catch(function(e){window[g]=null;window[g+'_READY']=null;throw e});
})("D_POSTS",["posts-01.js","posts-02.js","posts-03.js","posts-04.js","posts-05.js","posts-06.js","posts-07.js","posts-08.js","posts-09.js","posts-10.js","posts-11.js","posts-12.js","posts-13.js","posts-14.js","posts-15.js","posts-16.js","posts-17.js","posts-18.js","posts-19.js","posts-20.js","posts-21.js","posts-22.js"]);
