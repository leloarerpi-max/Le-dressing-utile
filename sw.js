// Le dressing utile : ouverture sans réseau. En ligne, la page la plus récente est toujours demandée d'abord.
const CACHE='dressing-1',FICHIERS=['./','apple-touch-icon.png','icone-192.png','icone-512.png','manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FICHIERS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('dressing-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(r.mode==='navigate'){
    const reseau=fetch('./',{cache:'no-cache'}).then(async x=>{if(x.ok)await (await caches.open(CACHE)).put('./',x.clone());return x});
    e.waitUntil(reseau.catch(()=>{}));
    const garde=()=>caches.match('./');
    // réseau absent, en erreur ou trop lent : la copie gardée sur le téléphone
    e.respondWith(Promise.race([reseau,new Promise((_,non)=>setTimeout(()=>non(new Error('lent')),4000))])
      .then(async x=>x.ok?x:(await garde())||x).catch(async()=>(await garde())||reseau));
    return}
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(x=>x||fetch(r)))});
