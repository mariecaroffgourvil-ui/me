/* Google Agenda en lecture seule. Le jeton Google dure environ 1 h ; les événements restent en cache sur l'appareil. */
const GSCOPE='https://www.googleapis.com/auth/calendar.readonly';
const jget=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const gcal={
  msg:'',
  cache(){const c=jget('me-gcal');return c&&user&&c.uid===user.id?c:null},
  events(){return gcal.cache()?.events||[]},
  token(){const t=jget('me-gtoken');return t&&user&&t.uid===user.id&&t.exp>Date.now()?t.t:null},
  async connect(){localStorage.setItem('me-cal-pending','1');const{error}=await sb.auth.signInWithOAuth({provider:'google',options:{scopes:GSCOPE,redirectTo:location.origin+location.pathname,queryParams:{login_hint:user.email,include_granted_scopes:'true',...(localStorage.getItem('me-cal-consent')?{prompt:'consent'}:{})}}});if(error){gcal.msg=error.message;render()}},
  capture(session){if(!localStorage.getItem('me-cal-pending'))return;localStorage.removeItem('me-cal-pending');if(session?.provider_token)localStorage.setItem('me-gtoken',JSON.stringify({uid:session.user.id,t:session.provider_token,exp:Date.now()+55*60000}))},
  async sync(){const t=gcal.token();if(!t)return;
    const api=async(path,q)=>{const r=await fetch('https://www.googleapis.com/calendar/v3/'+path+'?'+new URLSearchParams(q),{headers:{Authorization:'Bearer '+t}});if(!r.ok)throw{status:r.status,body:await r.text()};return r.json()};
    try{
      const cals=(await api('users/me/calendarList',{maxResults:'250'})).items.filter(c=>c.selected||c.primary),out=[];
      for(const c of cals){let page='';do{
        const j=await api('calendars/'+encodeURIComponent(c.id)+'/events',{timeMin:'2026-12-01T00:00:00Z',timeMax:'2028-01-01T00:00:00Z',singleEvents:'true',maxResults:'2500',...(page?{pageToken:page}:{})});
        for(const e of j.items||[]){if(e.status==='cancelled')continue;const title=e.summary||'(Sans titre)';
          if(e.start.date){let d=dt(e.start.date);const end=e.end.date;for(let i=0;i<60&&iso(d)<end;i++){out.push({id:e.id,d:iso(d),t:title,g:true});d.setDate(d.getDate()+1)}}
          else{const s=new Date(e.start.dateTime);out.push({id:e.id,d:iso(s),time:s.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}),t:title,g:true})}}
        page=j.nextPageToken}while(page)}
      localStorage.setItem('me-gcal',JSON.stringify({uid:user.id,at:Date.now(),events:out}));gcal.msg='';localStorage.removeItem('me-cal-consent');
    }catch(e){const off=/accessNotConfigured|SERVICE_DISABLED|has not been used|is disabled/i.test(e.body||'');
      /* accès refusé : on oublie le jeton pour que « Connecter » redemande l'autorisation */
      if(e.status===401||(e.status===403&&!off)){localStorage.removeItem('me-gtoken');if(e.status===403)localStorage.setItem('me-cal-consent','1')}
      gcal.msg=off?'Activez « Google Calendar API » dans Google Cloud, puis réessayez.':e.status===403?'Touchez à nouveau « Connecter » et cochez l’accès à l’agenda.':'Agenda non actualisé.'}
    render()},
  clear(){['me-gcal','me-gtoken','me-cal-pending'].forEach(k=>localStorage.removeItem(k))}
};
ACT.gcal=()=>{gcal.token()?gcal.sync():gcal.connect()};
ACT.gcaloff=()=>gcal.clear();
