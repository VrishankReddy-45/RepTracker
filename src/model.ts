export const categories = ['Strength','Cardio','Running','Cycling','Yoga','HIIT','Swimming','Custom'];
export const mealTypes = ['Breakfast','Lunch','Dinner','Snacks'];
export const nutrients = ['protein','carbs','fat','fiber'] as const;
export type Nutrient = typeof nutrients[number];
export const labels = {protein:'Protein',carbs:'Carbs',fat:'Fats',fiber:'Fiber'};
export const goalTypes = ['Manual','Weekly workouts','Weekly minutes','Weekly meals','Weekly water days'];
export const intents = ['Build Healthy Habits','Lose Weight','Gain Muscle','Maintain Weight','Improve Endurance'];
export type Kind = 'workout'|'meal'|'water'|'weight'|'goal'|'routine'|'rest';
export type Entry = {id:string;kind:Kind;date:string;name:string;category:string;notes:string;amount:number;target:number;minutes:number;burn:number;sets:number;reps:number;load:number;distance:number;intensity:string;calories:number;protein:number;carbs:number;fat:number;fiber:number;portion:number;favorite:boolean};
export type Profile = {name:string;age:number;height:number;weight:number;activity:string;experience:string;intent:string;preference:string;diet:string;frequency:number;avatar:string};
export type Settings = {light:boolean;units:string;calories:number;protein:number;carbs:number;fat:number;fiber:number;water:number;reminders:string[];widgets:string[]};
export type Message = {role:'user'|'assistant';text:string};
export type Journal = {entries:Entry[];profile:Profile;settings:Settings;messages:Message[]};
export function key(d = new Date()){return [d.getFullYear(),d.getMonth()+1,d.getDate()].map((v)=>String(v).padStart(2,'0')).join('-');}
export const parse = (date:string) => new Date(date+'T12:00:00');
export function shift(d:Date, n:number){const copy=new Date(d);copy.setDate(copy.getDate()+n);return copy;}
export const week = (d:Date) => shift(d,-((d.getDay()+6)%7));
export const fmt = (n:number) => new Intl.NumberFormat(undefined,{maximumFractionDigits:1}).format(n);
export const pretty = (d:string) => d ? parse(d).toLocaleDateString(undefined,{month:'short',day:'numeric'}) : '';
export const sum = (rows:Entry[],field:keyof Entry) => rows.reduce((a,e)=>a+Number(e[field]||0),0);
export const blank = (kind:Kind):Entry => ({id:'',kind,date:key(),name:'',category:'',notes:'',amount:0,target:0,minutes:0,burn:0,sets:0,reps:0,load:0,distance:0,intensity:'Moderate',calories:0,protein:0,carbs:0,fat:0,fiber:0,portion:1,favorite:false});
export const foods = [
  {name:'Greek yogurt, berries & oats',calories:365,protein:26,carbs:47,fat:9,fiber:6},
  {name:'Grilled chicken & rice bowl',calories:610,protein:48,carbs:65,fat:18,fiber:8},
  {name:'Paneer tikka & roti',calories:520,protein:26,carbs:55,fat:23,fiber:8},
  {name:'Chana masala & brown rice',calories:560,protein:21,carbs:88,fat:14,fiber:15},
  {name:'Tofu & quinoa salad',calories:510,protein:32,carbs:50,fat:20,fiber:10},
  {name:'Idli & sambar',calories:320,protein:12,carbs:53,fat:7,fiber:6},
  {name:'Salmon, greens & potatoes',calories:660,protein:45,carbs:56,fat:28,fiber:8},
  {name:'Banana & peanut butter',calories:245,protein:7,carbs:31,fat:12,fiber:5},
  {name:'Berry fruit bowl',calories:190,protein:4,carbs:43,fat:2,fiber:8}
];
export function createJournal(demo:boolean):Journal {
  const profile:Profile={name:demo?'Alex Morgan':'',age:demo?29:0,height:demo?178:0,weight:demo?76:0,activity:'Moderate',experience:'Beginner',intent:intents[0],preference:'Strength',diet:'No preference',frequency:4,avatar:''};
  const settings:Settings={light:false,units:'metric',calories:demo?2300:0,protein:demo?150:0,carbs:demo?260:0,fat:demo?75:0,fiber:demo?30:0,water:demo?2500:0,reminders:[],widgets:['Daily calories','Workouts','Water','Streak']};
  const entries:Entry[]=[];
  const add=(kind:Kind, fields:Partial<Entry>)=>entries.push({...blank(kind),...fields,id:'sample-'+entries.length});
  if (demo) {
    const workoutNames=['Upper Body Strength','Tempo Run','Dumbbell Circuit','Full Body Strength','Zone 2 Cycling','Lower Body Strength','Weekend Run','Power Yoga','Barbell Fundamentals','HIIT Intervals','Push Day','Recovery Ride'];
    [0,2,3,5,6,8,9,11,12,14,17,20].forEach((ago,i)=>add('workout',{date:key(shift(new Date(),-ago)),name:workoutNames[i],category:categories[[0,2,0,0,3,0,2,4,0,5,0,3][i]],minutes:[45,36,42,55,40,51,32,30,47,25,46,27][i],burn:[240,282,221,290,267,280,247,110,245,210,246,172][i],sets:i%2?0:3,reps:i%2?0:10,load:i%2?0:22,distance:i%2?5:0}));
    for(let i=0;i<7;i++){
      const date=key(shift(new Date(),-i));
      const selections=i===0?[0,1,4]:[0,1+i%5,6,7];
      selections.forEach((f,j)=>add('meal',{...foods[f],date,category:mealTypes[j],favorite:f===1}));
      add('water',{date,name:'Water',amount:[1750,2500,2250,2550,2000,2500,1950][i]});
    }
    [0,4,8,13,18,24,29].forEach((i,j)=>add('weight',{date:key(shift(new Date(),-i)),name:'Weight',amount:76+j*.22}));
    add('goal',{name:'Train four times a week',category:goalTypes[1],date:key(shift(new Date(),6)),target:4,notes:'Build a rhythm with workouts that fit my week.'});
    add('goal',{name:'Log meals all week',category:goalTypes[3],date:key(shift(new Date(),6)),target:21,notes:'Aim for three meal entries per day.'});
    add('goal',{name:'Build to a 5 km run',category:goalTypes[0],date:key(shift(new Date(),16)),target:5,amount:3.8,notes:'Increase distance gradually at a comfortable pace.'});
  }
  return {entries,profile,settings,messages:[]};
}
export function history(entries:Entry[], count:number, end=new Date()){
  return Array.from({length:count},(_,i)=>{
    const date=key(shift(end,i-count+1)), rows=entries.filter(e=>e.date===date);
    const exercises=rows.filter(e=>e.kind==='workout'), meals=rows.filter(e=>e.kind==='meal').map(e=>({...e,calories:e.calories*e.portion,protein:e.protein*e.portion,carbs:e.carbs*e.portion,fat:e.fat*e.portion,fiber:e.fiber*e.portion})), water=rows.filter(e=>e.kind==='water');
    return {date,day:parse(date).toLocaleDateString(undefined,{weekday:'short'}),minutes:sum(exercises,'minutes'),workouts:exercises.length,calories:sum(meals,'calories'),protein:sum(meals,'protein'),carbs:sum(meals,'carbs'),fat:sum(meals,'fat'),fiber:sum(meals,'fiber'),meals:meals.length,water:sum(water,'amount'),weight:rows.filter(e=>e.kind==='weight').at(-1)?.amount ?? null,burn:sum(exercises,'burn'),rest:rows.some(e=>e.kind==='rest'),active:!!(exercises.length||meals.length||water.length)};
  });
}
export function streaks(entries:Entry[]){
  const first=entries.filter(e=>['workout','meal','water','rest'].includes(e.kind)).map(e=>e.date).sort()[0];
  if(!first) return {current:0,longest:0};
  const start=parse(first), end=parse(key());
  const active=new Set(entries.filter(e=>['workout','meal','water'].includes(e.kind)).map(e=>e.date));
  const rest=new Set(entries.filter(e=>e.kind==='rest').map(e=>e.date));
  let current=0,longest=0;
  for(let d=start;d<=end;d=shift(d,1)){
    const date=key(d);
    if(active.has(date)) current++;
    else if(!rest.has(date)&&date!==key(end)) current=0;
    longest=Math.max(longest,current);
  }
  return {current,longest};
}
export function goalValue(goal:Entry, entries:Entry[], water:number){
  const days=history(entries,7,shift(week(new Date()),6));
  switch(goal.category){
    case 'Weekly workouts':return days.reduce((a,d)=>a+d.workouts,0);
    case 'Weekly minutes':return days.reduce((a,d)=>a+d.minutes,0);
    case 'Weekly meals':return days.reduce((a,d)=>a+d.meals,0);
    case 'Weekly water days':return water ? days.filter(d=>d.water>=water).length : 0;
    default:return goal.amount;
  }
}
export const amount = (kind:Kind,e:Entry) => kind==='meal'?e.calories:kind==='workout'?e.minutes:e.amount;
