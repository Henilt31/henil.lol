import PAGE from './page.html';
import A from './assets.js';
const E=new TextEncoder(),D=new TextDecoder(),J=(o,c=200,h={})=>new Response(JSON.stringify(o),{status:c,headers:{'content-type':'application/json',...h}});
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function sig(env,m){const k=await crypto.subtle.importKey('raw',E.encode(env.SESSION_SECRET||env.ADMIN_PASSWORD),{name:'HMAC',hash:'SHA-256'},false,['sign']);return hex(await crypto.subtle.sign('HMAC',k,E.encode(m)))}
const eq=(a,b)=>{if(a.length!==b.length)return false;let r=0;for(let i=0;i<a.length;i++)r|=a.charCodeAt(i)^b.charCodeAt(i);return r===0};
async function isOwner(req,env){if(!env.ADMIN_PASSWORD)return false;const m=(req.headers.get('cookie')||'').match(/(?:^|; )s=(\d+)\.([0-9a-f]+)/);return!!m&&+m[1]>Date.now()&&eq(m[2],await sig(env,'o'+m[1]))}
async function session(env){const x=Date.now()+2592e6;return J({ok:1},200,{'set-cookie':`s=${x}.${await sig(env,'o'+x)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=2592000`})}
async function chal(env){const t=Date.now()+'.'+crypto.randomUUID();return t+'.'+await sig(env,'c'+t)}
async function chalOk(env,s){const[a,b,c]=String(s).split('.');return!!c&&+a>Date.now()-3e5&&eq(c,await sig(env,'c'+a+'.'+b))}
async function cdOk(env,u,cd,type){try{const j=JSON.parse(D.decode(unb(cd)));return j.type===type&&j.origin===u.origin&&await chalOk(env,D.decode(unb(j.challenge)))}catch{return false}}
function der(s){let o=2;if(s[1]&128)o+=s[1]&127;const rd=p=>{const l=s[p+1];let v=s.slice(p+2,p+2+l);while(v.length>32&&v[0]==0)v=v.slice(1);const r=new Uint8Array(32);r.set(v,32-v.length);return[r,p+2+l]};const[r,p]=rd(o),[t]=rd(p);return new Uint8Array([...r,...t])}
export default{async fetch(req,env){
const u=new URL(req.url),p=u.pathname,post=req.method==='POST';
if(p.startsWith('/img/')){const id=p.slice(5);if(A[id]){const[t,b]=A[id];return new Response(Uint8Array.from(atob(b),c=>c.charCodeAt(0)),{headers:{'content-type':t,'cache-control':'public,max-age=86400'}})}
const r=await env.KV.getWithMetadata('img:'+id,'arrayBuffer');if(!r.value)return new Response('not found',{status:404});return new Response(r.value,{headers:{'content-type':r.metadata?.t||'image/jpeg','cache-control':'public,max-age=31536000,immutable','x-content-type-options':'nosniff'}})}
if(p==='/api/login'&&post){const ip='rl:'+(req.headers.get('cf-connecting-ip')||'x'),n=+(await env.KV.get(ip)||0);if(n>=5)return J({error:'locked, try again in 15 minutes'},429);
let b={};try{b=await req.json()}catch{}
if(env.ADMIN_PASSWORD&&eq(await sig(env,'p'+(b.password||'')),await sig(env,'p'+env.ADMIN_PASSWORD))){await env.KV.delete(ip);return session(env)}
await env.KV.put(ip,String(n+1),{expirationTtl:900});await new Promise(r=>setTimeout(r,700));return J({error:'bad passcode'},401)}
if(p==='/api/logout'&&post)return J({ok:1},200,{'set-cookie':'s=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0'});
if(p==='/api/webauthn/options'&&post){let b={};try{b=await req.json()}catch{}const creds=JSON.parse(await env.KV.get('cred')||'[]');
if(b.kind==='create'&&!await isOwner(req,env))return J({error:'forbidden'},403);
return J({challenge:await chal(env),rpId:u.hostname,ids:creds.map(c=>c.id)})}
if(p==='/api/webauthn/register'&&post){if(!await isOwner(req,env))return J({error:'forbidden'},403);const b=await req.json();
if(b.alg!==-7||!await cdOk(env,u,b.clientDataJSON,'webauthn.create'))return J({error:'bad registration'},400);
const creds=JSON.parse(await env.KV.get('cred')||'[]').filter(c=>c.id!==b.id).slice(-4);creds.push({id:b.id,pk:b.pk});await env.KV.put('cred',JSON.stringify(creds));return J({ok:1})}
if(p==='/api/webauthn/login'&&post){const ip='rl:'+(req.headers.get('cf-connecting-ip')||'x'),n=+(await env.KV.get(ip)||0);if(n>=5)return J({error:'locked'},429);
try{const b=await req.json(),c=JSON.parse(await env.KV.get('cred')||'[]').find(x=>x.id===b.id);if(!c)throw 0;
const ad=unb(b.authenticatorData),cdb=unb(b.clientDataJSON),rp=new Uint8Array(await crypto.subtle.digest('SHA-256',E.encode(u.hostname)));
if(!await cdOk(env,u,b.clientDataJSON,'webauthn.get')||!eq(b64(ad.slice(0,32)),b64(rp))||!(ad[32]&1)||!(ad[32]&4))throw 0;
const h=new Uint8Array(await crypto.subtle.digest('SHA-256',cdb)),k=await crypto.subtle.importKey('spki',unb(c.pk),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},k,der(unb(b.signature)),new Uint8Array([...ad,...h])))throw 0;
await env.KV.delete(ip);return session(env)}catch{await env.KV.put(ip,String(n+1),{expirationTtl:900});return J({error:'fingerprint failed'},401)}}
if(p==='/api/state'&&post){if(!await isOwner(req,env))return J({error:'forbidden'},403);const t=await req.text();if(t.length>9e5)return J({error:'too big'},413);try{const o=JSON.parse(t);if(!Array.isArray(o.posts)||!Array.isArray(o.thoughts)||!Array.isArray(o.scratch))throw 0}catch{return J({error:'bad state'},400)}await env.KV.put('state',t);return J({ok:1})}
if(p==='/api/upload'&&post){if(!await isOwner(req,env))return J({error:'forbidden'},403);const t=req.headers.get('content-type')||'';if(!/^image\/(jpeg|png|webp|gif)$/.test(t))return J({error:'image only'},415);const b=await req.arrayBuffer();if(b.byteLength>8e6)return J({error:'too big'},413);const id=crypto.randomUUID().replace(/-/g,'').slice(0,16);await env.KV.put('img:'+id,b,{metadata:{t}});return J({id})}
if(p==='/'){let h=PAGE;const st=await env.KV.get('state');if(st)h=h.replace(/(<script id="state" type="application\/json">)[\s\S]*?(<\/script>)/,(m,a,c)=>a+st.replace(/</g,'\\u003c')+c);
if(await isOwner(req,env))h=h.replace('window.OWNER=false','window.OWNER=true');
return new Response(h,{headers:{'content-type':'text/html;charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'same-origin'}})}
return Response.redirect(u.origin+'/',302)}};
