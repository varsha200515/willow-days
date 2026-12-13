import{useState}from'react';
const SONGS_KEY='willow-days-memory-songs',PLAYLIST_KEY='willow-days-spotify-playlist';
type Song={title:string;artist:string;url:string};
const readSongs=():Song[]=>{try{return JSON.parse(localStorage.getItem(SONGS_KEY)||'[]')}catch{return []}};
const spotifyResource=(raw:string,kind:'track'|'playlist')=>{try{const value=raw.trim();const prefix='spotify:'+kind+':';if(value.startsWith(prefix)){const id=value.slice(prefix.length).split(/[?#]/)[0];return /^[A-Za-z0-9]+$/.test(id)?'https://open.spotify.com/embed/'+kind+'/'+id+'?utm_source=generator':''}const u=new URL(value);if(u.protocol!=='https:'||!(u.hostname==='spotify.com'||u.hostname.endsWith('.spotify.com')))return '';const parts=u.pathname.split('/').filter(Boolean),i=parts.indexOf(kind),id=i>=0?parts[i+1]:'';return id&&/^[A-Za-z0-9]+$/.test(id)?'https://open.spotify.com/embed/'+kind+'/'+id+'?utm_source=generator':''}catch{return ''}};
const shuffle=<T,>(items:T[])=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export default function MemoryBoxGame({onEvent}:{onEvent:(s:string)=>void}){
 const[songs,setSongs]=useState<Song[]>(readSongs),[title,setTitle]=useState(''),[artist,setArtist]=useState(''),[url,setUrl]=useState(''),[playlist,setPlaylist]=useState(()=>localStorage.getItem(PLAYLIST_KEY)||''),[edit,setEdit]=useState(false),[target,setTarget]=useState<Song|null>(null),[options,setOptions]=useState<Song[]>([]),[answered,setAnswered]=useState(false),[correct,setCorrect]=useState(false),[round,setRound]=useState(0),[used,setUsed]=useState<string[]>([]);
 const saveSongs=(next:Song[])=>{setSongs(next);localStorage.setItem(SONGS_KEY,JSON.stringify(next))};
 const makeRound=(pool=songs,previous=used)=>{if(pool.length<4)return;let available=pool.filter(s=>!previous.includes(s.url));if(!available.length)available=pool;const chosen=available[Math.floor(Math.random()*available.length)],distractors=shuffle(pool.filter(s=>s.url!==chosen.url)).slice(0,3);setTarget(chosen);setOptions(shuffle([chosen,...distractors]));setUsed(available.length===pool.length&&previous.length>=pool.length?[chosen.url]:[...previous,chosen.url]);setAnswered(false);setCorrect(false);setRound(v=>v+1);onEvent('Memory Box started song quiz round')};
 const add=()=>{const embed=spotifyResource(url,'track');if(!title.trim()||!embed)return;const canonical=embed.replace('/embed/track/','/track/').split('?')[0];if(songs.some(s=>spotifyResource(s.url,'track')===embed))return;const next=[...songs,{title:title.trim(),artist:artist.trim(),url:canonical}];saveSongs(next);setTitle('');setArtist('');setUrl('');if(next.length>=4&&!target)makeRound(next,[])};
 const answer=(song:Song)=>{if(answered||!target)return;const ok=song.url===target.url;setAnswered(true);setCorrect(ok);onEvent('Memory Box '+(ok?'correct song answer':'incorrect song answer'))};
 const remove=(i:number)=>{const next=songs.filter((_,n)=>n!==i);saveSongs(next);setTarget(null);setOptions([]);setUsed([]);setAnswered(false)};
 const playlistSrc=spotifyResource(playlist,'playlist');
 return <div className="memorybox-wrap">
  <div className="memorybox-art"><div className="keepsake">🎵</div><small>A little box of favourite songs</small></div>
  <h2>Which song is playing?</h2>
  <p>Your caregiver can add a Spotify playlist to listen to, or add individual tracks to play a random song and answer a four-choice quiz.</p>
  {playlistSrc&&<section className="memory-prompt"><h3>Caregiver playlist</h3><div className="spotify-track-player"><iframe title="Caregiver Spotify playlist" src={playlistSrc} width="100%" height="352" frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"/></div><p className="spotify-note">You can listen to the playlist here. Spotify does not expose its track list to this website, so the random-song quiz below needs individual track links added by the caregiver.</p></section>}
  {target&&<section className="memory-prompt"><b>Song round {round}</b><div className="spotify-track-player"><iframe title="Listen to the mystery song" src={spotifyResource(target.url,'track')} width="100%" height="152" frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="eager"/></div><p className="spotify-note">Press play in Spotify's player to hear the song. When you're ready, choose its title.</p><p className="quiz-question">Which song did you hear?</p><div className="choices song-options">{options.map((s,i)=><button key={s.url+i} disabled={answered} className={answered&&s.url===target.url?'selected-answer':''} onClick={()=>answer(s)}>{s.title}</button>)}</div>{answered&&<p className="success">{correct?'Wonderful! You recognised the song.':'Good try! The song was '+target.title+'.'}</p>}{answered&&<button className="primary" onClick={()=>makeRound()}>Play another random song →</button>}</section>}
  {!target&&<p className="empty-photos">{songs.length<4?'Add '+(4-songs.length)+' more individual '+(4-songs.length===1?'track':'tracks')+' to start the four-choice song quiz.':'Your song quiz is ready.'} ({songs.length} tracks saved)</p>}
  {songs.length>=4&&!target&&<button className="primary" onClick={()=>makeRound()}>Pick a random song and play</button>}
  <button className="link" onClick={()=>setEdit(v=>!v)}>{edit?'Close caregiver settings':'⚙ Caregiver: set up playlist songs'}</button>
  {edit&&<section className="memory-prompt"><h3>Caregiver settings</h3>
   <label>Spotify playlist link<input className="spotify-input" value={playlist} onChange={e=>{setPlaylist(e.target.value);localStorage.setItem(PLAYLIST_KEY,e.target.value)}} placeholder="https://open.spotify.com/playlist/…"/></label>
   <p className="spotify-note">Paste a playlist link to show its Spotify player above. To make the random-song quiz, add at least four individual track links below. Spotify requires account authorisation for automatic playlist import; this version does not guess or invent the track list.</p>
   <hr/><h3>Add individual tracks for the quiz</h3>
   <label>Song title<input className="spotify-input" value={title} onChange={e=>setTitle(e.target.value)} placeholder="Song title"/></label>
   <label>Artist (optional)<input className="spotify-input" value={artist} onChange={e=>setArtist(e.target.value)} placeholder="Artist"/></label>
   <label>Spotify track URL<input className="spotify-input" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://open.spotify.com/track/…"/></label>
   <button className="primary" onClick={add} disabled={!title.trim()||!spotifyResource(url,'track')}>Add track</button>
   {songs.map((s,i)=><p key={s.url} className="history">{s.title}{s.artist?' · '+s.artist:''} <button className="link" onClick={()=>remove(i)}>Remove</button></p>)}
  </section>}
 </div>
}
));if(uri)return 'https://open.spotify.com/embed/'+kind+'/'+uri[1]+'?utm_source=generator';const u=new URL(value);if(u.protocol!=='https:'||!(u.hostname==='spotify.com'||u.hostname.endsWith('.spotify.com')))return '';const parts=u.pathname.split('/').filter(Boolean),i=parts.indexOf(kind),id=i>=0?parts[i+1]:'';return id&&/^[A-Za-z0-9]+$/.test(id)?'https://open.spotify.com/embed/'+kind+'/'+id+'?utm_source=generator':''}catch{return ''}};
const shuffle=<T,>(items:T[])=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export default function MemoryBoxGame({onEvent}:{onEvent:(s:string)=>void}){
 const[songs,setSongs]=useState<Song[]>(readSongs),[title,setTitle]=useState(''),[artist,setArtist]=useState(''),[url,setUrl]=useState(''),[playlist,setPlaylist]=useState(()=>localStorage.getItem(PLAYLIST_KEY)||''),[edit,setEdit]=useState(false),[target,setTarget]=useState<Song|null>(null),[options,setOptions]=useState<Song[]>([]),[answered,setAnswered]=useState(false),[correct,setCorrect]=useState(false),[round,setRound]=useState(0),[used,setUsed]=useState<string[]>([]);
 const saveSongs=(next:Song[])=>{setSongs(next);localStorage.setItem(SONGS_KEY,JSON.stringify(next))};
 const makeRound=(pool=songs,previous=used)=>{if(pool.length<4)return;let available=pool.filter(s=>!previous.includes(s.url));if(!available.length)available=pool;const chosen=available[Math.floor(Math.random()*available.length)],distractors=shuffle(pool.filter(s=>s.url!==chosen.url)).slice(0,3);setTarget(chosen);setOptions(shuffle([chosen,...distractors]));setUsed(available.length===pool.length&&previous.length>=pool.length?[chosen.url]:[...previous,chosen.url]);setAnswered(false);setCorrect(false);setRound(v=>v+1);onEvent('Memory Box started song quiz round')};
 const add=()=>{const embed=spotifyResource(url,'track');if(!title.trim()||!embed)return;if(songs.some(s=>s.url===url.trim()))return;const next=[...songs,{title:title.trim(),artist:artist.trim(),url:url.trim()}];saveSongs(next);setTitle('');setArtist('');setUrl('');if(next.length>=4&&!target)makeRound(next,[])};
 const answer=(song:Song)=>{if(answered||!target)return;const ok=song.url===target.url;setAnswered(true);setCorrect(ok);onEvent('Memory Box '+(ok?'correct song answer':'incorrect song answer'))};
 const remove=(i:number)=>{const next=songs.filter((_,n)=>n!==i);saveSongs(next);setTarget(null);setOptions([]);setUsed([]);setAnswered(false)};
 const playlistSrc=spotifyResource(playlist,'playlist');
 return <div className="memorybox-wrap">
  <div className="memorybox-art"><div className="keepsake">🎵</div><small>A little box of favourite songs</small></div>
  <h2>Which song is playing?</h2>
  <p>Your caregiver can add a Spotify playlist to listen to, or add individual tracks to play a random song and answer a four-choice quiz.</p>
  {playlistSrc&&<section className="memory-prompt"><h3>Caregiver playlist</h3><div className="spotify-track-player"><iframe title="Caregiver Spotify playlist" src={playlistSrc} width="100%" height="352" frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"/></div><p className="spotify-note">You can listen to the playlist here. Spotify does not expose its track list to this website, so the random-song quiz below needs individual track links added by the caregiver.</p></section>}
  {target&&<section className="memory-prompt"><b>Song round {round}</b><div className="spotify-track-player"><iframe title="Listen to the mystery song" src={spotifyResource(target.url,'track')} width="100%" height="152" frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="eager"/></div><p className="spotify-note">Press play in Spotify's player to hear the song. When you're ready, choose its title.</p><p className="quiz-question">Which song did you hear?</p><div className="choices song-options">{options.map((s,i)=><button key={s.url+i} disabled={answered} className={answered&&s.url===target.url?'selected-answer':''} onClick={()=>answer(s)}>{s.title}</button>)}</div>{answered&&<p className="success">{correct?'Wonderful! You recognised the song.':'Good try! The song was '+target.title+'.'}</p>}{answered&&<button className="primary" onClick={()=>makeRound()}>Play another random song →</button>}</section>}
  {!target&&<p className="empty-photos">{songs.length<4?'Add '+(4-songs.length)+' more individual '+(4-songs.length===1?'track':'tracks')+' to start the four-choice song quiz.':'Your song quiz is ready.'} ({songs.length} tracks saved)</p>}
  {songs.length>=4&&!target&&<button className="primary" onClick={()=>makeRound()}>Pick a random song and play</button>}
  <button className="link" onClick={()=>setEdit(v=>!v)}>{edit?'Close caregiver settings':'⚙ Caregiver: set up playlist songs'}</button>
  {edit&&<section className="memory-prompt"><h3>Caregiver settings</h3>
   <label>Spotify playlist link<input className="spotify-input" value={playlist} onChange={e=>{setPlaylist(e.target.value);localStorage.setItem(PLAYLIST_KEY,e.target.value)}} placeholder="https://open.spotify.com/playlist/…"/></label>
   <p className="spotify-note">Paste a playlist link to show its Spotify player above. To make the random-song quiz, add at least four individual track links below. Spotify requires account authorisation for automatic playlist import; this version does not guess or invent the track list.</p>
   <hr/><h3>Add individual tracks for the quiz</h3>
   <label>Song title<input className="spotify-input" value={title} onChange={e=>setTitle(e.target.value)} placeholder="Song title"/></label>
   <label>Artist (optional)<input className="spotify-input" value={artist} onChange={e=>setArtist(e.target.value)} placeholder="Artist"/></label>
   <label>Spotify track URL<input className="spotify-input" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://open.spotify.com/track/…"/></label>
   <button className="primary" onClick={add} disabled={!title.trim()||!spotifyResource(url,'track')}>Add track</button>
   {songs.map((s,i)=><p key={s.url} className="history">{s.title}{s.artist?' · '+s.artist:''} <button className="link" onClick={()=>remove(i)}>Remove</button></p>)}
  </section>}
 </div>
}
