import {useEffect,useState} from 'react';
import type {FormEvent} from 'react';
import {createRoot} from 'react-dom/client';
import {Bell,Sparkles} from 'lucide-react';
import {createJournal,fmt,history,intents,categories,key,labels,nutrients,shift,streaks} from './model';
import type {Entry,Journal,Kind,Message,Profile,Settings} from './model';
import {Landing,Shell,Modal,EditEntry,Heading,Card,Num,Select,sections,kindNames} from './ui';
import {Overview,Workouts,Nutrition,Goals,Analytics,Achievements,Reports,awards,metricName} from './views';
import './style.css';
const actions=['Planned workouts','Meal logging','Water intake','Goal milestones','Achievements','Weekly reports'];
const prompts=['Create a beginner gym plan','Suggest high-protein vegetarian meals','Analyze my weekly workout progress','Recommend a home workout','Help me improve consistency'];
type Mode='demo'|'personal'|'account';
const namespace=(mode:Mode)=>'reptrack-pro:'+mode;
const apiBase=import.meta.env.VITE_API_URL?.replace(/\/$/,'') ?? '';
async function api(path:string,body?:unknown,method?:string){
 const response=await fetch(apiBase+'/api/'+path,{method:method??(body===undefined?'GET':'POST'),headers:{'Content-Type':'application/json'},credentials:'include',body:body===undefined?undefined:JSON.stringify(body)});
 if(!response.headers.get('content-type')?.includes('application/json'))throw new Error('The RepTrack server is unavailable.');
 const result=await response.json();
 if(!response.ok)throw new Error(typeof result.detail==='string'?result.detail:'Request could not be completed.');
 return result;
}
function load(mode:Mode):Journal{
 if(mode==='account')return createJournal(false);
 try{const cache=localStorage.getItem(namespace(mode));if(cache)return JSON.parse(cache);}catch{}
 return createJournal(mode==='demo');
}
function route():{mode:Mode|null;page:(typeof sections)[number][0]}{
 const [kind,section]=location.hash.slice(1).split('/');
 const mode=kind==='demo'||kind==='personal'||kind==='account'?kind:null;
 const page=sections.find(([label])=>label.toLowerCase().replaceAll(' ','-')===section)?.[0]??'Overview';
 return {mode,page};
}
function App(){
 const [locationState,setLocation]=useState(route);
 const {mode,page}=locationState;
 const [data,setData]=useState<Journal>(()=>load(mode??'personal'));
 const [editing,setEditing]=useState<{kind:Kind;entry?:Entry}>(),[deleting,setDeleting]=useState<Entry>();
 const [panel,setPanel]=useState<'notifications'|'auth'|'clear'|null>(null);
 const [toast,setToast]=useState('');
 const [coachReady,setCoachReady]=useState(false);
 const [accountPending,setAccountPending]=useState(mode==='account');
 const [serverReady,setServerReady]=useState(false);
 const [accountError,setAccountError]=useState('');
 useEffect(()=>{function change(){setLocation(route());setEditing(undefined);setDeleting(undefined);setPanel(null);if(route().mode)window.scrollTo(0,0);}window.addEventListener('hashchange',change);return()=>window.removeEventListener('hashchange',change);},[]);
 useEffect(()=>{let active=true;if(!mode)return;
  if(mode==='account'){
   api('journal').then((saved:Journal)=>{if(active){setData(saved);setAccountError('');}}).catch(error=>{if(active)setAccountError(error.message);}).finally(()=>{if(active)setAccountPending(false);});
  }
  api('health').then(status=>{if(active){setServerReady(true);setCoachReady(Boolean(status.coach));}}).catch(()=>{if(active){setServerReady(false);setCoachReady(false);}});
  return()=>{active=false;};
 },[mode]);
 useEffect(()=>{document.documentElement.dataset.theme=mode&&data.settings.light?'light':'dark';},[mode,data.settings.light]);
 useEffect(()=>{if(!toast)return;const id=setTimeout(()=>setToast(''),4200);return()=>clearTimeout(id);},[toast]);
 const changeMode=(next:Mode)=>{
  setAccountPending(next==='account');setData(load(next));setLocation({mode:next,page:'Overview'});location.hash=next;
 };
 useEffect(()=>{const listener=()=>{const next=route().mode;if(next!==mode&&next){setAccountPending(next==='account');setData(load(next));}};window.addEventListener('hashchange',listener);return()=>window.removeEventListener('hashchange',listener);},[mode]);
 const save=async(next:Journal,message?:string)=>{
  try{
   if(mode==='account')await api('journal',next,'PUT');
   else if(mode)localStorage.setItem(namespace(mode),JSON.stringify(next));
   setData(next);if(message)setToast(message);return true;
  }catch(error){setToast(error instanceof Error?error.message:'Could not save your changes.');return false;}
 };
 const go=(next:string)=>{location.hash=mode+'/'+next.toLowerCase().replaceAll(' ','-');};
 const open=(kind:Kind,entry?:Entry)=>setEditing({kind,entry});
 const remove=(entry:Entry)=>setDeleting(entry);
 const saveEntry=async(entry:Entry)=>{
  const exists=data.entries.some(e=>e.id===entry.id);
  const entries=exists?data.entries.map(e=>e.id===entry.id?entry:e):[...data.entries,entry];
  const next={...data,entries};
  const prior=awards(data);
  const unlocked=awards(next).find(([name,,on])=>on&&!prior.find(a=>a[0]===name)?.[2]);
  return save(next,unlocked?'Saved · Badge unlocked: '+unlocked[0]:exists?'Changes saved.':'Entry saved.');
 };
 async function logout(){try{await api('auth/logout',{});changeMode('personal');setToast('Signed out.');}catch(error){setToast((error as Error).message);}}
 if(!mode)return <Landing enter={demo=>changeMode(demo?'demo':'personal')}/>;
 if(mode==='account'&&(accountPending||accountError))return <main className="marketing"><Heading title={accountPending?'Loading account…':'Account access'}/>{accountError&&<><p role="alert">{accountError}</p><button className="primary" onClick={()=>changeMode('personal')}>Open personal tracker</button></>}</main>;
 const units=data.settings.units==='metric';
 const view=(()=>{
  switch(page){
   case 'Workouts':return <Workouts data={data} open={open} remove={remove} complete={e=>open('workout',{...e,kind:'workout',id:'',date:key()})}/>;
   case 'Nutrition':return <Nutrition data={data} open={open} remove={remove}/>;
   case 'My Goals':return <Goals data={data} open={open} remove={remove}/>;
   case 'Analytics':return <Analytics data={data} open={open} remove={remove}/>;
   case 'Achievements':return <Achievements data={data}/>;
   case 'Weekly Reports':return <Reports data={data}/>;
   case 'AI Coach':return <Coach data={data} mode={mode} available={coachReady} save={save}/>;
   case 'Profile':return <ProfilePage data={data} save={save} newUser={!data.profile.name}/>;
   case 'Settings':return <SettingsPage key={mode} data={data} mode={mode} save={save} account={()=>setPanel('auth')} clear={()=>setPanel('clear')} logout={logout} serverReady={serverReady}/>;
   default:return <Overview data={data} open={open} go={go}/>;
  }
 })();
 const upcoming=data.entries.filter(e=>e.kind==='routine'&&e.date>=key()).sort((a,b)=>a.date.localeCompare(b.date));
 const daily=history(data.entries,1)[0];
 const notices = [
  ...(data.settings.reminders.includes('Planned workouts')?upcoming.slice(0,4).map(e=>e.name+' · '+e.date):[]),
  ...(data.settings.reminders.includes('Meal logging')&&!daily.meals?['No meals logged today.']:[]),
  ...(data.settings.reminders.includes('Water intake')&&data.settings.water>daily.water?['Water remaining today: '+fmt(data.settings.water-daily.water)+' mL.']:[]),
  ...(data.settings.reminders.includes('Goal milestones')?data.entries.filter(e=>e.kind==='goal'&&e.date>=key()&&e.date<=key(shift(new Date(),3))).map(e=>e.name+' is due '+e.date+'.'):[]),
  ...(data.settings.reminders.includes('Achievements')?awards(data).filter(a=>a[2]).map(a=>'Unlocked · '+a[0]):[]),
  ...(data.settings.reminders.includes('Weekly reports')?['Your weekly activity report is available.']:[])
 ];
 return <><Shell active={page} go={go} demo={mode==='demo'} name={data.profile.name} light={data.settings.light} toggle={()=>void save({...data,settings:{...data.settings,light:!data.settings.light}})} notify={()=>setPanel('notifications')}>{mode==='personal'&&!data.profile.name&&page==='Overview'&&<div className="setup"><b>Set up your personal tracker</b><button className="outline" onClick={()=>go('Profile')}>Set up profile</button><button className="subtle" onClick={()=>setPanel('auth')}>Account access</button></div>}{view}</Shell>
 {editing&&<EditEntry kind={editing.kind} initial={editing.entry} close={()=>setEditing(undefined)} save={saveEntry} metric={units} favorites={data.entries.filter(e=>e.kind==='meal'&&e.favorite)}/>}
 {deleting&&<Modal title={'Delete '+kindNames[deleting.kind]+'?'} close={()=>setDeleting(undefined)}><p>{deleting.name} will be removed from your journal.</p><div className="actions"><button className="outline" onClick={()=>setDeleting(undefined)}>Cancel</button><button className="outline danger" onClick={async()=>{if(await save({...data,entries:data.entries.filter(e=>e.id!==deleting.id)},'Entry removed.'))setDeleting(undefined);}}>Delete entry</button></div></Modal>}
 {panel==='notifications'&&<Modal title="Notifications" close={()=>setPanel(null)}>{notices.length?notices.map((n,i)=><p className="notice" key={i}><Bell size={17}/>{n}</p>):<p>No current reminders. Turn on the reminders you want in Settings.</p>}<button className="outline" onClick={()=>go('Settings')}>Reminder settings</button></Modal>}
 {panel==='auth'&&<Auth close={()=>setPanel(null)} onLogin={()=>changeMode('account')} mode={mode}/>}
 {panel==='clear'&&<Modal title={mode==='account'?'Delete your account?':'Clear this journal?'} close={()=>setPanel(null)}><p>This permanently removes the records in this workspace.</p><button className="outline danger" onClick={async()=>{if(mode==='account'){try{await api('auth/account',undefined,'DELETE');changeMode('personal');setPanel(null);setToast('Account deleted.');}catch(e){setToast((e as Error).message);}}else if(await save(createJournal(mode==='demo'),'Journal reset.'))setPanel(null);}}>{mode==='account'?'Delete account':mode==='demo'?'Reset demo':'Clear personal journal'}</button></Modal>}
 <div role="status" className={'toast'+(toast?' show':'')}>{toast}</div></>;
}
type Save=(journal:Journal,message?:string)=>Promise<boolean>;
function ProfilePage({data,save,newUser}:{data:Journal;save:Save;newUser:boolean}){
 const [profile,setProfile]=useState(data.profile);
 function update<K extends keyof Profile>(field:K,value:Profile[K]){setProfile({...profile,[field]:value});}
 return <><Heading tag="PERSONAL PROFILE" title={newUser?'Set up your profile':'Profile'} description="Set your preferences so training plans and meal ideas fit your routine."/>
 <div className="dashboard-grid"><Card title="Fitness profile"><form className="form" onSubmit={async e=>{e.preventDefault();const ok=await save({...data,profile:{...profile,name:profile.name.trim()}},'Profile saved.');if(ok)setProfile({...profile,name:profile.name.trim()});}}><div className="form-grid"><label>Name<input required maxLength={80} value={profile.name} onChange={e=>update('name',e.target.value)}/></label><Num label="Age" value={profile.age} update={n=>update('age',n)} max={120} step={1}/><Num label="Height (cm)" value={profile.height} update={n=>update('height',n)} max={300}/><Num label="Starting weight (kg)" value={profile.weight} update={n=>update('weight',n)} max={1000}/><Select label="Activity level" value={profile.activity} options={['Low','Moderate','High']} update={v=>update('activity',v)}/><Select label="Experience" value={profile.experience} options={['Beginner','Intermediate','Advanced']} update={v=>update('experience',v)}/><Select label="Main fitness goal" value={profile.intent} options={intents} update={v=>update('intent',v)}/><Select label="Preferred workout type" value={profile.preference} options={categories} update={v=>update('preference',v)}/><Select label="Dietary preference" value={profile.diet} options={['No preference','Vegetarian','Vegan','High protein','Halal','Gluten free']} update={v=>update('diet',v)}/><Num label="Preferred sessions per week" value={profile.frequency} update={n=>update('frequency',n)} min={1} max={14} step={1}/></div><button className="primary">Save profile</button></form></Card><div><Card title="Suggested starting point"><p>Plan {profile.frequency||1} {profile.preference.toLowerCase()} sessions per week based on the schedule you selected. You can adjust the frequency in My Goals or plan dates in Workouts.</p><p>Set nutrition targets in Settings using values that suit your needs.</p></Card><Card title="Training summary"><p>{data.entries.filter(e=>e.kind==='workout').length} workouts · {streaks(data.entries).current} active streak days</p><p>{awards(data).filter(a=>a[2]).map(a=>a[0]).join(' · ')||'No badges unlocked yet'}</p></Card></div></div></>;
}
function SettingsPage({data,mode,save,account,clear,logout,serverReady}:{data:Journal;mode:Mode;save:Save;account:()=>void;clear:()=>void;logout:()=>void;serverReady:boolean}){
 const [settings,setSettings]=useState(data.settings);
 useEffect(()=>setSettings(data.settings),[data.settings]);
 function update<K extends keyof Settings>(field:K,value:Settings[K]){setSettings({...settings,[field]:value});}
 function toggle(field:'reminders'|'widgets',item:string){update(field,settings[field].includes(item)?settings[field].filter(i=>i!==item):[...settings[field],item]);}
 function exportData(){
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download='reptrack-'+mode+'-'+key()+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 return <><Heading tag="PREFERENCES" title="Settings" description="Choose targets, appearance, and reminders for this workspace."/>
 <form className="form" onSubmit={e=>{e.preventDefault();void save({...data,settings},'Settings saved.');}}><div className="dashboard-grid"><Card title="Daily targets" detail="Leave a field empty to track totals without a target."><div className="form-grid"><Num label="Calories (kcal)" value={settings.calories} update={n=>update('calories',n)}/>{nutrients.map(n=><Num key={n} label={labels[n]+' (g)'} value={settings[n]} update={v=>update(n,v)}/>)}<Num label="Water (mL)" value={settings.water} update={n=>update('water',n)}/></div></Card><Card title="Appearance"><Select label="Theme" options={['Dark','Light']} value={settings.light?'Light':'Dark'} update={v=>update('light',v==='Light')}/><Select label="Measurement units" options={['Metric','Imperial']} value={settings.units==='metric'?'Metric':'Imperial'} update={v=>update('units',v.toLowerCase())}/></Card><Card title="In-app reminders">{actions.map(a=><label className="check" key={a}><input type="checkbox" checked={settings.reminders.includes(a)} onChange={()=>toggle('reminders',a)}/>{a}</label>)}</Card><Card title="Overview metric cards">{metricName.map(m=><label className="check" key={m}><input type="checkbox" checked={settings.widgets.includes(m)} onChange={()=>toggle('widgets',m)}/>{m}</label>)}</Card></div><button className="primary">Save settings</button></form>
 <Card title="Privacy & account" detail={mode==='account'?'This journal is saved to your account.':'This journal is stored in this browser.'}><div className="actions"><button className="outline" onClick={exportData}>Export journal</button><button className="outline" onClick={account}>{mode==='account'?'Change password':'Sign in or create account'}</button>{mode==='account'&&<button className="outline" onClick={logout}>Sign out</button>}<button className="outline danger" onClick={clear}>{mode==='account'?'Delete account':mode==='demo'?'Reset demo':'Clear personal journal'}</button></div>{!serverReady&&<p>Account access requires the local RepTrack server.</p>}</Card></>;
}
function Auth({close,onLogin,mode}:{close:()=>void;onLogin:()=>void;mode:Mode}){
 const [action,setAction]=useState(mode==='account'?'Change password':'Sign in'),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();setBusy(true);setError('');
  const fields=Object.fromEntries(new FormData(e.currentTarget));
  try{
   if(action==='Change password'){await api('auth/password',fields);close();}
   else if(action==='Reset password'){await api('auth/reset',fields);setAction('Sign in');setError('Password changed. Sign in with your new password.');}
   else {await api(action==='Create account'?'auth/signup':'auth/login',fields);onLogin();}
  }catch(e){setError((e as Error).message);}finally{setBusy(false);}
 }
 return <Modal title={action} close={close}><form className="form" onSubmit={submit}><div className="form-grid">{action!=='Change password'&&<label>Email<input type="email" required autoComplete="email" name="email"/></label>}{action==='Reset password'&&<label>Recovery code<input required name="code"/></label>}{action==='Create account'&&<label>Recovery code (save this privately)<input required minLength={16} name="code" autoComplete="new-password"/></label>}<label>{action==='Change password'?'Current password':'Password'}<input type="password" minLength={action==='Create account'||action==='Reset password'?12:1} maxLength={128} required name="password" autoComplete={action==='Sign in'||action==='Change password'?'current-password':'new-password'}/></label>{action==='Change password'&&<label>New password<input type="password" required minLength={12} maxLength={128} name="new_password" autoComplete="new-password"/></label>}</div>{error&&<p role="status">{error}</p>}<button className="primary" disabled={busy}>{busy?'Working…':action}</button></form>{mode!=='account'&&<div className="actions">{['Sign in','Create account','Reset password'].filter(a=>a!==action).map(a=><button key={a} className="subtle" onClick={()=>{setAction(a);setError('');}}>{a}</button>)}</div>}</Modal>;
}
function Coach({data,mode,available,save}:{data:Journal;mode:Mode;available:boolean;save:Save}){
 const [question,setQuestion]=useState(''),[pending,setPending]=useState(false),[error,setError]=useState('');
 async function ask(content:string){
  const text=content.trim();if(!text||pending||!available)return;setError('');setPending(true);
  const messages:Message[]=[...data.messages,{role:'user',text}];
  try{
   const recent=history(data.entries,7).map(d=>({date:d.date,minutes:d.minutes,workouts:d.workouts,calories:d.calories,protein:d.protein,meals:d.meals}));
   const result=await api('coach',{messages:messages.slice(-16),recent,preferences:{experience:data.profile.experience,goal:data.profile.intent,diet:data.profile.diet,frequency:data.profile.frequency},demo:mode==='demo'});
   if(await save({...data,messages:[...messages,{role:'assistant',text:result.text}]}))setQuestion('');
  }catch(e){setError((e as Error).message);}finally{setPending(false);}
 }
 return <><Heading tag="GUIDANCE" title="AI fitness coach" description="Get general fitness guidance based on the preferences and recent logs you choose to share."/><Card title="RepTrack Coach" extra={<div className="stat-icon lime"><Sparkles size={20}/></div>}>{!available&&<div className="notice">Live coaching is unavailable. Add a Gemini API key to the server configuration to enable it.</div>}<p className="muted">Coaching is for general wellness. Avoid sharing private medical details.</p><div className="chat" aria-live="polite">{data.messages.map((m,i)=><article key={i} className={m.role}><b>{m.role==='user'?'You':'RepTrack Coach'}</b><p>{m.text}</p></article>)}{pending&&<p>RepTrack Coach is responding…</p>}</div><div className="actions prompts">{prompts.map(p=><button className="outline" disabled={!available||pending} key={p} onClick={()=>void ask(p)}>{p}</button>)}</div><form className="chat-form" onSubmit={e=>{e.preventDefault();void ask(question);}}><input aria-label="Question for the coach" placeholder="Ask about your training or meals" value={question} maxLength={2000} onChange={e=>setQuestion(e.target.value)} disabled={!available||pending}/><button className="primary" disabled={!available||pending||!question.trim()}>Send</button></form>{error&&<p role="alert">{error}</p>}</Card></>;
}
createRoot(document.getElementById('root')!).render(<App/>);
