import type {CSSProperties} from 'react';
type DemoMode='raise'|'side'|'shoulders'|'row'|'wave'|'nose'|'clap'|'sway'|'march';
export default function MovementDemo({mode,label}:{mode:DemoMode;label:string}){
 return <div className={'movement-demo demo-'+mode} role="img" aria-label={'Animated illustration showing how to '+label}>
  <svg viewBox="0 0 320 210" aria-hidden="true">
   <path d="M12 184H308M26 180V100h268v80M42 100V54h236v46" fill="none" stroke="#c6cbb7" strokeWidth="3" opacity=".55"/>
   <circle cx="160" cy="32" r="18" fill="#f2d7ad"/><path d="M142 31q3-27 26-18 12 6 10 21-9-12-19-12-7 8-17 9" fill="#49352d"/>
   <path className="demo-shirt" d="M132 57q28-16 56 0l20 77h-96z" fill="#b66a48"/>
   <path d="M132 59l-29 15-19 46M188 59l29 15 19 46" fill="none" stroke="#f2d7ad" strokeWidth="14" strokeLinecap="round"/>
   <path className="demo-arm demo-arm-left" d="M104 74L85 120" fill="none" stroke="#f2d7ad" strokeWidth="14" strokeLinecap="round"/>
   <path className="demo-arm demo-arm-right" d="M216 74L235 120" fill="none" stroke="#f2d7ad" strokeWidth="14" strokeLinecap="round"/>
   <path d="M145 134l-8 49m38-49 8 49" stroke="#526d65" strokeWidth="16" strokeLinecap="round"/>
   <path d="M128 185h-22m88 0h22" stroke="#4a413b" strokeWidth="10" strokeLinecap="round"/>
   <circle cx="153" cy="34" r="2" fill="#49352d"/><circle cx="168" cy="34" r="2" fill="#49352d"/><path d="M154 43q7 5 13 0" fill="none" stroke="#b66a48" strokeWidth="2" strokeLinecap="round"/>
   <g className="demo-sparkles" fill="#d4a84d"><path d="M55 34l4 10 10 4-10 4-4 10-4-10-10-4 10-4z"/><path d="M264 38l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/></g>
  </svg>
  <span>Watch the gentle movement, then try it</span>
 </div>
}