import {useState} from 'react';
import {RefreshCw,CheckCircle2,ArrowRight} from 'lucide-react';
const sea=[['🐢','Sea turtle'],['🐙','Octopus'],['🐬','Dolphin'],['🐳','Whale'],['🦀','Crab'],['🐠','Tropical fish'],['🦭','Seal'],['🪼','Jellyfish'],['🦈','Shark'],['🦑','Squid']];
const makeDeck=(pairs:number)=>{const deck=sea.slice(0,pairs).flatMap((v,i)=>[{id:`${i}-a`,pair:i,emoji:v[0],name:v[1]},{id:`${i}-b`,pair:i,emoji:v[0],name:v[1]}]);for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}return deck};
export default function CardMatchGame({onEvent,initialLevel=1}:{onEvent:(s:string)=>void;initialLevel?:number}){
 const [level,setLevel]=useState(initialLevel),[deck,setDeck]=useState(()=>makeDeck(Math.min(4+Math.floor((initialLevel-1)/2)*2,10))),[open,setOpen]=useState<number[]>([]),[matched,setMatched]=useState<number[]>([]),[moves,setMoves]=useState(0),[done,setDone]=useState(false);
 const pairs=Math.min(4+Math.floor((level-1)/2)*2,10);
 const reset=(l=level)=>{setDeck(makeDeck(Math.min(4+Math.floor((l-1)/2)*2,10)));setOpen([]);setMatched([]);setMoves(0);setDone(false)};
 const tap=(i:number)=>{if(open.includes(i)||matched.includes(i)||open.length===2||done)return;const next=[...open,i];setOpen(next);if(next.length===2){setMoves(v=>v+1);if(deck[next[0]].pair===deck[next[1]].pair){setMatched(old=>{const m=[...old,...next];if(m.length===deck.length){setDone(true);onEvent(`sea card match level ${level} completed`)}return m});setOpen([]);onEvent(`correct matched ${deck[i].name}`)}else{onEvent('incorrect sea friend pair');window.setTimeout(()=>setOpen([]),1050)}}};
 const progress=matched.length/2;
 return <div className="match-wrap">
  <div className="game-level"><span>Memory cards · Level {level}</span><span>{progress} of {pairs} pairs found</span></div>
  <h2>Find the matching sea friends</h2><p>Turn over two cards and see if the pictures are the same.</p>
  <div className="match-grid" style={{gridTemplateColumns:`repeat(${pairs<=4?4:5},minmax(0,1fr))`}}>
   {deck.map((card,i)=>{const face=matched.includes(i)||open.includes(i);return <button key={card.id} className={`sea-card ${face?'face-up':''} ${matched.includes(i)?'matched':''}`} onClick={()=>tap(i)} aria-label={face?card.name:'Turn over a sea creature card'}>
    {face?<><span className="sea-emoji">{card.emoji}</span><small>{card.name}</small></>:<span className="card-back">✿</span>}
   </button>})}
  </div>
  <div className="match-note">{done?<div className="puzzle-complete"><CheckCircle2/><b>All the sea friends found!</b><span>What a lovely memory game.</span>{level<6?<button className="primary" onClick={()=>{const l=level+1;setLevel(l);reset(l);onEvent(`card matching started level ${l}`)}}>Next level <ArrowRight/></button>:<button className="primary" onClick={()=>{setLevel(1);reset(1)}}>Play again</button>}</div>:<><span>{open.length===1?'Choose one more card.':open.length===2?'Lovely trying!':'Take your time. There is no rush.'}</span><button className="link" onClick={()=>reset()}><RefreshCw size={17}/> Shuffle cards</button></>}</div>
 </div>
}
