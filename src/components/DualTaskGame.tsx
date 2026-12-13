import{useMemo,useState}from'react';
import CameraTracker from'./CameraTracker';
const bank=[
 {q:'Which one is a fruit?',a:'Apple',b:'Chair',emoji:'🍎'},
 {q:'Which animal says “meow”?',a:'Cat',b:'Duck',emoji:'🐈'},
 {q:'What do we use when it rains?',a:'Umbrella',b:'Pillow',emoji:'☂️'},
 {q:'Which one grows in a garden?',a:'Flower',b:'Plate',emoji:'🌼'},
 {q:'Which one tells the time?',a:'Clock',b:'Ball',emoji:'🕰️'}
];
const shuffle=<T,>(a:T[])=>[...a].sort(()=>Math.random()-.5);
type Question={q:string;answer:string;left:string;right:string;emoji:string};
export default function DualTaskGame({onEvent,level=1}:{onEvent:(s:string)=>void;level?:number}){
 const questions=useMemo<Question[]>(()=>shuffle(bank).map(item=>Math.random()>.5?{q:item.q,answer:item.a,left:item.a,right:item.b,emoji:item.emoji}:{q:item.q,answer:item.a,left:item.b,right:item.a,emoji:item.emoji}),[]);
 const[round,setRound]=useState(0),[answered,setAnswered]=useState(false),[done,setDone]=useState(false),[score,setScore]=useState(0),[started,setStarted]=useState(Date.now()),[response,setResponse]=useState<number[]>([]),[tries,setTries]=useState(0),[feedback,setFeedback]=useState(''),[lastSide,setLastSide]=useState('');
 const q=questions[round];
 const answer=(side:'left'|'right')=>{
  if(answered||done)return;
  const picked=q[side],ms=Date.now()-started,ok=picked===q.answer;
  setLastSide(side);setResponse(a=>[...a,ms]);
  onEvent('Move & Remember '+(ok?'correct':'incorrect')+' side choice '+side+' response '+ms+'ms');
  if(ms>10000)onEvent('Move & Remember hesitation exceeded ten seconds');
  if(ok){setAnswered(true);setScore(n=>n+1);setFeedback('Wonderful! You moved to the right answer.');}
  else if(tries===0){setTries(1);setStarted(Date.now());setFeedback('Good try. Return to the middle and have another go.');onEvent('Move & Remember retry offered');}
  else{setAnswered(true);setFeedback('Lovely effort! The answer was '+q.answer+'.');}
 };
 const move=(s:string)=>{if(answered||done)return;const side=s.includes('left')?'left':'right';answer(side)};
 const next=()=>{if(round===4){setDone(true);onEvent('Move & Remember completed five rounds');return}setRound(n=>n+1);setAnswered(false);setTries(0);setFeedback('');setLastSide('');setStarted(Date.now())};
 const restart=()=>{setRound(0);setAnswered(false);setDone(false);setScore(0);setTries(0);setFeedback('');setLastSide('');setResponse([]);setStarted(Date.now())};
 if(done)return <div className="dual-task"><div className="movement-illustration">🌟</div><h2>Wonderful work!</h2><p>You completed all five movement-and-memory rounds.</p><strong className="final-score">{score}/5</strong><p>Average answer time: {response.length?Math.round(response.reduce((a,b)=>a+b,0)/response.length/100)/10+' sec':'—'}</p><button className="primary" onClick={restart}>Play again</button></div>;
 return <div className="dual-task"><div className="game-level"><span>Move & Remember</span><span>Round {round+1} of 5 · Level {level}</span></div><h2>Move towards the answer!</h2><p>Look at the two choices. Gently lean towards the answer you think is right. Return to the centre between tries.</p><section className="memory-prompt move-question"><div className="move-question-icon">{q.emoji}</div><h3>{q.q}</h3><div className="move-choice-arena"><button className={'move-choice move-choice-left '+(lastSide==='left'?'selected':'')} disabled={answered} onClick={()=>answer('left')}><span>← LEFT</span><b>{q.left}</b></button><div className="move-choice-person" aria-hidden="true">🧍</div><button className={'move-choice move-choice-right '+(lastSide==='right'?'selected':'')} disabled={answered} onClick={()=>answer('right')}><span>RIGHT →</span><b>{q.right}</b></button></div></section><CameraTracker mode="choice" onMove={move} onFallback={d=>onEvent('Move & Remember camera issue: '+(d||'tracking unavailable'))}/><p className="move-hint">Keep your hips comfortably centred, then lean your upper body gently towards the left or right choice. The camera detects the direction; video is not recorded.</p>{feedback&&<p className="success" role="status">{feedback}</p>}{answered&&<button className="primary" onClick={next}>{round===4?'Finish session':'Next round →'}</button>}<p className="spotify-note">You can also tap a large answer card if camera movement is unavailable or uncomfortable.</p></div>
}
