import {useState} from 'react';
import type {CSSProperties} from 'react';
import {RefreshCw,ArrowRight,CheckCircle2} from 'lucide-react';
const pictures=[
 {name:'A peaceful lakeside',src:'/puzzles/lakeside.png'},
 {name:'A beautiful old town',src:'/puzzles/castle.png'},
 {name:'A starry evening',src:'/puzzles/starry-night.png'},
 {name:'The lavender garden',src:'/puzzles/lavender.svg'},
 {name:'A lighthouse by the sea',src:'/puzzles/lighthouse.svg'},
 {name:'A cottage in the meadow',src:'/puzzles/cottage.svg'},
 {name:'The mountain lake',src:'/puzzles/mountain-lake.svg'},
 {name:'A field of flowers',src:'/puzzles/flower-field.svg'},
 {name:'The autumn tree',src:'/puzzles/autumn-tree.svg'},
 {name:'The little birdhouse',src:'/puzzles/birdhouse.svg'},
];
const levels=[[2,2],[2,3],[3,3],[3,4],[4,4],[4,5],[5,5],[5,6],[6,6],[6,7]];
const shuffle=(n:number)=>{const a=Array.from({length:n},(_,i)=>i);for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export default function JigsawGame({onEvent}:{onEvent:(s:string)=>void}){
 const [level,setLevel]=useState(1),[board,setBoard]=useState<(number|null)[]>(()=>Array(4).fill(null)),[tray,setTray]=useState(()=>shuffle(4)),[selected,setSelected]=useState<number|null>(null),[complete,setComplete]=useState(false);
 const [rows,cols]=levels[level-1],total=rows*cols,picture=pictures[level-1];
 const startLevel=(l:number)=>{const [r,c]=levels[l-1];setLevel(l);setBoard(Array(r*c).fill(null));setTray(shuffle(r*c));setSelected(null);setComplete(false)};
 const place=(tile:number,pos:number)=>{if(complete)return;const next=[...board];const oldPos=next.indexOf(tile);const displaced=next[pos];next[pos]=tile;if(oldPos>=0)next[oldPos]=displaced??null;setBoard(next);setTray(current=>{const t=current.filter(v=>v!==tile);if(displaced!==null&&displaced!==undefined&&!t.includes(displaced))t.push(displaced);return t});if(next.every((v,i)=>v===i)){setComplete(true);onEvent(`jigsaw level ${level} completed`)}setSelected(null)};
 const pieceStyle=(tile:number)=>({backgroundImage:`url(${picture.src})`,backgroundSize:`${cols*100}% ${rows*100}%`,backgroundPosition:`${cols===1?0:(tile%cols)/(cols-1)*100}% ${rows===1?0:Math.floor(tile/cols)/(rows-1)*100}%`} as CSSProperties);
 const restart=()=>{setBoard(Array(total).fill(null));setTray(shuffle(total));setSelected(null);setComplete(false)};
 return <div className="puzzle-wrap">
  <div className="game-level"><span>Picture {level} of 10</span><span>{total} pieces</span></div>
  <h2>{picture.name}</h2><p>Choose a piece, then place it in the picture. You can also drag pieces into an empty space.</p>
  <div className="puzzle-board" style={{gridTemplateColumns:`repeat(${cols},1fr)`}}>
   {board.map((tile,pos)=><button key={`${level}-slot-${pos}`} className={`puzzle-piece ${tile===pos?'in-place':''} ${selected===tile&&tile!==null?'selected':''} ${tile===null?'empty-piece':''}`} aria-label={`Place for piece ${pos+1}`} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const value=Number(e.dataTransfer.getData('text/plain'));if(Number.isFinite(value))place(value,pos)}} onClick={()=>{if(selected!==null)place(selected,pos)}} style={tile===null?{}:pieceStyle(tile)}>{tile===null?<span>+</span>:null}</button>)}
  </div>
  {!complete&&<><p className="tray-label">Puzzle pieces</p><div className="piece-tray">{tray.map(tile=><button key={`${level}-tray-${tile}`} draggable onDragStart={e=>e.dataTransfer.setData('text/plain',String(tile))} onClick={()=>setSelected(tile===selected?null:tile)} className={`tray-piece ${selected===tile?'selected':''}`} style={pieceStyle(tile)} aria-label={`Select puzzle piece ${tile+1}`}/>)}</div><button className="link" onClick={restart}><RefreshCw size={17}/> Start this picture again</button></>}
  {complete&&<div className="puzzle-complete"><CheckCircle2/><b>Beautifully done!</b><span>You brought the picture together.</span>{level<10?<button className="primary" onClick={()=>{startLevel(level+1);onEvent(`jigsaw started level ${level+1}`)}}>Next picture <ArrowRight/></button>:<button className="primary" onClick={()=>startLevel(1)}>Enjoy the puzzles again</button>}</div>}
 </div>
}
