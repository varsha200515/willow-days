import'./RowingDemo.css';
export default function RowingDemo({label='Reach forward, then draw both hands gently back'}:{label?:string}){
 return <div className="rowing-demo" role="img" aria-label={'Animated seated person demonstrating rowing: '+label}>
  <svg viewBox="0 0 360 245" aria-hidden="true">
   <path className="water-line" d="M12 213q22-8 44 0t44 0 44 0 44 0 44 0 44 0 44 0 44 0" fill="none" stroke="#a9c7bf" strokeWidth="3" strokeLinecap="round"/>
   <path d="M42 203q138 25 276 0l-19 22H61z" fill="#9aaf9b" stroke="#78927d" strokeWidth="3"/>
   <path d="M142 196h77" stroke="#6c7664" strokeWidth="9" strokeLinecap="round"/>
   <path d="M170 190v-20m-10 20v-20" stroke="#9a8064" strokeWidth="6" strokeLinecap="round"/>
   <g className="rowing-body">
    <path d="M157 93q20-10 42 0l15 68q-34 17-68 0z" fill="#b96f4e"/>
    <path d="M159 153q19 8 38 0l6 18h-50z" fill="#526e65"/>
    <path d="M163 166l-10 28q-2 6-12 6h-9m56-34 9 28q2 6 12 6h9" fill="none" stroke="#526e65" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M134 201h-17m116 0h-17" stroke="#4c423b" strokeWidth="9" strokeLinecap="round"/>
   </g>
   <g className="rowing-arms">
    <path d="M158 103q-20 2-29 16l-17 20" fill="none" stroke="#f2d8b3" strokeWidth="13" strokeLinecap="round"/>
    <path d="M202 103q20 2 29 16l17 20" fill="none" stroke="#f2d8b3" strokeWidth="13" strokeLinecap="round"/>
    <path d="M112 139l-8 5m8-5-1 9m1-9 8 5M248 139l8 5m-8-5 1 9m-1-9-8 5" fill="none" stroke="#f2d8b3" strokeWidth="4" strokeLinecap="round"/>
    <path d="M105 144H255" stroke="#b58c5f" strokeWidth="6" strokeLinecap="round"/>
   </g>
   <path d="M158 70q0-26 22-26 23 0 23 26v9q-6 17-23 17-16 0-22-17z" fill="#f2d8b3"/>
   <path d="M155 71q-2-30 25-32 27 1 27 29-10-10-23-10-13 10-29 13" fill="#49352d"/>
   <circle cx="171" cy="72" r="2.3" fill="#49352d"/><circle cx="188" cy="72" r="2.3" fill="#49352d"/>
   <path d="M172 83q7 5 14 0" fill="none" stroke="#b96f4e" strokeWidth="2" strokeLinecap="round"/>
   <g fill="#fff" opacity=".8"><path d="M58 184q12-8 24 0m192 0q12-8 24 0" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round"/></g>
  </svg>
  <span>Watch the rower reach forward, pull back, and return</span>
 </div>
}
