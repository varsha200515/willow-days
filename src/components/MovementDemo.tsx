import'./MovementDemo.css';
type DemoMode='raise'|'side'|'shoulders'|'row'|'wave'|'nose'|'clap'|'sway'|'march';
export default function MovementDemo({mode,label}:{mode:DemoMode;label:string}){
 return <div className={'movement-demo demo-'+mode} role="img" aria-label={'Animated seated person demonstrating: '+label}>
  <svg viewBox="0 0 320 250" aria-hidden="true">
   <path d="M30 222H290" stroke="#c8d0bf" strokeWidth="3" strokeLinecap="round"/>
   <path className="demo-chair" d="M92 150v70m136-70v70M92 150h136M108 220h-22m126 0h22" fill="none" stroke="#a8b59f" strokeWidth="7" strokeLinecap="round"/>
   <g className="demo-leg-left"><path d="M143 158q-2 30-12 48l-2 13" fill="none" stroke="#496d64" strokeWidth="17" strokeLinecap="round"/><path d="M128 220h-19" stroke="#493f38" strokeWidth="10" strokeLinecap="round"/></g><g className="demo-leg-right"><path d="M177 158q2 30 12 48l2 13" fill="none" stroke="#496d64" strokeWidth="17" strokeLinecap="round"/><path d="M192 220h19" stroke="#493f38" strokeWidth="10" strokeLinecap="round"/></g>
   <g className="demo-torso"><path d="M135 79q25-12 50 0l12 79q-37 17-74 0z" fill="#b66b4b"/><path d="M141 153q19 9 38 0l7 13h-52z" fill="#d7a07a"/></g>
   <path d="M153 69v13m14-13v13" stroke="#e6b88d" strokeWidth="7" strokeLinecap="round"/>
   <g className="demo-arm-left"><path d="M135 88Q122 91 112 111" fill="none" stroke="#e8bd91" strokeWidth="15" strokeLinecap="round"/><g className="demo-forearm-left"><path d="M112 111L108 143" fill="none" stroke="#e8bd91" strokeWidth="13" strokeLinecap="round"/><path d="M108 143q-4 6-1 11m1-11q4 5 8 4" fill="none" stroke="#e8bd91" strokeWidth="5" strokeLinecap="round"/></g></g>
   <g className="demo-arm-right"><path d="M185 88Q198 91 208 111" fill="none" stroke="#e8bd91" strokeWidth="15" strokeLinecap="round"/><g className="demo-forearm-right"><path d="M208 111L212 143" fill="none" stroke="#e8bd91" strokeWidth="13" strokeLinecap="round"/><path d="M212 143q4 6 1 11m-1-11q-4 5-8 4" fill="none" stroke="#e8bd91" strokeWidth="5" strokeLinecap="round"/></g></g>
   <g className="demo-head"><path d="M139 45q0-27 21-27 23 0 23 27v12q-7 18-23 18-16 0-21-18z" fill="#e8bd91"/><path d="M136 46q-2-30 25-32 27 2 26 31-8-10-19-12-14 12-32 13" fill="#49352d"/><circle cx="151" cy="48" r="2.5" fill="#49352d"/><circle cx="169" cy="48" r="2.5" fill="#49352d"/><path d="M153 59q7 5 14 0" fill="none" stroke="#a45f4d" strokeWidth="2.5" strokeLinecap="round"/></g>
   <g className="demo-sparkles" fill="#d4a84d"><path d="M54 43l4 10 10 4-10 4-4 10-4-10-10-4 10-4z"/><path d="M266 48l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/></g>
  </svg>
  <span>Watch the gentle movement, then try it</span>
 </div>
}
