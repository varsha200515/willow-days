import type {CSSProperties} from 'react';

type DemoMode='raise'|'side'|'shoulders'|'row'|'wave'|'nose'|'clap'|'sway'|'march';

export default function MovementDemo({mode,label}:{mode:DemoMode;label:string}){
 return <div className={'movement-demo demo-'+mode} role="img" aria-label={'Animated person demonstrating: '+label}>
  <svg viewBox="0 0 320 250" aria-hidden="true">
   <path d="M12 225H308" fill="none" stroke="#c6cbb7" strokeWidth="3"/>
   <path d="M92 222v-90q0-9 10-9h116q10 0 10 9v90M112 222v-18m96 18v-18" fill="none" stroke="#a8b29e" strokeWidth="5" strokeLinecap="round" opacity=".8"/>
   <path d="M34 220v-35m-12 35h34m-28-35q6-22 19-23 13 1 19 23" fill="none" stroke="#a5b69a" strokeWidth="5" strokeLinecap="round"/>
   <path d="M274 220v-43m-16 43h38m-30-43q8-25 22-25 14 0 22 25" fill="none" stroke="#a5b69a" strokeWidth="5" strokeLinecap="round"/>
   <path d="M143 57q17-8 34 0l17 79q-34 18-68 0z" fill="#b66a48"/>
   <path d="M142 135q18 8 36 0l8 30h-52z" fill="#526d65"/>
   <path d="M145 162l-4 42m34-42 4 42" fill="none" stroke="#526d65" strokeWidth="17" strokeLinecap="round"/>
   <path d="M137 204h-15m57 0h-15" fill="none" stroke="#4a413b" strokeWidth="10" strokeLinecap="round"/>
   <g className="demo-arm demo-arm-left" style={{'--arm-origin':'130px 66px'} as CSSProperties}>
    <path d="M130 66Q117 68 108 84L99 108" fill="none" stroke="#f2d7ad" strokeWidth="15" strokeLinecap="round"/>
    <path d="M99 108L91 132" fill="none" stroke="#f2d7ad" strokeWidth="13" strokeLinecap="round"/>
    <path d="M91 132l-5 7m5-7 1 9m-1-9 7 6" fill="none" stroke="#f2d7ad" strokeWidth="4" strokeLinecap="round"/>
   </g>
   <g className="demo-arm demo-arm-right" style={{'--arm-origin':'190px 66px'} as CSSProperties}>
    <path d="M190 66Q203 68 212 84L221 108" fill="none" stroke="#f2d7ad" strokeWidth="15" strokeLinecap="round"/>
    <path d="M221 108L229 132" fill="none" stroke="#f2d7ad" strokeWidth="13" strokeLinecap="round"/>
    <path d="M229 132l5 7m-5-7-1 9m1-9-7 6" fill="none" stroke="#f2d7ad" strokeWidth="4" strokeLinecap="round"/>
   </g>
   <path d="M142 42q0-23 18-23 20 0 20 23v8q-5 14-20 14-15 0-18-14z" fill="#f2d7ad"/>
   <path d="M140 42q-1-26 21-27 23 1 22 26-8-10-18-10-11 8-25 11" fill="#49352d"/>
   <path d="M178 25q13 3 11 17-2 10-9 14" fill="#49352d"/>
   <circle cx="153" cy="43" r="2" fill="#49352d"/><circle cx="168" cy="43" r="2" fill="#49352d"/>
   <path d="M154 51q7 5 13 0" fill="none" stroke="#b66a48" strokeWidth="2" strokeLinecap="round"/>
   <g fill="#d4a84d" className="demo-sparkles"><path d="M55 34l4 10 10 4-10 4-4 10-4-10-10-4 10-4z"/><path d="M264 38l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/></g>
  </svg>
  <span>Watch the gentle movement, then try it</span>
 </div>
}
