import{useMemo,useRef,useState}from'react';
import CameraTracker from'./CameraTracker';
const bank=[
 {q:'Which one is a fruit?',a:'Apple',b:'Chair',emoji:'🍎'},
 {q:'Which animal says “meow”?',a:'Cat',b:'Duck',emoji:'🐈'},
 {q:'What do we use when it rains?',a:'Umbrella',b:'Pillow',emoji:'☂️'},
 {q:'Which one grows in a garden?',a:'Flower',b:'Plate',emoji:'🌼'},
 {q:'Which one tells the time?',a:'Clock',b:'Ball',emoji:'🕰️'},
 {q:'Which one is used to brush your teeth?',a:'Toothbrush',b:'Spoon',emoji:'🪥'},
 {q:'Which animal has a long trunk?',a:'Elephant',b:'Rabbit',emoji:'🐘'},
 {q:'What do we wear on our feet?',a:'Shoes',b:'Gloves',emoji:'👟'},
 {q:'Which one is a yellow fruit?',a:'Banana',b:'Onion',emoji:'🍌'},
 {q:'What do we drink when thirsty?',a:'Water',b:'Sand',emoji:'💧'},
 {q:'Which one gives us light at night?',a:'Lamp',b:'Pillow',emoji:'💡'},
 {q:'Which one can fly?',a:'Bird',b:'Cow',emoji:'🐦'},
 {q:'What do we use to write?',a:'Pencil',b:'Fork',emoji:'✏️'},
 {q:'Which one grows on a tree?',a:'Mango',b:'Bread',emoji:'🥭'},
 {q:'Which season is usually cold?',a:'Winter',b:'Summer',emoji:'❄️'}
];
const shuffle=<T,>(a:T[])=>[...a].sort(()=>Math.random()-.5);
type Question={q:string;answer:string;left:string;right:string;emoji:string};
export default function DualTaskGame({onEvent,level=1}:{onEvent:(s:string)=>void;level?:number}){
 const questions=useMemo<Question[]>(()=>shuffle(bank).map(item=>Math.random()>.5?{q:item.q,answer:item.a,left:item.a,right:item.b,emoji:item.emoji}:{q:item.q,answer:item.a,left:item.b,right:item.a,emoji:item.emoji}),[]);
 const[round,setRound]=useState(0),[answered,setAnswered]=useState(false),[done,setDone]=useState(false),[score,setScore]=useState(0),[started,setStarted]=useState(Date.now()),[response,setResponse]=useState<number[]>([]),[feedback,setFeedback]=useState(''),[lastSide,setLastSide]=useState('');
 const timer=useRef<number|undefined>(undefined),q=questions[round],total=15;
 const advance=()=>{if(round===total-1){setDone(true);onEvent('Move & Remember completed 15 rounds');return}setRound(n=>n+1);setAnswered(false);setFeedback('');setLastSide('');setStarted(Date.now())};
 const answer=(side:'left'|'right')=>{if(answered||done)return;const picked=q[side],ms=Date.now()-started,ok=picked===q.answer;setAnswered(true);setLastSide(side);setResponse(a=>[...a,ms]);onEvent('Move & Remember '+(ok?'correct':'incorrect')+' side choice '+side+' response '+ms+'ms');if(ms>10000)onEvent('Move & Remember hesitation exceeded ten seconds');if(ok){setScore(n=>n+1);setFeedback('Wonderful! Moving to the next question…')}else setFeedback('Good try! Let’s try the next one.');timer.current=window.setTimeout(advance,1250)};
 const move=(s:string)=>{if(answered||done)return;answer(s.toLowerCase().includes('left')?'left':'right')};
 const restart=()=>{if(timer.current)window.clearTimeout(timer.current);setRound(0);setAnswered(false);setDone(false);setScore(0);setFeedback('');setLastSide('');setResponse([]);setStarted(Date.now())};
 if(done)return <div className="dual-task"><div className="movement-illustration">🌟</div><h2>Wonderful work!</h2><p>You completed all 15 movement-and-memory rounds.</p><strong className="final-score">{score}/15</strong><p>Average answer time: {response.length?Math.round(response.reduce((a,b)=>a+b,0)/response.length/100)/10+' sec':'—'}</p><button className="primary" onClick={restart}>Play again</button></div>;
 return <div className="dual-task"><div className="game-level"><span>Move & Remember</span><span>Round {round+1} of {total} · Level {level}</span></div><h2>Move towards the answer!</h2><p>Look at the two choices. Gently lean towards the answer you think is right. You can also tap a card.</p><section className="memory-prompt move-question"><div className="move-question-icon">{q.emoji}</div><h3>{q.q}</h3><div className="move-choice-arena"><button className={'move-choice move-choice-left '+(lastSide==='left'?'selected':'')} disabled={answered} onClick={()=>answer('left')}><span>← LEFT</span><b>{q.left}</b></button><div className="move-choice-person" aria-hidden="true">🧍</div><button className={'move-choice move-choice-right '+(lastSide==='right'?'selected':'')} disabled={answered} onClick={()=>answer('right')}><span>RIGHT →</span><b>{q.right}</b></button></div></section><CameraTracker mode="choice" onMove={move} onFallback={d=>onEvent('Move & Remember camera issue: '+(d||'tracking unavailable'))}/><p className="move-hint">Lean gently towards the left or right. Small comfortable movements are enough; the camera detects direction, not exact posture. Video is not recorded.</p>{feedback&&<p className="success" role="status">{feedback}</p>}<p className="spotify-note">The next round starts automatically after you choose an answer.</p></div>
}