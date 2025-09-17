import React, {useState, useEffect, useRef} from "react";

function Avatar({user,size=40}){ const style={width:size,height:size,borderRadius:8, background:'#ddd', display:'inline-flex', alignItems:'center', justifyContent:'center', fontWeight:700}; return <div style={style}>{user?.username?.[0] ?? 'U'}</div>; }

// Audio recorder hook (client-side)
function useAudioRecorder(){
  const [recording,setRecording]=useState(false);
  const [audioUrl,setAudioUrl]=useState(null);
  const [audioBuffer,setAudioBuffer]=useState(null);
  const mediaRef=useRef(null);
  const audioContextRef=useRef(null);

  async function start(){
    if(!navigator.mediaDevices) return alert('Recording not supported');
    const stream = await navigator.mediaDevices.getUserMedia({audio:true});
    const mediaRecorder = new MediaRecorder(stream);
    const chunks=[];
    mediaRecorder.ondataavailable = e=>chunks.push(e.data);
    mediaRecorder.onstop = async ()=>{
      const blob = new Blob(chunks, {type:'audio/webm'});
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
      const arrayBuffer = await blob.arrayBuffer();
      const ac = audioContextRef.current || new (window.AudioContext||window.webkitAudioContext)();
      audioContextRef.current = ac;
      const buffer = await ac.decodeAudioData(arrayBuffer.slice(0));
      setAudioBuffer(buffer);
      stream.getTracks().forEach(t=>t.stop());
    };
    mediaRecorder.start();
    mediaRef.current = mediaRecorder;
    setRecording(true);
  }
  function stop(){ if(mediaRef.current){ mediaRef.current.stop(); setRecording(false); }}
  function clear(){ setAudioUrl(null); setAudioBuffer(null); }
  return {recording,audioUrl,audioBuffer,start,stop,clear};
}

// Comments UI
function Comment({c}){
  return (<div style={{padding:8, borderBottom:'1px solid #f0f0f0'}}>
    <div style={{display:'flex', gap:8, alignItems:'center'}}>
      <Avatar user={{username:c.author}} size={32} />
      <div style={{flex:1}}>
        <div style={{fontSize:13, fontWeight:600}}>{c.author}</div>
        <div style={{fontSize:13}}>{c.text}</div>
      </div>
      {c.audioUrl && <audio controls src={c.audioUrl} />}
    </div>
  </div>);
}

function CommentsPane({post, onAddComment}){
  const [text,setText]=useState('');
  const recorder = useAudioRecorder();

  async function submit(){
    if(!text && !recorder.audioUrl) return;
    const body = { author: 'web-user', text, audioUrl: recorder.audioUrl||null };
    await fetch('/api/posts/'+post.id+'/comments', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body)});
    setText(''); recorder.clear(); if(onAddComment) onAddComment();
  }

  return (<div style={{width:'100%', maxWidth:720}}>
    <div style={{marginBottom:8}}>
      <div style={{display:'flex', gap:8}}>
        <textarea value={text} onChange={e=>setText(e.target.value)} placeholder='Laisser un commentaire...' style={{flex:1, minHeight:60, padding:8, borderRadius:8}} />
        <div style={{display:'flex', flexDirection:'column', gap:8}}>
          {!recorder.recording ? <button onClick={recorder.start}>🎙️</button> : <button onClick={recorder.stop}>⏹️</button>}
          <button onClick={submit}>Envoyer</button>
        </div>
      </div>
    </div>
    <div style={{border:'1px solid #f0f0f0', borderRadius:8, overflow:'hidden'}}>
      {post.comments.map(c=> <Comment key={c.id} c={c} />)}
    </div>
  </div>);
}

function VideoPlayer({post, onOpenComments}){
  return (<div style={{background:'#000', borderRadius:12, overflow:'hidden', position:'relative'}}>
    <video src={post.videoUrl} controls style={{width:'100%', height:'auto', display:'block'}} />
    <div style={{position:'absolute', right:12, bottom:12, display:'flex', gap:8}}>
      <button onClick={onOpenComments} style={{padding:8, borderRadius:8, background:'rgba(255,255,255,0.9)'}}>Commentaires</button>
    </div>
  </div>);
}

function VideoUpload({onUploaded}){
  const [file,setFile]=useState(null);
  const [title,setTitle]=useState('');
  const [community,setCommunity]=useState('General');

  async function upload(){
    if(!file) return alert('choisissez une vidéo');
    const fd = new FormData(); fd.append('file', file); fd.append('title', title); fd.append('community', community);
    const res = await fetch('/api/posts', {method:'POST', body: fd});
    if(res.ok){ if(onUploaded) onUploaded(); }
  }
  return (<div style={{border:'1px solid #eee', padding:12, borderRadius:8}}>
    <input type='file' accept='video/*' onChange={e=>setFile(e.target.files?.[0]||null)} />
    <input value={title} onChange={e=>setTitle(e.target.value)} placeholder='Titre' style={{display:'block', marginTop:8}} />
    <input value={community} onChange={e=>setCommunity(e.target.value)} placeholder='Communauté' style={{display:'block', marginTop:8}} />
    <div style={{marginTop:8}}><button onClick={upload}>Téléverser</button></div>
  </div>);
}

export default function App(){
  const [view,setView]=useState('landing');
  const [posts,setPosts]=useState([]);
  const [selectedPost,setSelectedPost]=useState(null);

  async function reload(){
    const res = await fetch('/api/posts'); const data = await res.json(); setPosts(data);
  }
  useEffect(()=>{ reload(); },[]);

  return (<div style={{fontFamily:'Inter, system-ui, sans-serif', padding:20, maxWidth:1100, margin:'0 auto'}}>
    <header style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20}}>
      <div style={{display:'flex', gap:12, alignItems:'center'}}>
        <div style={{fontWeight:800, fontSize:22}}>Nexus</div>
        <nav style={{display:'flex', gap:8}}>
          <button onClick={()=>setView('landing')}>Accueil</button>
          <button onClick={()=>setView('feed')}>Fil</button>
          <button onClick={()=>setView('upload')}>Téléverser</button>
        </nav>
      </div>
      <div><button onClick={()=>alert('Auth stub - implement backend auth')}>Se connecter</button></div>
    </header>

    {view==='landing' && (<section>
      <h1>Un réseau pour les communautés et la confiance</h1>
      <p>Profils, vidéos, commentaires vocaux animés, et découverte par communautés.</p>
      <div style={{marginTop:10}}><button onClick={()=>setView('feed')}>Commencer</button></div>
    </section>)}

    {view==='upload' && (<section><h2>Téléverser une vidéo</h2><VideoUpload onUploaded={()=>{ reload(); setView('feed'); }} /></section>)}

    {view==='feed' && (<section style={{display:'grid', gridTemplateColumns:'1fr 360px', gap:20}}>
      <div>{posts.map(p=> (<div key={p.id} style={{marginBottom:18}}>
        <div style={{display:'flex', gap:12}}>
          <div style={{flex:1}}>
            <div style={{display:'flex', justifyContent:'space-between', gap:12}}>
              <div style={{fontWeight:700}}>{p.title || 'Vidéo'}</div>
              <div style={{color:'#666', fontSize:12}}>{new Date(p.createdAt).toLocaleString()}</div>
            </div>
            <div style={{marginTop:8}}><VideoPlayer post={p} onOpenComments={()=>{ setSelectedPost(p); window.scrollTo({top:0, behavior:'smooth'}); }} /></div>
          </div>
        </div>
      </div>))}</div>

      <aside><div style={{position:'sticky', top:20}}>
        <h3>Mon profil</h3>
        <div style={{border:'1px solid #eee', padding:12, borderRadius:8}}>Éditeur de profil à implémenter</div>
        <div style={{marginTop:12}}><h4>Communautés tendances</h4><div>#Musique #Design #Local</div></div>
      </div></aside>
    </section>)}

    {selectedPost && (<div style={{position:'fixed', right:20, bottom:20, width:420, maxHeight:'70vh', background:'#fff', borderRadius:12, boxShadow:'0 6px 24px rgba(0,0,0,0.12)', overflow:'auto', padding:12}}>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}><div style={{fontWeight:700}}>Commentaires</div><div><button onClick={()=>setSelectedPost(null)}>Fermer</button></div></div>
      <div style={{marginTop:10}}><CommentsPane post={selectedPost} onAddComment={reload} /></div>
    </div>)}

    <footer style={{marginTop:40, fontSize:12, color:'#666'}}>Prototype front-end</footer>
  </div>);
}
