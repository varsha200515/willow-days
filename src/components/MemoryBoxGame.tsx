import{useState}from'react';
const SONGS_KEY='willow-days-memory-songs',PLAYLIST_KEY='willow-days-spotify-playlist',DEFAULT_PLAYLIST='https://open.spotify.com/playlist/7LI3zw8HLkjKo5YpvA26KG';
type Song={title:string;artist:string;url:string};
const readSongs=():Song[]=>{try{return JSON.parse(localStorage.getItem(SONGS_KEY)||'[]')}catch{return []}};
const spotifyResource=(raw:string,kind:'track'|'playlist')=>{try{const value=raw.trim();const prefix='spotify:'+kind+':';if(value.startsWith(prefix)){const id=value.slice(prefix.length).split(/[?#]/)[0];return /^[A-Za-z0-9]+$/.test(id)?'https://open.spotify.com/embed/'+kind+'/'+id+'?utm_source=generator':''}const u=new URL(value);if(u.protocol!=='https:'||!(u.hostname==='spotify.com'||u.hostname.endsWith('.spotify.com')))return '';const parts=u.pathname.split('/').filter(Boolean),i=parts.indexOf(kind),id=i>=0?parts[i+1]:'';return id&&/^[A-Za-z0-9]+$/.test(id)?'https://open.spotify.com/embed/'+kind+'/'+id+'?utm_source=generator':''}catch{return ''}};
const trackUrl=(raw:string)=>spotifyResource(raw,'track').replace('/embed/track/','/track/').split('?')[0];
const shuffle=<T,>(items:T[])=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export default function MemoryBoxGame({onEvent}:{onEvent:(s:string)=>void}){
 const[songs,setSongs]=useState<Song[]>(readSongs),[title,setTitle]=useState(''),[artist,setArtist]=useState(''),[url,setUrl]=useState(''),[playlist,setPlaylist]=useState(()=>localStorage.getItem(PLAYLIST_KEY)||DEFAULT_PLAYLIST),[edit,setEdit]=useState(false),[target,setTarget]=useState<Song|null>(null),[options,setOptions]=useState<Song[]>([]),[answered,setAnswered]=useState(false),[correct,setCorrect]=useState(false),[round,setRound]=useState(0),[used,setUsed]=useState<string[]>([]),[finished,setFinished]=useState(false);
 const saveSongs=(next:Song[])=>{setSongs(next);localStorage.setItem(SONGS_KEY,JSON.stringify(next))};
 const makeRound=(pool=songs,previous=used)=>{if(pool.length<4)return;let available=pool.filter(s=>!previous.includes(s.url));if(!available.length)available=pool;const chosen=available[Math.floor(Math.random()*available.length)],distractors=shuffle(pool.filter(s=>s.url!==chosen.url)).slice(0,3);setTarget(chosen);setOptions(shuffle([chosen,...distractors]));setUsed(available.length===pool.length&&previous.length>=pool.length?[chosen.url]:[...previous,chosen.url]);setAnswered(false);setCorrect(false);setFinished(false);setRound(v=>v===0?1:Math.min(5,v+1));onEvent('Memory Box started song quiz round')};
 const add=()=>{const link=trackUrl(url);if(!title.trim()||!link)return;if(songs.some(s=>trackUrl(s.url)===link))return;const next=[...songs,{title:title.trim(),artist:artist.trim(),url:link}];saveSongs(next);setTitle('');setArtist('');setUrl('');if(next.length>=4&&!target)makeRound(next,[])};
 const answer=(song:Song)=>{if(answered||!target)return;const ok=song.url===target.url;setAnswered(true);setCorrect(ok);onEvent('Memory Box '+(ok?'correct':'incorrect')+' song answer song:'+encodeURIComponent(target.url)+' label:'+encodeURIComponent(target.title))};
 const remove=(i:number)=>{const next=songs.filter((_,n)=>n!==i);saveSongs(next);setTarget(null);setOptions([]);setUsed([]);setAnswered(false);setRound(0)};
 const start=()=>{setRound(0);setUsed([]);setTarget(null);setOptions([]);setAnswered(false);setCorrect(false);setFinished(false);makeRound(songs,[])};
 const savePlaylist=()=>{if(!spotifyResource(playlist,'playlist'))return;localStorage.setItem(PLAYLIST_KEY,playlist);window.dispatchEvent(new Event('willow-playlist-change'))};
 return <div className="memorybox-wrap">
  <p>Listen to a familiar song, then choose the matching title from four options.</p>
  {target&&!finished&&<section className="memory-prompt"><b>Song round {round} of 5</b><div className="mystery-song-player"><a href={target.url} target="_blank" rel="noreferrer" aria-label="Play the mystery song on Spotify"><span aria-hidden="true">▶</span><b>Play mystery song</b></a></div><p className="spotify-note">Spotify will open in a new tab. Listen, return here, and choose the song you heard.</p><p className="quiz-question">Which song did you hear?</p><div className="choices song-options">{options.map((s,i)=><button key={s.url+i} disabled={answered} className={answered&&s.url===target.url?'selected-answer':''} onClick={()=>answer(s)}>{s.title}</button>)}</div>{answered&&<p className="success">{correct?'Wonderful! You recognised the song.':'Good try! Thank you for listening.'}</p>}{answered&&round<5&&<button className="primary" onClick={()=>makeRound()}>Next song →</button>}{answered&&round===5&&<button className="primary" onClick={()=>setFinished(true)}>See completion</button>}</section>}
  {finished&&<section className="memory-prompt"><h3>Five lovely rounds completed!</h3><p>Your song quiz is finished. Well done for listening and remembering.</p><button className="primary" onClick={start}>Start a new five-round quiz</button></section>}
  {!target&&!finished&&<p className="empty-photos">{songs.length<4?'Your caregiver needs to add '+(4-songs.length)+' more tracks to create four answer choices.':'Your song quiz is ready.'} ({songs.length} tracks saved)</p>}
  {songs.length>=4&&!target&&!finished&&<button className="primary" onClick={start}>Start five song rounds</button>}
  <button className="link" onClick={()=>setEdit(v=>!v)}>{edit?'Close caregiver settings':'⚙ Caregiver: manage music'}</button>
  {edit&&<section className="memory-prompt"><h3>Caregiver settings</h3>
   <label>Spotify playlist link<input className="spotify-input" value={playlist} onChange={e=>setPlaylist(e.target.value)} placeholder="https://open.spotify.com/playlist/…"/></label>
   <button className="primary" onClick={savePlaylist} disabled={!spotifyResource(playlist,'playlist')}>Save playlist link</button>
   <p className="spotify-note">The playlist is available in the background music control. Spotify does not expose a playlist's full track list to this website without account authorisation, so add individual track links below for the quiz.</p>
   <hr/><h3>Add individual tracks for the quiz</h3>
   <label>Song title<input className="spotify-input" value={title} onChange={e=>setTitle(e.target.value)} placeholder="Song title"/></label>
   <label>Artist (optional)<input className="spotify-input" value={artist} onChange={e=>setArtist(e.target.value)} placeholder="Artist"/></label>
   <label>Spotify track URL<input className="spotify-input" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://open.spotify.com/track/…"/></label>
   <button className="primary" onClick={add} disabled={!title.trim()||!trackUrl(url)}>Add track</button>
   {songs.map((s,i)=><p key={s.url} className="history">{s.title}{s.artist?' · '+s.artist:''} <button className="link" onClick={()=>remove(i)}>Remove</button></p>)}
  </section>}
 </div>
}
