/* Offline spielbar: hält immer genau eine vollständige Fassung des Spiels bereit.
   Neue Fassungen holt die Seite selbst über „?neu=“. Erst wenn alle Teile da sind, ersetzt die neue die alte. */
const SPEICHER='rampe-sued',START='./';
async function holen(url){
 const r=await fetch(url,{cache:'no-store'});if(!r.ok)throw Error(r.status);
 const t=await r.clone().text();if(!/const VERSION='[\d.]+'/.test(t))throw Error('fremde Seite');
 const c=await caches.open(SPEICHER),teile=[...new Set([...t.matchAll(/<(?:link|script)\b[^>]*?\b(?:href|src)="([^":]+)"|url\((lib\/[^)]+)\)/g)].map(m=>m[1]||m[2]))];
 await Promise.all(teile.map(async p=>{if(p.startsWith('lib/')&&await c.match(p))return; // Namen in lib/ tragen ihre Version
  const q=await fetch(p,{cache:'no-cache'});if(!q.ok)throw Error(p);await c.put(p,q)}));
 await c.put(START,r.clone());
 const da=new Set([START,...teile].map(p=>new URL(p,registration.scope).href));
 for(const k of await c.keys())if(!da.has(k.url))await c.delete(k);
 return r}
addEventListener('install',e=>{skipWaiting();e.waitUntil(holen(START+'?neu='+Date.now()))});
addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('fetch',e=>{
 const q=e.request,u=new URL(q.url),s=new URL(registration.scope);
 if(q.method!=='GET'||u.origin!==s.origin||!u.pathname.startsWith(s.pathname))return;
 const seite=u.pathname===s.pathname||u.pathname===s.pathname+'index.html';
 if(seite&&u.searchParams.has('neu'))return e.respondWith(holen(q.url).catch(()=>Response.error()));
 if(q.mode==='navigate'?!seite:u.search)return;
 e.respondWith(caches.open(SPEICHER).then(c=>c.match(seite?START:q)).then(r=>r||fetch(q)))});
