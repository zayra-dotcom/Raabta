import {useEffect,useRef,useState} from 'react'
import {motion} from 'framer-motion'
import {Camera,ScanLine,Mic,Upload,Volume2,Mail,CheckCircle2,Bookmark,Flag,HelpCircle,Search,AlertTriangle,Accessibility,X,SwitchCamera,Zap,ImageIcon,Users,ChevronDown,ChevronUp} from 'lucide-react'
import {analyzeScene,questions,sample,type Analysis} from '../services/ai'
import {Modal,Ripple} from '../components/ui'
type Props={t:(s:string)=>string;question:string;demo:boolean;close:()=>void;say:(s:string)=>void;guide:boolean;dictate:(f:(s:string)=>void)=>void;toast:(s:string,warning?:boolean)=>void;save:()=>void;report:()=>void}
const verdicts={
 likely_accessible:{text:'Likely accessible, not confirmed',className:'good',icon:Accessibility},
 possibly_accessible:{text:'Possibly accessible',className:'warn',icon:HelpCircle},
 likely_not_accessible:{text:'Likely not accessible',className:'bad',icon:AlertTriangle},
 cant_tell:{text:'Can’t tell',className:'neutral',icon:HelpCircle}
}
export function EyeScreen({t,question,demo,close,say,guide,dictate,toast,save,report}:Props){
  const [q,setQ]=useState(question),[image,setImage]=useState(sample),[stage,setStage]=useState<'camera'|'captured'|'thinking'|'result'>('camera'),[result,setResult]=useState<Analysis>(),[message,setMessage]=useState(0),[facing,setFacing]=useState<'environment'|'user'>('environment'),[stream,setStream]=useState<MediaStream>(),[flash,setFlash]=useState(false),[marker,setMarker]=useState<number>(),[expanded,setExpanded]=useState(true),[action,setAction]=useState<'venue'|'verify'>(),[checks,setChecks]=useState<string[]>([])
  const video=useRef<HTMLVideoElement>(null), input=useRef<HTMLInputElement>(null), output=useRef<HTMLHeadingElement>(null), request=useRef(0), mediaRequest=useRef(0), liveStream=useRef<MediaStream|null>(null)
  const coaching=stream?'Keep the full entrance in the frame.':'Step back a little to fit the entire entrance.'
  useEffect(()=>()=>{request.current++;mediaRequest.current++;liveStream.current?.getTracks().forEach(track=>track.stop())},[])
  useEffect(()=>{if(video.current&&stream)video.current.srcObject=stream},[stream,stage])
  useEffect(()=>{if(guide&&stage==='camera')say(t(coaching))},[stage,coaching,guide])
  useEffect(()=>{if(stage!=='thinking')return;setMessage(0);const timer=setInterval(()=>setMessage(i=>(i+1)%3),650);return()=>clearInterval(timer)},[stage])
  useEffect(()=>{if(stage==='result')output.current?.focus()},[stage])
  const messages=['Looking for steps…','Checking the door…','Finding ramps…']
  async function startCamera(side=facing){
    const id=++mediaRequest.current
    liveStream.current?.getTracks().forEach(track=>track.stop());liveStream.current=null;setStream(undefined);setFlash(false)
    try{if(!navigator.mediaDevices)throw Error();const next=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:side}},audio:false})
      if(id!==mediaRequest.current){next.getTracks().forEach(track=>track.stop());return}liveStream.current=next;setStream(next);setStage('camera')
    }catch{if(id===mediaRequest.current)toast('Camera unavailable. You can upload a photo or use the example.',true)}
  }
  async function torch(){
    if(!stream){setFlash(!flash);return}
    const track=stream.getVideoTracks()[0]
    const caps=track.getCapabilities() as MediaTrackCapabilities & {torch?:boolean}
    if(!caps.torch){toast('This camera does not support a torch.',true);return}
    try{await track.applyConstraints({advanced:[{torch:!flash} as MediaTrackConstraintSet]});setFlash(!flash)}catch{toast('The camera torch is unavailable.',true)}
  }
  function capture(){
    if(stream&&video.current?.videoWidth){const canvas=document.createElement('canvas');canvas.width=video.current.videoWidth;canvas.height=video.current.videoHeight;canvas.getContext('2d')?.drawImage(video.current,0,0);setImage(canvas.toDataURL('image/jpeg',.82));liveStream.current?.getTracks().forEach(track=>track.stop());liveStream.current=null;setStream(undefined)}
    setStage('captured');toast('Photo captured')
  }
  async function analyze(current=q){
    if(!current.trim()){toast('Choose or enter a question first.',true);return}
    if(stream&&stage==='camera'){toast('Capture the camera view first.',true);return}
    const id=++request.current
    setQ(current);setExpanded(true);setMarker(undefined);setChecks([]);setStage('thinking')
    const next=await analyzeScene(image,current)
    if(id!==request.current)return
    setResult(next);setStage('result')
    if(guide)say(t(verdicts[next.verdict].text)+'. '+(next.features[0]?.name??next.uncertain[0]))
  }
  function reset(){request.current++;setStage('camera');setResult(undefined);setQ(question);setImage(sample)}
  const verdict=result?verdicts[result.verdict]:null
  const confidence=!result||result.confidence<.4?'Low confidence':result.confidence<.8?'Medium confidence':'High confidence'
  const resultSpeech=result&&verdict?[verdict.text,confidence,'What I can see',...result.features.map(f=>f.name+'. '+f.evidence),'What I’m unsure about',...result.uncertain,'Needs physical verification',...result.needs_verification,...result.community_notes].map(t).join('. '):''
  return <div className="eye-screen">
    <div className="screen-heading"><p className="eyebrow"><ScanLine size={18}/>{t('RAABTA Eye')}</p><h1>{t(demo?'Can I enter this building?':'Understand what’s ahead')}</h1><p>{t(demo?'Capture the example entrance, then ask RAABTA about wheelchair access.':'Capture a scene and ask a question about what you can see.')}</p></div>
    <div className={'eye-layout '+(stage==='result'?'eye-result':'')}>
      <section className="camera-panel" aria-label={t('Camera view')}>
        {stream&&stage==='camera'?<video ref={video} playsInline muted autoPlay/>:<img className={flash?'bright':''} src={image} alt={image===sample?'A stone building entrance with glass double doors and a ramp on the left.':'Your captured entrance photo'}/>}
        <div className="camera-shade"/>
        <div className="camera-top"><span><span className="status-dot"/>{t(stream?'Live camera':image===sample?'Example scene':'Captured photo')}</span><div className="row"><button aria-label={t('Flash')} aria-pressed={flash} onClick={()=>void torch()}><Zap/></button><button aria-label={t('Switch camera')} onClick={()=>{const side=facing==='environment'?'user':'environment';setFacing(side);if(stream)void startCamera(side);else toast(side==='user'?'Front camera selected':'Rear camera selected')}}><SwitchCamera/></button><button aria-label={t('Close')} onClick={close}><X/></button></div></div>
        {stage==='camera'&&<><div aria-hidden="true" className="framing"><i/><i/><i/><i/></div><div className="coaching" aria-live="polite"><ScanLine size={19}/>{t(coaching)}</div></>}
        {stage==='thinking'&&<div className="thinking" role="status"><Ripple><ScanLine size={34}/></Ripple><strong>{t(messages[message])}</strong></div>}
        {stage==='result'&&result?.features.length===3&&image===sample&&<div className="markers" aria-label="Photo annotations">{result.features.map((f,i)=><button key={f.name} aria-label={t(f.name)} aria-pressed={i===marker} onClick={()=>setMarker(marker===i?undefined:i)}><span>{i+1}</span>{marker===i&&<small>{t(f.name)}</small>}</button>)}</div>}
        {stage==='camera'&&<div className="camera-controls"><button aria-label={t('Upload photo')} onClick={()=>input.current?.click()}><Upload/></button><button className="shutter" aria-label={t('Capture')} onClick={capture}><Camera size={30}/></button><button aria-label={t('Use camera')} onClick={()=>void startCamera()}><Camera/></button></div>}
        <input ref={input} className="sr-only" tabIndex={-1} type="file" accept="image/*" onChange={e=>{const file=e.target.files?.[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{liveStream.current?.getTracks().forEach(track=>track.stop());liveStream.current=null;setStream(undefined);setImage(String(reader.result));setStage('captured')};reader.onerror=()=>toast('Could not read that photo.',true);reader.readAsDataURL(file)}}/>
      </section>
      {stage!=='result'&&<section className="question-panel surface"><span className="tile-icon mint"><ScanLine/></span><h2>{t('Ask about this scene')}</h2><p>{t('Choose a question or say it in your own words.')}</p><div className="question-chips">{questions.map(item=><button className="chip" aria-pressed={q===item} key={item} onClick={()=>setQ(item)}>{t(item)}</button>)}</div><label className="sr-only" htmlFor="eye-question">{t('Your question')}</label><div className="row"><input id="eye-question" value={questions.includes(q)?t(q):q} onChange={e=>setQ(e.target.value)} placeholder={t('Your question')}/><button className="icon-btn mint" aria-label={t('Voice')} onClick={()=>dictate(setQ)}><Mic/></button></div><button className="btn primary full" disabled={stage==='thinking'} onClick={()=>void analyze()}><ScanLine/>{t(stage==='thinking'?'Analysing…':'Analyse scene')}</button>{stage==='captured'&&<button className="plain" onClick={reset}><ImageIcon/>{t('Retake photo')}</button>}</section>}
      {stage==='result'&&result&&verdict&&<motion.section className="result-sheet surface" aria-label={t('Scene analysis')} initial={{opacity:0}} animate={{opacity:1}} ><button className="sheet-handle" aria-expanded={expanded} aria-label={t(expanded?'Collapse analysis':'Expand analysis')} onClick={e=>{if(e.currentTarget.dataset.didDrag){delete e.currentTarget.dataset.didDrag;return}setExpanded(!expanded)}} onPointerDown={e=>{const y=e.clientY;const el=e.currentTarget;el.setPointerCapture(e.pointerId);el.onpointerup=up=>{if(Math.abs(up.clientY-y)>30){setExpanded(up.clientY<y);el.dataset.didDrag="true";up.preventDefault()}el.onpointerup=null}}}><span/>{expanded?<ChevronDown size={18}/>:<ChevronUp size={18}/>}</button>
        <div className={'verdict '+verdict.className} aria-live="polite"><verdict.icon size={30}/><div><p>{t('Scene analysis')}</p><h2 ref={output} tabIndex={-1}>{t(verdict.text)}</h2></div></div>
        <div className="confidence"><strong>{t(confidence)}</strong><div aria-hidden="true">{Array.from({length:5},(_,i)=><span key={i} className={i<Math.round(result.confidence*5)?'filled':''}/>)}</div></div>
        {expanded&&<><div className="evidence mint"><h3><CheckCircle2/>{t('What I can see')}</h3>{result.features.length?<ul>{result.features.map(f=><li key={f.name}><strong>{t(f.name)}</strong><p>{t(f.evidence)}</p></li>)}</ul>:<p>{t('No features identified.')}</p>}</div>
        <div className="evidence sand"><h3><HelpCircle/>{t('What I’m unsure about')}</h3><ul>{result.uncertain.map(s=><li key={s}>{t(s)}</li>)}</ul></div>
        <div className="evidence lavender"><h3><Search/>{t('Needs physical verification')}</h3><ul>{result.needs_verification.map(s=><li key={s}>{t(s)}</li>)}</ul></div>
        {result.community_notes.map(note=><p key={note} className="community-note"><Users/>{t(note)}</p>)}
        <p className="muted">{t('RAABTA assists your judgement. It doesn’t replace your own checks.')}</p>
        <div className="result-actions">{[[Volume2,'Read aloud',()=>say(resultSpeech)],[Mail,'Ask the venue',()=>setAction('venue')],[CheckCircle2,'Mark as verified',()=>setAction('verify')],[Bookmark,'Save to place',save],[Flag,'Report an error',report]].map(([Icon,label,run])=>{const Item=Icon as typeof Camera;return <button className="btn secondary" key={String(label)} onClick={run as ()=>void}><Item/>{t(String(label))}</button>})}</div></>}
        <button className="plain" onClick={reset}>{t('Scan another scene')}</button>
      </motion.section>}
    </div>
    {action&&result&&<Modal title={t(action==='verify'?'Mark as verified':'Ask the venue')} close={()=>setAction(undefined)}>{action==='verify'?<><p>{t('Select only the features you checked in person.')}</p>{result.needs_verification.map(item=><label className="setting-row" key={item}>{t(item)}<input type="checkbox" checked={checks.includes(item)} onChange={()=>setChecks(old=>old.includes(item)?old.filter(v=>v!==item):[...old,item])}/></label>)}<button className="btn primary full" disabled={!checks.length} onClick={()=>{try{localStorage.setItem('raabta.lastVerification',JSON.stringify({checks,question:q,date:new Date().toISOString()}));toast('Your in-person checks were saved on this device.')}catch{toast('Could not save your checks.',true)}setAction(undefined)}}>{t('Save verification')}</button></>:<><p>{t('Share this question with the venue using your preferred channel.')}</p><textarea readOnly rows={4} value={t(q)+'\n'+result.needs_verification.map(t).join(', ')}/><button className="btn primary full" onClick={async()=>{try{await navigator.clipboard.writeText(t(q)+' '+result.needs_verification.map(t).join(', '));toast('Question copied.')}catch{toast('Select the question to copy it manually.',true)}}}>{t('Copy question')}</button></>}</Modal>}
  </div>
}
