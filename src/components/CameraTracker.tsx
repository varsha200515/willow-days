import{useCallback,useEffect,useRef,useState}from'react';
import{FilesetResolver,PoseLandmarker}from'@mediapipe/tasks-vision';
type Mode='arm'|'clap'|'sway'|'march'|'wave'|'nose'|'pose-up'|'pose-left'|'hands-shoulders'|'row'|'choice';
const WASM_CDNS=['https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm','https://unpkg.com/@mediapipe/tasks-vision@0.10.35/wasm'];
const MODEL='https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
const errorText=(e:unknown)=>e instanceof Error?(e.name&&e.name!=='Error'?e.name+': ':'')+(e.message||'No details'):typeof e==='string'?e:String(e??'Unknown camera error');
type Point={x:number;y:number;visibility?:number};
const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
export default function CameraTracker({onMove,onFallback,mode='arm'}:{onMove:(s:string)=>void;onFallback:(detail?:string)=>void;mode?:Mode}){
 const video=useRef<HTMLVideoElement>(null),moveRef=useRef(onMove),fallbackRef=useRef(onFallback);
 moveRef.current=onMove;fallbackRef.current=onFallback;
 const[status,setStatus]=useState('Preparing your camera…'),[attempt,setAttempt]=useState(0),[cameraReady,setCameraReady]=useState(false);
 const retry=useCallback(()=>setAttempt(v=>v+1),[]);
 useEffect(()=>{let live=true,raf=0,stream:MediaStream|undefined,pose:PoseLandmarker|undefined,lastInference=0,lastEmit=0,heldSince=0,lastCandidate='',lastSeen=0,rowPhase:'out'|'in'='out',rowReady=false,baselineReady=false,baselineSamples=0,baselineKnee=0;
 let smoothed:Point[]|null=null,history:{x:number;t:number}[]=[];
 const stop=()=>{if(raf)cancelAnimationFrame(raf);pose?.close();stream?.getTracks().forEach(t=>t.stop())};
 async function start(){
  setCameraReady(false);setStatus('Requesting camera access…');
  try{
   if(!window.isSecureContext&&location.hostname!=='localhost'&&location.hostname!=='127.0.0.1')throw new Error('Camera access requires HTTPS.');
   if(!navigator.mediaDevices?.getUserMedia)throw new Error('This browser cannot access a camera. Open the site in Chrome or Edge over HTTPS.');
   try{stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'user'},width:{ideal:640},height:{ideal:480},frameRate:{ideal:30,max:30}}})}
   catch(first){console.warn('Preferred camera constraints failed; retrying basic camera:',first);stream=await navigator.mediaDevices.getUserMedia({audio:false,video:true})}
   if(!live){stream.getTracks().forEach(t=>t.stop());return}
   const v=video.current;if(!v)throw new Error('Camera preview could not be created.');
   v.srcObject=stream;v.muted=true;v.playsInline=true;
   await new Promise<void>((resolve,reject)=>{if(v.readyState>=1){resolve();return}const timer=window.setTimeout(()=>reject(new Error('Camera took too long to start. Close other apps using the camera and retry.')),10000);v.onloadedmetadata=()=>{clearTimeout(timer);resolve()};v.onerror=()=>{clearTimeout(timer);reject(new Error('The browser could not display the camera preview.'))}});
   await v.play();if(!live)return;setCameraReady(true);setStatus('Camera connected. Loading movement recognition…');
   let vision:any;const failures:string[]=[];
   for(const cdn of WASM_CDNS){try{vision=await FilesetResolver.forVisionTasks(cdn);break}catch(e){failures.push(cdn+': '+errorText(e));console.warn('MediaPipe WASM CDN failed',e)}}
   if(!vision)throw new Error('MediaPipe files could not load. '+failures.join(' | '));
   setStatus('Loading movement model…');
   const response=await fetch(MODEL,{mode:'cors',cache:'force-cache'});if(!response.ok)throw new Error('Movement model download failed (HTTP '+response.status+').');
   const bytes=new Uint8Array(await response.arrayBuffer());if(bytes.byteLength<1000000)throw new Error('Movement model download was incomplete.');
   setStatus('Starting movement recognition…');
   pose=await PoseLandmarker.createFromOptions(vision,{baseOptions:{modelAssetBuffer:bytes,delegate:'CPU'},runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.22,minPosePresenceConfidence:.22,minTrackingConfidence:.22});
   if(!live)return;setStatus('Ready! Move gently; small comfortable movements count.');
   const tick=(now:number)=>{
    if(!live)return;
    const el=video.current;
    if(el&&el.readyState>=2&&pose&&now-lastInference>=33){
     lastInference=now;
     try{
      const raw=pose.detectForVideo(el,now).landmarks?.[0];
      if(raw){
       // Exponential smoothing suppresses single-frame landmark jitter without demanding exact poses.
       smoothed=raw.map((p,i)=>{const old=smoothed?.[i],v=(p as any).visibility??1;return old?{x:old.x*.58+p.x*.42,y:old.y*.58+p.y*.42,visibility:v}:{x:p.x,y:p.y,visibility:v}});
       const p=smoothed,at=Date.now(),ok=(i:number)=>!!p[i]&&(p[i].visibility??1)>.12,pt=(i:number)=>p[i];
       const ids=[11,12,13,14,15,16,23,24,25,26,0],valid=ids.some(ok);
       if(valid){
        const [nose,ls,rs,le,re,lw,rw,lh,rh,lk,rk]=[pt(0),pt(11),pt(12),pt(13),pt(14),pt(15),pt(16),pt(23),pt(24),pt(25),pt(26)];
        const shoulders=ok(11)&&ok(12)?Math.max(.07,dist(ls,rs)):.2;
        let candidate='';
        const raised=(w:Point,e:Point,s:Point,wi:number,ei:number)=>ok(wi)&&w.y<s.y+shoulders*.22||ok(ei)&&e.y<s.y-shoulders*.12;
        if(mode==='arm'&&ok(11)&&ok(12)&&(raised(lw,le,ls,15,13)||raised(rw,re,rs,16,14)))candidate='Arm raised';
        if(mode==='pose-up'&&ok(11)&&ok(12)){const leftSeen=ok(15)||ok(13),rightSeen=ok(16)||ok(14),leftUp=raised(lw,le,ls,15,13),rightUp=raised(rw,re,rs,16,14);if(leftSeen&&rightSeen?leftUp&&rightUp:leftUp||rightUp)candidate='Both arms raised';}
        if(mode==='pose-left'&&ok(11)&&ok(12)){
         const left=ok(15)&&Math.abs(lw.x-ls.x)>shoulders*.72&&Math.abs(lw.y-ls.y)<shoulders*1.65;
         const right=ok(16)&&Math.abs(rw.x-rs.x)>shoulders*.72&&Math.abs(rw.y-rs.y)<shoulders*1.65;
         if(left||right)candidate='Arm extended to the side';
        }
        if(mode==='hands-shoulders'&&ok(11)&&ok(12)&&((ok(15)&&dist(lw,ls)<shoulders*.95)||(ok(16)&&dist(rw,rs)<shoulders*.95)))candidate='Hands reached shoulders';
        if(mode==='clap'&&ok(15)&&ok(16)&&dist(lw,rw)<shoulders*1.2&&Math.abs((lw.y+rw.y)/2-(ls.y+rs.y)/2)<shoulders*2.2)candidate='Clap';
        if(mode==='nose'&&ok(0)&&((ok(15)&&dist(lw,nose)<shoulders*.95)||(ok(16)&&dist(rw,nose)<shoulders*.95)))candidate='Touched nose';
        if(mode==='wave'&&ok(15)&&ok(11)&&lw.y<ls.y+shoulders*.65){
         history.push({x:lw.x,t:at});history=history.filter(h=>at-h.t<1500);
         if(history.length>=5&&Math.max(...history.map(h=>h.x))-Math.min(...history.map(h=>h.x))>shoulders*.28)candidate='Waved hello';
        }
        if(mode==='sway'&&ok(11)&&ok(12)&&ok(23)&&ok(24)){
         const lean=((ls.x+rs.x)-(lh.x+rh.x))/2/shoulders;
         history.push({x:lean,t:at});history=history.filter(h=>at-h.t<2200);
         if(history.length>=6&&Math.max(...history.map(h=>h.x))-Math.min(...history.map(h=>h.x))>.10)candidate='Swayed gently';
        }
        if(mode==='march'&&((ok(23)&&ok(25))||(ok(24)&&ok(26)))){
         const lifts=[ok(23)&&ok(25)?lh.y-lk.y:null,ok(24)&&ok(26)?rh.y-rk.y:null].filter((v):v is number=>v!==null);
         const kneeLift=Math.max(...lifts);
         if(!baselineReady){baselineKnee=(baselineKnee*baselineSamples+kneeLift)/(baselineSamples+1);baselineSamples++;if(baselineSamples>=12)baselineReady=true}
         else if(kneeLift>baselineKnee+shoulders*.10)candidate='Lifted a knee';
        }
        if(mode==='choice'&&ok(11)&&ok(12)&&ok(23)&&ok(24)){
         const offset=((ls.x+rs.x)-(lh.x+rh.x))/2/shoulders;
         if(!baselineReady){baselineKnee=(baselineKnee*baselineSamples+offset)/(baselineSamples+1);baselineSamples++;if(baselineSamples>=24)baselineReady=true}
         else{const delta=offset-baselineKnee;if(Math.abs(delta)<.045)rowReady=true;if(rowReady&&Math.abs(delta)>.10)candidate=delta>0?'Leaned left':'Leaned right'}
        }
        if(mode==='row'){
         // Rowing is recognised from the elbow opening/closing cycle, not wrist distance
         // from the shoulder (which changes very little when hands move toward the camera).
         const armAngles:number[]=[];
         const elbowAngle=(s:Point,e:Point,w:Point)=>{
          const ax=s.x-e.x,ay=s.y-e.y,bx=w.x-e.x,by=w.y-e.y;
          const denom=Math.hypot(ax,ay)*Math.hypot(bx,by);
          if(denom<.0001)return 0;
          return Math.acos(Math.max(-1,Math.min(1,(ax*bx+ay*by)/denom)))*180/Math.PI;
         };
         if(ok(11)&&ok(13)&&ok(15))armAngles.push(elbowAngle(ls,le,lw));
         if(ok(12)&&ok(14)&&ok(16))armAngles.push(elbowAngle(rs,re,rw));
         if(armAngles.length){
          const extension=armAngles.reduce((sum,a)=>sum+a,0)/armAngles.length;
          history.push({x:extension,t:at});history=history.filter(h=>at-h.t<900);
          const smoothAngle=history.reduce((sum,h)=>sum+h.x,0)/history.length;
          if(rowPhase==='out'&&smoothAngle>125){rowPhase='in';history=[];}
          else if(rowPhase==='in'&&smoothAngle<112){rowPhase='out';candidate='Completed rowing stroke';history=[]}
         }
        }
        if(candidate){
         if(candidate!==lastCandidate){lastCandidate=candidate;heldSince=at}
         lastSeen=at;
         const hold=mode==='wave'||mode==='sway'?260:mode==='row'?120:180;
         if(at-heldSince>=hold&&at-lastEmit>700){lastEmit=at;moveRef.current(candidate);}
        }else if(at-lastSeen>380){lastCandidate='';heldSince=0;if(mode==='choice')rowReady=true}
       }
      }
     }catch(e){console.error('Pose frame processing failed',e);if(live){setStatus('Movement tracking stopped: '+errorText(e));fallbackRef.current(errorText(e));live=false;return}}
    }
    raf=requestAnimationFrame(tick);
   };
   raf=requestAnimationFrame(tick);
  }catch(e){console.error('Willow Days camera setup failed',e);if(live){setCameraReady(Boolean(stream));const detail=errorText(e);setStatus(stream?'Camera connected, but movement tracking failed: '+detail:detail);fallbackRef.current(detail)}}
 }
 start();return()=>{live=false;stop()};
 },[mode,attempt]);
 return <div className="camera"><div className="camera-status"><span className={cameraReady?'camera-dot ready':'camera-dot'}/> <small>{cameraReady?'Camera connected · processed on this device':'Camera setup'}</small></div><video ref={video} muted playsInline autoPlay/><p role="status">{status}</p><button type="button" className="camera-retry" onClick={retry}>↻ Retry camera</button><small>Keep your upper body and hands in view. Sit comfortably and move only within your comfortable range. Video is not recorded.</small></div>
}
