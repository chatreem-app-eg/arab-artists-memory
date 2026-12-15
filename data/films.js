(function(paths){
 if(window.D_FILMS_READY)return;
 window.__FILMS_SHARDS=[];
 var i=0;
 var ver=(document.currentScript&&document.currentScript.src.match(/[?&]v=([^&]+)/)||[])[1]||'';
 window.D_FILMS_READY=new Promise(function(resolve,reject){
  function next(){
   if(i===paths.length){
    var parts=window.__FILMS_SHARDS.slice();
    if(parts.length!==paths.length||parts.some(function(p){return !p||!Array.isArray(p.films);})){reject(new Error('Missing film data'));return;}
    window.D_FILMS={src:parts[0].src,films:parts.reduce(function(all,p){return all.concat(p.films);},[])};
    delete window.__FILMS_SHARDS;
    resolve(window.D_FILMS);return;
   }
   var n=i++, s=document.createElement('script');
   s.src='data/'+paths[n]+(ver?'?v='+encodeURIComponent(ver):'');
   s.onload=function(){if(!window.__FILMS_SHARDS[n]){reject(new Error('Missing film data'));return;}next();};
   s.onerror=reject;document.head.appendChild(s);
  }
  next();
 }).catch(function(e){delete window.__FILMS_SHARDS;window.D_FILMS=null;window.D_FILMS_READY=null;throw e;});
})(["films-01.js","films-02.js"]);
