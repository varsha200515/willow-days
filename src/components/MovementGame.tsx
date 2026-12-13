import{useCallback,useState}from'react';
import CameraTracker from'./CameraTracker';
const dance=[{title:'Reach for the sunshine',move:'Raise one or both arms gently',emoji:'🙌',key:'arm'},{title:'A little clap',move:'Bring your hands together softly',emoji:'👏',key:'clap'},{title:'Sway with the flowers',move:'Sway your upper body gently from side to side',emoji:'🌷',key:'sway'},{title:'March in your chair',move:'Lift one knee, then the other',emoji:'🪑',key:'march'}] as const;
const simon=[
 {title:'Wave hello',move:'Lift one hand and wave gently',emoji:'👋',key:'wave'},
 {title:'Touch your nose',move:'Bring one hand gently towards your nose',emoji:'😊',key:'nose'},
 {title:'Reach up high',move:'Raise one hand above your shoulder',emoji:'🙋',key:'arm'},
 {title:'Give yourself a clap',move:'Bring your hands together',emoji:'👏',key:'clap'},
 {title:'Sway side to side',move:'Move your shoulders gently from side to side',emoji:'🌷',key:'sway'},
 {title:'Wave with your other hand',move:'Lift the other hand and wave gently',emoji:'👋',key:'wave'},
 {title:'Reach towards your nose',move:'Bring one hand gently towards your nose',emoji:'😊',key:'nose'},
 {title:'Raise your hand again',move:'Raise one arm comfortably',emoji:'🙋',key:'arm'},
 {title:'Clap softly once more',move:'Bring your hands together softly',emoji:'👏',key:'clap'},
 {title:'Sway like a tree',move:'Gently sway your shoulders side to side',emoji:'🌳',key:'sway'},
 {title:'Say hello with a wave',move:'Lift one hand and wave',emoji:'👋',key:'wave'},
 {title:'Touch your nose gently',move:'Bring one hand towards your nose',emoji:'😊',key:'nose'},
 {title:'Reach for the clouds',move:'Lift one hand above your shoulder',emoji:'☁️',key:'arm'},
 {title:'One more gentle clap',move:'Bring your palms together softly',emoji:'👏',key:'clap'},
 {title:'Sway with the breeze',move:'Move your upper body gently side to side',emoji:'🍃',key:'sway'},
 {title:'Wave to a friend',move:'Lift one hand and wave gently',emoji:'👋',key:'wave'},
 {title:'Find your nose',move:'Bring one hand gently towards your nose',emoji:'😊',key:'nose'},
 {title:'Reach up comfortably',move:'Raise one arm as far as feels comfortable',emoji:'🙋',key:'arm'},
 {title:'A final little clap',move:'Bring your hands together softly',emoji:'👏',key:'clap'},
 {title:'One last gentle sway',move:'Sway your shoulders gently side to side',emoji:'🌷',key:'sway'}
] as const;
export default function MovementGame({kind,onEvent}:{kind:'dance'|'simon';onEvent:(s:string)=>void;cameraEnabled?:boolean}){
 const list=kind==='dance'?dance:simon,total=kind==='dance'?12:20;
 const[step,setStep]=useState(0),[message,setMessage]=useState('Follow the instruction at your own comfortable pace.'),[done,setDone]=useState(false),[cameraError,setCameraError]=useState('');
 const item=list[step%list.length],round=Math.floor(step/list.length)+1;
 const complete=useCallback((s:string)=>{if(done)return;const next=step+1;setMessage('Lovely! '+s+'.');onEvent('correct '+(kind==='dance'?'Seated Garden Dance: ':'Simon Says: ')+s);if(next>=total){setDone(true);setMessage(kind==='dance'?'Beautiful work. You completed your garden movement session!':'Wonderful listening and movement. You completed all 20 turns!')}else{setStep(next);setMessage(kind==='dance'?'Lovely! Take a breath, then follow the next movement.':'Well done! Listen for the next instruction.')}},[done,step,total,kind,onEvent]);
 const restart=()=>{setStep(0);setDone(false);setCameraError('');setMessage('Follow the instruction at your own comfortable pace.')};
 return <div className="movement-wrap">
  <div className="game-level"><span>{kind==='dance'?'Seated Garden Dance':'Simon Says'}</span><span>{done?'Complete':kind==='dance'?'Move '+(step+1)+' of 12 · Round '+round+' of 3':'Turn '+(step+1)+' of 20'}</span></div>
  {!done?<><div className="movement-prompt"><div className="movement-illustration">{item.emoji}</div><h2>{item.title}</h2><p>{item.move}</p><div className="movement-progress" aria-label="Session progress"><span style={{width:(step/total*100)+'%'}}/></div><small>{kind==='dance'?'A gentle full seated routine · pause whenever you need':'Follow one instruction at a time'}</small></div>
   <CameraTracker mode={item.key} onMove={complete} onFallback={(detail?:string)=>setCameraError(detail||'Camera or movement tracking could not start.')}/>
   <p className="success">{cameraError||message}</p>
  </>:<div className="mirror-result"><div className="movement-illustration">{kind==='dance'?'🌼':'🌟'}</div><h2>{kind==='dance'?'A lovely garden workout!':'Simon says: well done!'}</h2><p>{kind==='dance'?'You completed all 12 gentle movements across three rounds.':'You completed all 20 movements.'}</p><strong className="final-score">100%</strong><button className="primary" onClick={restart}>Play again</button></div>}
 </div>
}