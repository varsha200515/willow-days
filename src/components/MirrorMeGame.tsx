import{useState}from'react';
import CameraTracker from'./CameraTracker';
const poses=[
 {title:'Raise one arm',hint:'Lift one arm gently above your shoulder.',emoji:'🙋',mode:'arm'},
 {title:'Raise both arms',hint:'Lift both arms together, as comfortably as you can.',emoji:'🙌',mode:'pose-up'},
 {title:'Reach to the side',hint:'Stretch one arm out to the side.',emoji:'👈',mode:'pose-left'},
 {title:'Hands to shoulders',hint:'Bring one or both hands towards your shoulders.',emoji:'🤗',mode:'hands-shoulders'},
 {title:'Give a gentle clap',hint:'Bring your hands together softly.',emoji:'👏',mode:'clap'},
 {title:'Wave hello',hint:'Lift one hand and wave gently.',emoji:'👋',mode:'wave'},
 {title:'Touch your nose',hint:'Bring one hand gently towards your nose.',emoji:'😊',mode:'nose'},
 {title:'Sway to the left and right',hint:'Move your upper body gently from side to side.',emoji:'🌷',mode:'sway'},
 {title:'Reach up once more',hint:'Raise one arm at a comfortable pace.',emoji:'🌤️',mode:'arm'},
 {title:'Finish with both arms',hint:'Raise both arms together, only as far as comfortable.',emoji:'🌟',mode:'pose-up'}
] as const;
export default function MirrorMeGame({onEvent}:{onEvent:(s:string)=>void}){
 const[step,setStep]=useState(0),[scores,setScores]=useState<number[]>([]),[poseDone,setPoseDone]=useState(false),[message,setMessage]=useState('Look at the pose and copy it when you are ready.');
 const item=poses[step];
 const complete=()=>{if(poseDone)return;setPoseDone(true);const next=[...scores,1];setScores(next);onEvent('correct Mirror Me: '+item.title+' detected');setMessage('Wonderful! Pose recognised.');window.setTimeout(()=>{if(step<poses.length-1){setStep(v=>v+1);setPoseDone(false);setMessage('Try the next pose at your own pace.')}else setStep(poses.length)},1000)};
 return <div className="movement-wrap"><div className="game-level"><span>Mirror Me</span><span>Pose {Math.min(step+1,poses.length)} of {poses.length}</span></div>{step<poses.length?<><div className="mirror-target"><span>{item.emoji}</span><b>{item.title}</b><p>{item.hint}</p><small>Move slowly and stay within your comfortable range.</small></div><CameraTracker mode={item.mode} onMove={complete} onFallback={(detail?:string)=>setMessage(detail?'Camera/tracking issue: '+detail:'Camera or movement tracking could not start. Retry camera.')} /><p className="success">{message}</p></>:<div className="mirror-result"><div className="movement-illustration">🏆</div><h2>Lovely work!</h2><p>You completed {scores.length} of {poses.length} poses.</p><strong className="final-score">{Math.round(scores.length/poses.length*100)}%</strong><button className="primary" onClick={()=>{setStep(0);setScores([]);setPoseDone(false);setMessage('Look at the pose and copy it when you are ready.')}}>Play again</button></div>}</div>
}