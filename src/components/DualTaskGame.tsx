import{useMemo,useState}from'react';
import CameraTracker from'./CameraTracker';
import MovementDemo from'./MovementDemo';
const bank=[
 {q:'Which one is a fruit?',a:'Apple',o:['Apple','Chair','Shoe','Clock'],emoji:'🍎'},
 {q:'Which animal says “meow”?',a:'Cat',o:['Cow','Cat','Horse','Duck'],emoji:'🐈'},
 {q:'What do we use when it rains?',a:'Umbrella',o:['Spoon','Umbrella','Pillow','Comb'],emoji:'☂️'},
 {q:'Which one grows in a garden?',a:'Flower',o:['Flower','Plate','Bus','Book'],emoji:'🌼'},
 {q:'Which one is used to tell time?',a:'Clock',o:['Cup','Clock','Hat','Ball'],emoji:'🕰️'}
];
const shuffle=<T,>(a:T[])=>[...a].sort(()=>Math.random()-.5);
export default function DualTaskGame({onEvent,level=1}:{onEvent:(s:string)=>void;level?:number}){
 const questions=useMemo(()=>shuffle(bank),[]),[round,setRound]=useState(0),[strokes,setStrokes]=useState(0),[answered,setAnswered]=useState(false),[correct,setCorrect]=useState(false),[done,setDone]=useState(false),[score,setScore]=useState(0),[started,setStarted]=useState(Date.now()),[response,setResponse]=useState<number[]>([]),[tries,setTries]=useState(0),[feedback,setFeedback]=useState('');
 const q=questions[round],needed=level>=7?3:2,options=useMemo(()=>shuffle(q.o),[q]);
 const move=(s:string)=>{setStrokes(n=>Math.min(needed,n+1));onEvent('Dual Task movement stroke: '+s)};
 const answer=(v:string)=>{if(answered||strokes<needed)return;const ms=Date.now()-started,ok=v===q.a;setResponse(a=>[...a,ms]);onEvent('Dual Task '+(ok?'correct answer':'incorrect answer')+' response '+ms+'ms');if(ms>10000)onEvent('hesitation response exceeded ten seconds');if(ok){setCorrect(true);setAnswered(true);setScore(n=>n+1);setFeedback('That is right! Well remembered.')}else if(tries===0){setTries(1);setStarted(Date.now());setFeedback('Good try. Take your time and have another go.');onEvent('retry offered after first miss')}else{setCorrect(false);setAnswered(true);setFeedback('Good effort. The answer was '+q.a+'.')}};
 const next=()=>{if(round===4){setDone(true);onEvent('Dual Task completed');return}setRound(n=>n+1);setStrokes(0);setAnswered(false);setCorrect(false);setTries(0);setFeedback('');setStarted(Date.now())};
 const restart=()=>{setRound(0);setStrokes(0);setAnswered(false);setDone(false);setScore(0);setCorrect(false);setTries(0);setFeedback('');setResponse([]);setStarted(Date.now())};
 if(done)return <div className="dual-task"><div className="movement-illustration">🌟</div><h2>Wonderful teamwork!</h2><p>You completed five rounds of moving and thinking together.</p><strong className="final-score">{score}/5</strong><p>Movement strokes: {needed*5} · Average answer time: {response.length?Math.round(response.reduce((a,b)=>a+b,0)/response.length/100)/10+' sec':'—'}</p><button className="primary" onClick={restart}>Play again</button></div>;
 return <div className="dual-task"><div className="game-level"><span>Move & Remember</span><span>Round {round+1} of 5 · Level {level}</span></div><h2>Row gently, then think!</h2><p>Complete {needed} gentle rowing strokes while you listen. Then choose the answer.</p><MovementDemo mode="row" label="move both arms forward and gently pull back"/><CameraTracker mode="row" onMove={move} onFallback={d=>onEvent('Dual Task camera issue: '+(d||'tracking unavailable'))}/><div className="rowing-progress"><span style={{width:Math.min(100,strokes/needed*100)+'%'}}/></div><p>{strokes} of {needed} rowing strokes completed</p><section className="memory-prompt"><div style={{fontSize:44}}>{q.emoji}</div><h3>{q.q}</h3><div className="choices dual-options">{options.map((v,i)=><button key={v} disabled={strokes<needed||answered} onClick={()=>answer(v)}>{v}</button>)}</div>{strokes<needed&&<small>Keep rowing gently to unlock the choices.</small>}{feedback&&<p className="success">{feedback}</p>}{answered&&<><button className="primary" onClick={next}>{round===4?'Finish session':'Next round →'}</button></>}</section><p className="spotify-note">Take breaks whenever you need. Camera movement is processed on this device; video is not recorded.</p></div>
}
