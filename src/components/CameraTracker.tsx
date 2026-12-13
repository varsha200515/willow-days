import{useCallback,useEffect,useRef,useState}from'react';
import{FilesetResolver,PoseLandmarker}from'@mediapipe/tasks-vision';
type Mode='arm'|'clap'|'sway'|'march'|'wave'|'nose'|'pose-up'|'pose-left'|'hands-shoulders'|'row'|'choice';
const WASM_CDNS=['https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm','https://unpkg.com/@mediapipe/tasks-vision@0.10.35/wasm'];
const errorText=(value:unknown)=>{if(value instanceof Error){const name=value.name&&value.name!=='Error'?value.name+': ':'';return name+(value.message||'No error message was supplied')}if(typeof value==='string'&&value.trim())return value;if(value&&typeof value==='object'){try{const v=value as {message?:unknown;name?:unknown;code?:unknown;stack?:unknown};const parts=[typeof v.name==='string'?v.name:'',typeof v.code==='string'||typeof v.code==='number'?'code '+v.code:'',typeof v.message==='string'?v.message:'',typeof v.stack==='string'?v.stack.split('\\n')[0]:''].filter(Boolean);return parts.join(': ')||JSON.stringify(value)}catch{return String(value)}}return String(value??'Unknown MediaPipe error')};
const MODEL='https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
export default function CameraTracker({onMove,onFallback,mode='arm'}:{onMove:(s:string)=>void;onFallback:(detail?:string)=>void;mode?:Mode}){
 const video=useRef<HTMLVideoElement>(null),moveRef=useRef(onMove),fallbackRef=useRef(onFallback),retryRef=useRef<()=>void>(()=>{});
 moveRef.current=onMove;fallbackRef.current=onFallback;
 const[status,setStatus]=useState('Preparing your camera…'),[attempt,setAttempt]=useState(0),[cameraReady,setCameraReady]=useState(false);
 const retry=useCallback(()=>setAttempt(v=>v+1),[]);
 useEffect(()=>{retryRef.current=retry},[retry]);
 useEffect(()=>{let live=true,raf=0,stream:MediaStream|undefined,pose:PoseLandmarker|undefined,last=0,rowPhase='forward';let history:{x:number;y:number;t:number}[]=[];let choiceBaseline=0,choiceSamples=0,choiceReady=false,choiceArmed=true,choiceCandidate='',choiceCandidateAt=0;
 const stop=()=>{if(raf)cancelAnimationFrame(raf);pose?.close();stream?.getTracks().forEach(t=>t.stop())};
 async function start(){
  setCameraReady(false);setStatus('Requesting camera access…');
  try{
   if(!window.isSecureContext&&location.hostname!=='localhost'&&location.hostname!=='127.0.0.1')throw new Error('Camera access requires HTTPS. Open the secure Vercel website.');
   if(!navigator.mediaDevices?.getUserMedia)throw new Error('This browser cannot access a camera. Open the site in Chrome or Edge over HTTPS.');
   try{stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'user'},width:{ideal:640},height:{ideal:480}}})}
   catch(first){console.warn('Preferred camera constraints failed; retrying basic camera:',first);stream=await navigator.mediaDevices.getUserMedia({audio:false,video:true})}
   if(!live){stream.getTracks().forEach(t=>t.stop());return}
   const v=video.current;if(!v)throw new Error('Camera preview could not be created.');
   v.srcObject=stream;v.muted=true;v.playsInline=true;
   await new Promise<void>((resolve,reject)=>{if(v.readyState>=1){resolve();return}const timer=window.setTimeout(()=>reject(new Error('Camera took too long to start. Close other apps using the camera and retry.')),10000);v.onloadedmetadata=()=>{clearTimeout(timer);resolve()};v.onerror=()=>{clearTimeout(timer);reject(new Error('The browser could not display the camera preview.'))}});
   await v.play();if(!live)return;setCameraReady(true);setStatus('Camera connected. Loading movement recognition…');
   let vision:any;const wasmErrors:string[]=[];
   for(const cdn of WASM_CDNS){try{vision=await FilesetResolver.forVisionTasks(cdn);break}catch(e){const detail=errorText(e);wasmErrors.push(cdn+': '+detail);console.warn('MediaPipe WASM CDN failed:',cdn,e)}}
   if(!vision)throw new Error('Camera is on, but MediaPipe movement files could not load. '+wasmErrors.join(' | '));
   setStatus('Downloading the movement model…');
   const modelResponse=await fetch(MODEL,{mode:'cors',cache:'force-cache'});
   if(!modelResponse.ok)throw new Error('Movement model download failed (HTTP '+modelResponse.status+'). Check your internet connection or allow storage.googleapis.com.');
   const modelBytes=new Uint8Array(await modelResponse.arrayBuffer());
   if(modelBytes.byteLength<1000000)throw new Error('Movement model download was incomplete ('+modelBytes.byteLength+' bytes). Please retry on a stable connection.');
   setStatus('Starting movement recognition…');
   try{pose=await PoseLandmarker.createFromOptions(vision,{baseOptions:{modelAssetBuffer:modelBytes,delegate:'CPU'},runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.32,minPosePresenceConfidence:.32,minTrackingConfidence:.32})}
   catch(cpuError){console.error('MediaPipe CPU initialisation failed:',cpuError);throw new Error('Pose recognition could not initialise: '+errorText(cpuError))}
   if(!live)return;setStatus('Ready! Keep your upper body and hands in view.');
   const tick=()=>{if(!live)return;const el=video.current;if(el&&el.readyState>=2&&pose){try{const p=pose.detectForVideo(el,performance.now()).landmarks?.[0];if(p){
    const nose=p[0],ls=p[11],rs=p[12],le=p[13],re=p[14],lw=p[15],rw=p[16],lh=p[23],rh=p[24],lk=p[25],rk=p[26];
    const vis=(q:any)=>q&&((q.visibility??1)>.10),angle=(a:any,b:any,c:any)=>{const x=[a.x-b.x,a.y-b.y],y=[c.x-b.x,c.y-b.y],den=Math.hypot(...x)*Math.hypot(...y);return den?Math.acos(Math.max(-1,Math.min(1,(x[0]*y[0]+x[1]*y[1])/den)))*180/Math.PI:0};
    let detected='';const cooldown=Date.now()-last>850;
    if(mode==='arm'&&vis(ls)&&vis(rs)&&((vis(lw)&&lw.y<ls.y+.035)||(vis(rw)&&rw.y<rs.y+.035)||(vis(le)&&le.y<ls.y-.02)||(vis(re)&&re.y<rs.y-.02)))detected='Arm raised';
    if(mode==='clap'&&vis(lw)&&vis(rw)&&Math.abs(lw.x-rw.x)<.28&&Math.abs(lw.y-rw.y)<.32)detected='Clap';
    if(mode==='nose'&&vis(lw)&&vis(rw)&&vis(nose)&&(Math.hypot(lw.x-nose.x,lw.y-nose.y)<.17||Math.hypot(rw.x-nose.x,rw.y-nose.y)<.17))detected='Touched nose';
    if(mode==='wave'&&vis(lw)&&vis(ls)&&lw.y<ls.y+.05){history.push({x:lw.x,y:lw.y,t:Date.now()});history=history.filter(h=>Date.now()-h.t<1300);if(history.length>4&&Math.max(...history.map(h=>h.x))-Math.min(...history.map(h=>h.x))>.055)detected='Waved hello'}
    if(mode==='sway'&&vis(ls)&&vis(rs)){history.push({x:(ls.x+rs.x)/2,y:(ls.y+rs.y)/2,t:Date.now()});history=history.filter(h=>Date.now()-h.t<1800);if(history.length>5&&Math.max(...history.map(h=>h.x))-Math.min(...history.map(h=>h.x))>.035)detected='Swayed gently'}
    if(mode==='march'&&vis(lh)&&vis(rh)&&vis(lk)&&vis(rk)&&(lk.y<lh.y+.015||rk.y<rh.y+.015))detected='Lifted a knee';
    if(mode==='pose-up'&&vis(lw)&&vis(rw)&&vis(ls)&&vis(rs)&&vis(le)&&vis(re)&&vis(lh)&&vis(rh)&&(lw.y<ls.y+.06||le.y<ls.y+.04)&&(rw.y<rs.y+.06||re.y<rs.y+.04))detected='Both arms raised';
    if(mode==='pose-left'&&vis(lw)&&vis(ls)&&vis(le)&&vis(lh)&&vis(rw)&&vis(rs)&&vis(re)&&vis(rh)){const leftOut=Math.abs(lw.y-ls.y)<.68&&Math.abs(lw.x-ls.x)>.055;const rightOut=Math.abs(rw.y-rs.y)<.68&&Math.abs(rw.x-rs.x)>.055;if(leftOut||rightOut)detected='Arm extended to the side'}
    if(mode==='hands-shoulders'&&vis(lw)&&vis(rw)&&vis(ls)&&vis(rs)&&Math.hypot(lw.x-ls.x,lw.y-ls.y)<.52&&Math.hypot(rw.x-rs.x,rw.y-rs.y)<.52)detected='Hands reached shoulders';
    if(mode==='choice'&&vis(ls)&&vis(rs)&&vis(lh)&&vis(rh)){
      const hipCenter=(lh.x+rh.x)/2;
      const shoulderCenter=(ls.x+rs.x)/2;const offset=shoulderCenter-hipCenter;
      if(!choiceReady){choiceBaseline=(choiceBaseline*choiceSamples+offset)/(choiceSamples+1);choiceSamples++;if(choiceSamples>=12)choiceReady=true}
      else{
       const delta=offset-choiceBaseline;
       if(!choiceArmed&&Math.abs(delta)<.018)choiceArmed=true;
       const side=delta>.025?'Leaned left':delta<-.025?'Leaned right':'';
       if(side){if(choiceCandidate!==side){choiceCandidate=side;choiceCandidateAt=Date.now()}else if(Date.now()-choiceCandidateAt>120&&choiceArmed){detected=side;choiceArmed=false;choiceCandidate=''}}else{choiceCandidate='';choiceCandidateAt=0}
      }
    }
    if(mode==='row'&&vis(lw)&&vis(rw)&&vis(ls)&&vis(rs)){const forward=(Math.hypot(lw.x-ls.x,lw.y-ls.y)+Math.hypot(rw.x-rs.x,rw.y-rs.y))/2;history.push({x:forward,y:(lw.y+rw.y)/2,t:Date.now()});history=history.filter(h=>Date.now()-h.t<3200);if(history.length>=5){const a=history[0].x,b=history[history.length-1].x,span=Math.max(...history.map(h=>h.x))-Math.min(...history.map(h=>h.x));if(span>.035&&Math.abs(b-a)>.018){const direction=b>a?'forward':'back';if(rowPhase==='forward'&&direction==='back'){rowPhase='forward';detected='Completed rowing stroke';history=[]}else if(rowPhase==='forward'&&direction==='forward')rowPhase='back';else if(rowPhase==='back'&&direction==='back')rowPhase='forward'}}}
    if(detected&&cooldown){last=Date.now();if(mode!=='row')history=[];moveRef.current(detected)}
   }}catch(e){console.error('Pose frame processing failed:',e);if(live){setStatus('Movement tracking stopped: '+errorText(e));fallbackRef.current(errorText(e));live=false;return}}}raf=requestAnimationFrame(tick)};tick();
  }catch(e){console.error('Willow Days camera setup failed:',e);if(live){setCameraReady(Boolean(stream));const detail=errorText(e);setStatus(stream?'Camera connected, but movement tracking failed: '+detail:detail);fallbackRef.current(detail)}}
 }
 start();return()=>{live=false;stop()};
 },[mode,attempt]);
 return <div className="camera"><div className="camera-status"><span className={cameraReady?'camera-dot ready':'camera-dot'}/> <small>{cameraReady?'Camera connected · processed on this device':'Camera setup'}</small></div><video ref={video} muted playsInline autoPlay/><p role="status">{status}</p><button type="button" className="camera-retry" onClick={retry}>↻ Retry camera</button><small>Keep your upper body and hands in view. Sit comfortably and move only within your comfortable range. Video is not recorded.</small></div>
}
