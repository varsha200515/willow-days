import{Data,initial,emptyAnalytics}from'./types';const KEY='willow-days-v1';
export function read():Data{try{const d=JSON.parse(localStorage.getItem(KEY)||'null');return d?{...initial,...d,profile:{...initial.profile,...d.profile},sessions:d.sessions||[],analytics:{...emptyAnalytics(),...(d.analytics||{}),baselines:d.analytics?.baselines||{},levels:d.analytics?.levels||{},engagement:d.analytics?.engagement||{},places:d.analytics?.places||[],events:d.analytics?.events||[]}}:initial}catch{return initial}}
export function write(d:Data){
 const value={...d,analytics:{...emptyAnalytics(),...(d.analytics||{})}};
 try{localStorage.setItem(KEY,JSON.stringify(value));return}
 catch(error){
  // Keep the newest useful history first if browser storage is nearly full.
  const compact={...value,sessions:value.sessions.slice(-100).map(s=>({...s,events:(s.events||[]).slice(-100),metrics:s.metrics?{...s.metrics,responseMs:(s.metrics.responseMs||[]).slice(-100)}:s.metrics})),analytics:{...value.analytics,events:(value.analytics?.events||[]).slice(-500),engagement:Object.fromEntries(Object.entries(value.analytics?.engagement||{}).slice(-300))}};
  try{localStorage.setItem(KEY,JSON.stringify(compact));return}catch{}
  // Photos are stored separately by the photo game; place photos are optional.
  // If old uncompressed place photos fill localStorage, retain names and notes.
  const withoutPlaceImages={...compact,analytics:{...compact.analytics,places:(compact.analytics?.places||[]).map(p=>({...p,image:''}))}};
  try{localStorage.setItem(KEY,JSON.stringify(withoutPlaceImages));return}catch{}
  console.error('Willow Days could not save data because browser storage is full.',error);
  throw new Error('Your browser storage is full. Please remove a few old photos or export your caregiver data, then try again.');
 }
}
export function reset(){localStorage.removeItem(KEY)}
