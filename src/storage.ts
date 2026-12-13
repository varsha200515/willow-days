import{Data,initial,emptyAnalytics}from'./types';const KEY='willow-days-v1';
export function read():Data{try{const d=JSON.parse(localStorage.getItem(KEY)||'null');return d?{...initial,...d,profile:{...initial.profile,...d.profile},sessions:d.sessions||[],analytics:{...emptyAnalytics(),...(d.analytics||{}),baselines:d.analytics?.baselines||{},levels:d.analytics?.levels||{},engagement:d.analytics?.engagement||{},places:d.analytics?.places||[],events:d.analytics?.events||[]}}:initial}catch{return initial}}
export function write(d:Data){localStorage.setItem(KEY,JSON.stringify({...d,analytics:{...emptyAnalytics(),...(d.analytics||{})}}))}
export function reset(){localStorage.removeItem(KEY)}
