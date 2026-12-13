import type {Baseline,Game,Session} from './types';
export const nextLevel=(level:number,successes:number,misses:number)=>successes>=4?Math.min(10,level+1):misses>=3?Math.max(1,level-1):level;
export function adaptLevel(level:number,session:Session,baseline?:Baseline){const m=session.metrics;if(!m||m.attempts<3)return nextLevel(level,m?.correct||0,m?.misses||0);const current=Math.round(m.correct/m.attempts*100);if(baseline&&current>=baseline.accuracy+10&&m.correct>=3)return Math.min(10,level+1);if(baseline&&(current<=baseline.accuracy-15||m.misses>=3))return Math.max(1,level-1);return nextLevel(level,m.correct,m.misses)}
export function accuracy(s:Session){const m=s.metrics;if(!m||!m.attempts)return 0;return Math.round(m.correct/m.attempts*100)}
export function baselineFor(sessions:Session[],game:Game):Baseline|undefined{
 const rows=sessions.filter(s=>s.games.includes(game)&&!s.early&&s.metrics&&s.metrics.attempts>0).slice(0,3);
 if(rows.length<3)return undefined;
 const attempts=rows.reduce((n,s)=>n+(s.metrics?.attempts||0),0),correct=rows.reduce((n,s)=>n+(s.metrics?.correct||0),0);
 const times=rows.flatMap(s=>s.metrics?.responseMs||[]),hes=rows.reduce((n,s)=>n+(s.metrics?.hesitations||0),0);
 return {sessions:rows.length,accuracy:attempts?Math.round(correct/attempts*100):0,responseMs:times.length?Math.round(times.reduce((a,b)=>a+b,0)/times.length):0,hesitationRate:attempts?Math.round(hes/attempts*100):0,calibratedAt:new Date().toISOString()};
}
export function adherenceSignal(sessions:Session[],now=Date.now()){
 if(!sessions.some(s=>s.end))return {score:0,label:'No session data yet',daysSinceLast:0,recentSessions:0,earlyExits:0,skips:0};
 const recent=sessions.filter(s=>s.end&&now-s.end<=14*86400000),last=sessions.filter(s=>s.end).sort((a,b)=>b.end-a.end)[0];
 const days=last?Math.floor((now-last.end)/86400000):30,early=recent.filter(s=>s.early).length,skips=recent.reduce((n,s)=>n+(s.metrics?.skips||0),0);
 const score=Math.max(0,Math.min(100,Math.round((days>7?45:days>3?25:0)+early*12+skips*5+(recent.length===0?25:recent.length===1?12:0))));
 return {score,label:score>=60?'Needs a check-in':score>=30?'Keep an eye on routine':'Routine looks steady',daysSinceLast:days,recentSessions:recent.length,earlyExits:early,skips};
}
export const risk=(sessions:number,early:number,skips:number)=>Math.max(0,Math.min(100,Math.round(55-sessions*7+early*12+skips*5)));
export function updateEngagement(current:{label?:string;views:number;correct:number;misses:number;lastUsed:number}|undefined,correct:boolean,label?:string){
 const v=current||{views:0,correct:0,misses:0,lastUsed:0};return {...v,...(label?{label}:{}),views:v.views+1,correct:v.correct+(correct?1:0),misses:v.misses+(correct?0:1),lastUsed:Date.now()};
}
