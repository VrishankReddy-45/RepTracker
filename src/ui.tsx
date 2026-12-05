import {useEffect,useRef,useState,useId} from 'react';
import type {ReactNode,FormEvent} from 'react';
import {Activity,ArrowUpRight,BarChart3,Bell,CalendarDays,ChevronRight,Clock3,Droplet,Dumbbell,Flame,House,Menu,Moon,Plus,Scale,Settings as SettingsIcon,Sparkles,Sun,Target,Trophy,User,Utensils,X} from 'lucide-react';
import {BarChart,Bar,LineChart,Line,ResponsiveContainer,XAxis,YAxis,Tooltip,CartesianGrid} from 'recharts';
import {blank,categories,foods,fmt,key,mealTypes,goalTypes,nutrients,labels,pretty} from './model';
import type {Entry,Kind} from './model';
export const sections = [['Overview',House],['Workouts',Dumbbell],['Nutrition',Utensils],['My Goals',Target],['Analytics',BarChart3],['AI Coach',Sparkles],['Achievements',Trophy],['Weekly Reports',CalendarDays],['Profile',User],['Settings',SettingsIcon]] as const;
export const kindNames:Record<Kind,string>={workout:'workout',meal:'meal',water:'water',weight:'weight',goal:'goal',routine:'routine',rest:'rest day'};
export function Brand(){return <a href="#" className="brand"><span><Activity size={22}/></span>RepTrack <strong>PRO</strong></a>;}
export function Landing({enter}:{enter:(demo:boolean)=>void}){
 const features=[['Workout tracking','Build routines, log sets, and see your training volume grow.',Dumbbell,'workout'],['Smart nutrition','Track meals, macros, and hydration in one place.',Utensils,'food'],['Progress & achievements','See your weekly trends and earn badges as good habits stick.',Trophy,''],['AI fitness coach','Review your week and get general fitness guidance when the AI service is connected.',Sparkles,'']] as const;
 return <div className="landing"><header className="landing-nav"><Brand/><nav><a href="#features">Features</a><a href="#how">How it works</a><a href="#faq">FAQ</a></nav><button className="outline" onClick={()=>enter(false)}>Open tracker</button></header><section className="landing-hero"><div className="landing-copy"><p className="eyebrow"><span/> FITNESS & NUTRITION</p><h1>TRAIN SMARTER.<br/>EAT BETTER.<br/><em>BECOME STRONGER.</em></h1><p>Your complete AI-powered fitness companion. Track workouts, master nutrition, crush your goals, and see your progress like never before.</p><div className="actions"><button className="primary" onClick={()=>enter(false)}>Start Your Journey <ChevronRight size={18}/></button><button className="outline" onClick={()=>enter(true)}>Explore Live Demo</button></div><small>Try the demo with sample records. No signup required.</small></div><div className="floating-card"><Activity size={20}/><div><b>Track your training</b><small>Workouts, nutrition, and goals</small></div></div></section>
 <section id="features" className="marketing"><p className="eyebrow">WHY REPTRACK PRO?</p><h2>Build habits you can see.</h2><div className="marketing-grid">{features.map(([title,description,Icon,photo])=><article className="card" key={title}>{photo&&<img loading="lazy" src={'/assets/'+photo+'.jpg'} alt={photo==='food'?'Grilled chicken and vegetables in a rice bowl':'Man training with dumbbells'}/>}<div><Icon size={23}/><h3>{title}</h3><p>{description}</p></div></article>)}</div></section>
 <section id="how" className="marketing"><p className="eyebrow">HOW IT WORKS</p><h2>Track. Analyze. Improve.</h2><div className="three">{[['Track','Add your workouts, meals, and water.'],['Analyze','Review your weekly activity and macro totals.'],['Improve','Set a goal and watch your progress build.']].map(([t,d])=><article className="card padded" key={t}><h3>{t}</h3><p>{d}</p></article>)}</div></section>
 <section id="faq" className="marketing"><h2>Frequently asked questions</h2>{[['What is in the demo?','Alex Morgan’s sample journal starts with 12 workouts, seven days of meals, and three goals. Changes save separately from your personal journal.'],['Can I enter my own nutrition targets?','Yes. Set calories, macros, and water targets in Settings. Food entries are editable estimates.'],['Can I save my weekly report?','Yes. Open Weekly Reports and choose Save as PDF in your browser’s print dialog.']].map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
 <section className="marketing final-cta"><h2>Ready to put in the work?</h2><button className="primary" onClick={()=>enter(true)}>Explore Live Demo</button></section><footer><Brand/><span>Fitness and nutrition tracking</span></footer></div>;
}
export function Shell({active,go,demo,name,light,toggle,children,notify}:{active:string;go:(s:string)=>void;demo:boolean;name:string;light:boolean;toggle:()=>void;children:ReactNode;notify:()=>void}){
 const [mobile,setMobile]=useState(false);
 const [search,setSearch]=useState('');
 const matches=sections.filter(([s])=>s.toLowerCase().includes(search.toLowerCase()));
 return <div className="shell"><aside className={'sidebar'+(mobile?' open':'')}><Brand/><p className="nav-label">WORKSPACE</p><nav aria-label="Workspace">{sections.map(([label,Icon])=><button key={label} className={active===label?'selected':''} aria-current={active===label?'page':undefined} onClick={()=>{go(label);setMobile(false);}}><Icon size={18}/>{label}</button>)}</nav><div className="sidebar-bottom"><div className="avatar">{name?name.split(' ').slice(0,2).map(p=>p[0]).join(''):'R'}</div><div><b>{name||'My tracker'}</b><small>{demo?'Demo workspace':'Personal workspace'}</small></div></div></aside>
 <main className="workspace"><header className="topbar"><button className="icon menu" aria-label="Toggle navigation" onClick={()=>setMobile(!mobile)}><Menu size={20}/></button><div className="breadcrumb">Workspace <ChevronRight size={14}/> <strong>{active}</strong></div><div className="tools"><div className="search"><input aria-label="Find a section" type="search" placeholder="Find a section" value={search} onChange={e=>setSearch(e.target.value)}/>{search&&<div className="search-results">{matches.length?matches.map(([s])=><button key={s} onClick={()=>{go(s);setSearch('');}}>{s}</button>):<span>No sections found</span>}</div>}</div><span className="today-date">{new Date().toLocaleDateString(undefined,{month:'short',day:'numeric',weekday:'short'})}</span><button className="icon" aria-label="Notifications" onClick={notify}><Bell size={18}/></button><button className="icon" onClick={toggle} aria-label={light?'Use dark theme':'Use light theme'}>{light?<Moon size={18}/>:<Sun size={18}/>}</button><button className="icon user-icon" aria-label="Profile" onClick={()=>go('Profile')}><User size={18}/></button></div></header>
 {demo&&<div className="demo-banner"><span/> Demo mode <small>Alex Morgan’s sample data. Changes stay in this demo.</small><a href="#personal">Switch to personal tracker</a></div>}
 <div className="content">{children}</div></main></div>;
}
export function Heading({tag,title,description,actions}:{tag?:string;title:string;description?:string;actions?:ReactNode}){
 return <div className="heading"><div>{tag&&<p className="eyebrow">{tag}</p>}<h1>{title}</h1>{description&&<p>{description}</p>}</div>{actions&&<div className="actions">{actions}</div>}</div>;
}
export function Card({title,detail,children,className='',extra}:{title?:string;detail?:string;children:ReactNode;className?:string;extra?:ReactNode}){
 return <section className={'card padded '+className}>{(title||extra)&&<header className="card-head"><div><h2>{title}</h2>{detail&&<p>{detail}</p>}</div>{extra}</header>}{children}</section>;
}
export function Meter({label,value,target,unit='',color='var(--lime)'}:{label:string;value:number;target:number;unit?:string;color?:string}){
 return <div className="meter"><div><strong>{label}</strong><span>{fmt(value)}{target?' / '+fmt(target):''} {unit}</span></div><div className="track"><div style={{width:(target?Math.min(100,value/target*100):0)+'%',background:color}}/></div></div>;
}
export function Ring({value,target,size=112,label='kcal logged'}:{value:number;target:number;size?:number;label?:string}){
 const progress=target?Math.min(1,value/target):0;
 const id=useId();
 return <div className="ring" style={{width:size,height:size}} role="img" aria-label={fmt(value)+' '+label+(target?' of '+fmt(target):'')}><svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id={id}><stop stopColor="#b9ef43"/><stop offset="1" stopColor="#e3ffa3"/></linearGradient></defs><circle cx="50" cy="50" r="44" fill="none" stroke="var(--elevated)" strokeWidth="7"/><circle cx="50" cy="50" r="44" fill="none" stroke={'url(#'+id+')'} strokeWidth="7" strokeLinecap="round" pathLength="1" strokeDasharray={progress+' 1'}/></svg><div><strong>{fmt(value)}</strong><small>{label}</small></div></div>;
}
export function Chart({data,field,label,variant='bar',color='#c7f36b'}:{data:Array<{date:string;[key:string]:string|number|boolean|null}>;field:string;label:string;variant?:'line'|'bar';color?:string}){
 const Grid=<CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4"/>;
 const X=<XAxis dataKey="date" tickFormatter={pretty} tick={{fill:'var(--muted)',fontSize:12}} minTickGap={22} tickLine={false} axisLine={false}/>;
 const Y=<YAxis tick={{fill:'var(--muted)',fontSize:12}} width={38} tickLine={false} axisLine={false}/>;
 const tip=<Tooltip labelFormatter={value=>pretty(String(value))} cursor={{fill:'var(--elevated)',opacity:.45}} contentStyle={{background:'var(--card)',border:'1px solid var(--border)',borderRadius:10,color:'var(--text)'}} itemStyle={{color:'var(--text)'}}/>;
 const motion=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 return <div className="chart" aria-label={label}><ResponsiveContainer width="100%" height={205} minWidth={1}>{variant==='bar'?<BarChart data={data}>{Grid}{X}{Y}{tip}<Bar name={label} dataKey={field} fill={color} radius={[5,5,0,0]} maxBarSize={37} isAnimationActive={motion}/></BarChart>:<LineChart data={data}>{Grid}{X}{Y}{tip}<Line name={label} dataKey={field} stroke={color} strokeWidth={3} dot={{r:3}} connectNulls isAnimationActive={motion}/></LineChart>}</ResponsiveContainer></div>;
}
export function Modal({title,close,children}:{title:string;close:()=>void;children:ReactNode}){
 const ref=useRef<HTMLDialogElement>(null);
 const id=useId();
 useEffect(()=>{const dialog=ref.current;dialog?.showModal();return ()=>dialog?.close();},[]);
 return <dialog ref={ref} aria-labelledby={id} onCancel={e=>{e.preventDefault();close();}}><div className="dialog-head"><h2 id={id}>{title}</h2><button className="icon" type="button" aria-label="Close" onClick={close}><X size={21}/></button></div>{children}</dialog>;
}
export function Num({label,value,update,min=0,max=100000,step=.1,required=false}:{label:string;value:number;update:(n:number)=>void;min?:number;max?:number;step?:number;required?:boolean}){
 return <label>{label}<input type="number" min={min} max={max} step={step} required={required} value={value||''} onChange={e=>update(Number(e.target.value))}/></label>;
}
export function Select({label,value,options,update}:{label:string;value:string;options:readonly string[];update:(s:string)=>void}){
 return <label>{label}<select value={value} onChange={e=>update(e.target.value)}>{options.map(o=><option key={o}>{o}</option>)}</select></label>;
}
export function EditEntry({kind,initial,close,save,metric=true,favorites=[]}:{kind:Kind;initial?:Entry;close:()=>void;save:(e:Entry)=>Promise<boolean>;metric?:boolean;favorites?:Entry[]}){
 const [item,setItem]=useState(()=>initial||{...blank(kind),category:kind==='meal'?mealTypes[0]:kind==='goal'?goalTypes[0]:categories[0]});
 const [find,setFind]=useState('');
 const [busy,setBusy]=useState(false);
 const factor=metric?1:2.2046226218;
 function update<K extends keyof Entry>(field:K,value:Entry[K]){setItem(old=>({...old,[field]:value}));}
 function number(label:string,field:'amount'|'target'|'minutes'|'burn'|'sets'|'reps'|'load'|'distance'|'calories'|'portion'|typeof nutrients[number],min=0,step=.1,max=100000){
  const multiplier=field==='load'||(field==='amount'&&kind==='weight')?factor:field==='distance'&&!metric ? 0.621371 : 1;
  return <Num key={field} label={label} value={Math.round(item[field]*multiplier*100)/100} update={n=>update(field,n/multiplier)} min={min} step={step} max={max} required={min>0}/>;
 }
 async function submit(event:FormEvent){
  event.preventDefault();const name=item.name.trim();
  if(['meal','workout','goal','routine'].includes(kind)&&!name) return;
  setBusy(true);const ok=await save({...item,name:name||kindNames[kind],id:item.id||crypto.randomUUID()});setBusy(false);if(ok)close();
 }
 const candidateFoods=[...foods,...favorites.filter((e,i,list)=>list.findIndex(row=>row.name===e.name)===i&& !foods.some(f=>f.name===e.name))];
 return <Modal title={(initial?'Edit ':'Log ')+kindNames[kind]} close={close}><form className="form" onSubmit={submit}>
 {kind==='meal'&&<div className="food-search"><label>Food search <input value={find} onChange={e=>setFind(e.target.value)} placeholder="Try paneer, chicken, or oats"/></label>{find.trim()&&<div>{candidateFoods.filter(f=>f.name.toLowerCase().includes(find.trim().toLowerCase())).map(f=><button className="outline" type="button" key={f.name} onClick={()=>{setItem(old=>({...old,name:f.name,calories:f.calories,protein:f.protein,carbs:f.carbs,fat:f.fat,fiber:f.fiber}));setFind('');}}>{f.name}</button>)}</div>}<small>Nutrition values are estimates per serving. Edit them to match your portion or label.</small></div>}
 {['meal','workout','goal','routine'].includes(kind)&&<label>{kind==='meal'?'Meal':'Name'}<input required maxLength={100} value={item.name} onChange={e=>update('name',e.target.value)}/></label>}
 <div className="form-grid"><label>{kind==='goal'?'Deadline':kind==='routine'?'Planned date':'Date'}<input required type="date" max={['goal','routine','rest'].includes(kind)?undefined:key()} value={item.date} onChange={e=>update('date',e.target.value)}/></label>
 {kind==='meal'&&<Select label="Meal category" value={item.category} options={mealTypes} update={v=>update('category',v)}/>}
 {['workout','routine'].includes(kind)&&<Select label="Training type" value={item.category} options={categories} update={v=>update('category',v)}/>}
 {kind==='goal'&&<Select label="Progress source" value={item.category} options={goalTypes} update={v=>update('category',v)}/>}
 {kind==='meal'&&<>{number('Servings','portion',.1)}{number('Calories per serving','calories')}{nutrients.map(n=>number(labels[n]+' per serving (g)',n))}</>}
 {['workout','routine'].includes(kind)&&<>{number('Minutes','minutes',1,1,1440)}<Select label="Intensity" value={item.intensity} options={['Light','Moderate','Vigorous']} update={v=>update('intensity',v)}/>{number('Sets','sets',0,1)}{number('Reps per set','reps',0,1)}{number('Weight lifted ('+(metric?'kg':'lb')+')','load')}{number('Distance ('+(metric?'km':'mi')+')','distance')}{kind==='workout'&&number('Estimated calories burned (optional)','burn')}</>}
 {kind==='water'&&number('Water (mL)','amount',1,1,20000)}{kind==='weight'&&number('Weight ('+(metric?'kg':'lb')+')','amount',1,.1,2000)}
 {kind==='goal'&&<>{number('Target','target',.1)}{item.category==='Manual'&&number('Current progress','amount')}</>}
 </div>{kind==='meal'&&<label className="check"><input type="checkbox" checked={item.favorite} onChange={e=>update('favorite',e.target.checked)}/> Save as favorite</label>}
 <label>Notes <textarea maxLength={600} rows={2} value={item.notes} onChange={e=>update('notes',e.target.value)}/></label><button className="primary" disabled={busy}>{busy?'Saving…':'Save '+kindNames[kind]}</button></form></Modal>;
}
export const quick = [['workout','Log workout',Dumbbell],['meal','Add meal',Utensils],['water','Add water',Droplet],['weight','Update weight',Scale]] as const;
export {Activity,ArrowUpRight,Clock3,Flame,Plus,Sparkles,Trophy};
