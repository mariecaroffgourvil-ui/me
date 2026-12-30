/* Connexion Google et données dans Supabase. La clé « publishable » est publique : la protection vient des règles de supabase.sql. */
const sb=window.supabase?.createClient('https://xsjzjircrythurcdbirj.supabase.co','sb_publishable_85qhypfV0SsRplqK8Q-eEQ_CfBVAywS',
  {auth:{flowType:'pkce',storageKey:'me-auth'}}); /* storageKey : session séparée de Folio */
let user=null;
const ok=r=>{if(r.error)throw r.error;return r.data};
const photos=(()=>{
  const urls=new Map(),bucket=()=>sb.storage.from('me-photos'),path=id=>user.id+'/'+id;
  const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
  const put=async(id,blob)=>{ok(await bucket().upload(path(id),blob,{upsert:true,contentType:blob.type||'image/jpeg'}));urls.set(id,URL.createObjectURL(blob))};
  const list=async()=>{const all=[];for(let offset=0;;offset+=100){const part=ok(await bucket().list(user.id,{limit:100,offset}));all.push(...part.map(f=>f.name));if(part.length<100)return all}};
  return{
    async load(){const ids=(await list()).filter(id=>!urls.has(id));if(!ids.length)return;
      ok(await bucket().createSignedUrls(ids.map(path),604800)).forEach((s,i)=>{if(s.signedUrl)urls.set(ids[i],s.signedUrl)})},
    url:id=>urls.get(id)||'',
    async upload(blob){const id=newId();await put(id,blob);return{id}},
    async delete(id){ok(await bucket().remove([path(id)]));urls.delete(id)},
    async dump(){const out={};for(const id of await list()){const b=ok(await bucket().download(path(id)));out[id]=await new Promise(done=>{const r=new FileReader();r.onload=()=>done(r.result);r.readAsDataURL(b)})}return out},
    async wipe(){const ids=await list();for(let i=0;i<ids.length;i+=100)ok(await bucket().remove(ids.slice(i,i+100).map(path)));urls.clear()},
    async restore(data){for(const[id,u]of Object.entries(data)){if(typeof u==='string'&&u.startsWith('data:image/'))await put(id,await(await fetch(u)).blob())}}
  };
})();
const files={async save({filename,data}){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}};
const cloud={
  async wipe(){ok(await sb.from('me_docs').delete().eq('user_id',user.id))},
  async read(){return ok(await sb.from('me_docs').select('doc,data,version'))},
  /* n'écrase jamais une version plus récente : renvoie false si un autre appareil a écrit entre-temps */
  async write(doc,data,version){
    if(!version){const r=await sb.from('me_docs').insert({user_id:user.id,doc,data,version:1});if(r.error?.code==='23505')return false;ok(r);return true}
    return ok(await sb.from('me_docs').update({data,version:version+1,updated_at:new Date().toISOString()}).eq('user_id',user.id).eq('doc',doc).eq('version',version).select('doc')).length>0}
};
function gate(msg,button,action){$('gate').hidden=false;document.querySelector('.shell').hidden=true;$('gate-msg').textContent=msg;typewrite();const b=$('gate-btn');b.hidden=!button;b.textContent=button||'';b.onclick=action}
const signIn=async()=>{const{error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});if(error)$('gate-msg').textContent=error.message};
async function signOut(){await Promise.all(DOCS.map(flush));if(DOCS.some(n=>state[n]?.dirty)){$('status').textContent='Pas encore enregistré : réessayez dans un instant';return}gcal.clear();await sb.auth.signOut({scope:'local'});location.reload()}
