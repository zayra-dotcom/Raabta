import {useCallback,useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {MotionConfig,motion} from 'framer-motion'
import {House,MapPin,ScanLine,MessagesSquare,User,Mic,Globe,Settings,Menu,WifiOff,CheckCircle2,AlertTriangle,HelpCircle,Send,Flag,Bookmark,Play} from 'lucide-react'
import {Home} from './screens/Home'
import {EyeScreen} from './screens/Eye'
import {PlaceDetail,PlacesScreen,ReportFlow,type Report} from './screens/Places'
import {Communicate} from './screens/Communicate'
import {Profile,Onboarding,defaults,type SettingsState} from './screens/Profile'
import {Brand,Modal,Ripple} from './components/ui'
import {useStored} from './hooks/useStored'
import {places} from './services/places'
import {sample,questions} from './services/ai'
import {listen,speak} from './services/speech'
import {translate} from './i18n'
import './style.css'

const tabs=[['Home',House,'home'],['Places',MapPin,'places'],['RAABTA Eye',ScanLine,'eye'],['Communicate',MessagesSquare,'communicate'],['Profile',User,'profile']] as const
type InstallEvent=Event & {prompt:()=>Promise<void>}
type Route={page:string;id?:string;q?:string;demo?:boolean;speech?:boolean}
function parseRoute():Route{
 const [key,id]=location.hash.slice(1).split('/')
 if(key==='place'&&places.some(p=>p.id===id))return {page:'place',id}
 return {page:tabs.find(([, ,path])=>path===key)?.[0]??'Home'}
}
function App(){
 const [settings,setSettings]=useStored<SettingsState>('settings',defaults),[saved,setSaved]=useStored<string[]>('saved',[]),[reports,setReports]=useStored<Report[]>('reports',[]),[setup,setSetup]=useStored<boolean>('setup',false)
 const [route,setRoute]=useState<Route>(parseRoute),[onboarding,setOnboarding]=useState(false),[voice,setVoice]=useState(false),[listening,setListening]=useState(false),[command,setCommand]=useState(''),[offline,setOffline]=useState(!navigator.onLine),[notices,showNotice]=useState<{text:string;warning:boolean;id:number}>(),[report,setReport]=useState<{id?:string;photo?:string}>(),[saveScene,setSaveScene]=useState(false),[menu,setMenu]=useState(false),[installHelp,setInstallHelp]=useState(false),[installEvent,setInstallEvent]=useState<InstallEvent>(),[dictation,setDictation]=useState<{set:(s:string)=>void}>(),[typed,setTyped]=useState('')
 const pageTitle=useRef<HTMLElement>(null),noticeTimer=useRef<number>(0),engine=useRef<ReturnType<typeof listen>>(null),touch=useRef<{x:number;y:number;top:boolean}|undefined>(undefined),routeCount=useRef(0)
 const t=useCallback((s:string)=>translate(settings.language,s),[settings.language])
 const locale=settings.voiceLanguage==='auto'?(settings.language==='ur'?'ur-PK':'en-PK'):settings.voiceLanguage
 const patch=(part:Partial<SettingsState>)=>setSettings(old=>({...old,...part}))
 const selected=places.find(p=>p.id===route.id)
 const reportPlace=places.find(p=>p.id===report?.id)
 const toast=useCallback((s:string,warning=false)=>{showNotice({text:t(s),warning,id:Date.now()});if(settings.haptics)navigator.vibrate?.(warning?[45,55,45]:45);clearTimeout(noticeTimer.current);noticeTimer.current=window.setTimeout(()=>showNotice(undefined),4000)},[settings.haptics,t])
 const say=useCallback((s:string,rate=settings.speed,voiceName?:string,speechLocale=locale)=>{if(!speak(s,speechLocale,rate,voiceName))toast('Speech playback is unavailable on this device.',true)},[settings.speed,locale,toast])
 function navigate(next:Route){
  const slug=next.page==='place'?'place/'+next.id:tabs.find(([label])=>label===next.page)?.[2]??'home'
  history.pushState(next,'','#'+slug);setRoute(next);setMenu(false);window.scrollTo(0,0)
 }
 const go=(page:string)=>navigate({page})
 const open=(id:string)=>navigate({page:'place',id})
 const eye=(q='',demo=false)=>navigate({page:'RAABTA Eye',q,demo})
 const back=()=>{if(route.page==='place')go('Places');else go('Home')}
 const demo=()=>eye(questions[0],true)
 function toggleSave(id:string){setSaved(old=>old.includes(id)?old.filter(v=>v!==id):[...old,id]);toast(saved.includes(id)?'Place removed from saved places.':'Place saved.')}
 useEffect(()=>{
  const change=(event:PopStateEvent)=>{setRoute(event.state?.page?event.state:parseRoute());window.scrollTo(0,0)}
  const network=()=>setOffline(!navigator.onLine)
  const install=(e:Event)=>{e.preventDefault();setInstallEvent(e as InstallEvent)}
  const installed=()=>{setInstallEvent(undefined);setInstallHelp(false)}
  window.addEventListener('popstate',change);window.addEventListener('online',network);window.addEventListener('offline',network);window.addEventListener('beforeinstallprompt',install);window.addEventListener('appinstalled',installed)
  return()=>{window.removeEventListener('popstate',change);window.removeEventListener('online',network);window.removeEventListener('offline',network);window.removeEventListener('beforeinstallprompt',install);window.removeEventListener('appinstalled',installed);engine.current?.stop();clearTimeout(noticeTimer.current)}
 },[])
 useEffect(()=>{
  const html=document.documentElement, dark=matchMedia('(prefers-color-scheme: dark)'), motion=matchMedia('(prefers-reduced-motion: reduce)')
  const update=()=>{html.dataset.theme=settings.theme==='auto'?(dark.matches?'dark':'light'):settings.theme;html.dataset.reduced=String(settings.reduced||motion.matches)}
  update();html.lang=settings.language;html.dir=settings.language==='ur'?'rtl':'ltr';html.dataset.contrast=String(settings.contrast);html.style.fontSize=([18,22,27,36][settings.size]??18)+'px'
  dark.addEventListener('change',update);motion.addEventListener('change',update)
  return()=>{dark.removeEventListener('change',update);motion.removeEventListener('change',update)}
 },[settings])
 useEffect(()=>{
  if(routeCount.current++===0)return
  pageTitle.current?.querySelector('h1')?.setAttribute('tabindex','-1')
  pageTitle.current?.querySelector('h1')?.focus({preventScroll:true})
 },[route])
 useEffect(()=>{if(settings.guidance&&route.page!=='RAABTA Eye')say(t(route.page==='place'?selected?.name??'Places':route.page))},[route,settings.guidance])
 function stopVoice(){engine.current?.stop();setListening(false)}
 function runCommand(raw:string){
  const q=raw.trim().toLowerCase().replace(/[.!?؟۔]+$/,'')
  if(!q)return
  stopVoice();setVoice(false)
  const tab=tabs.find(([label])=>q===label.toLowerCase()||q===('open '+label.toLowerCase())||q===t(label).toLowerCase()||q===t('Open Places').toLowerCase()&&label==='Places')
  if(tab){go(tab[0]);return}
  if(/demo|ڈیمو/.test(q)){demo();return}
  if(/wheelchair|can i enter|وہیل/.test(q)){eye(questions[0]);return}
  if(/read.*sign|نشان/.test(q)){eye(questions[3]);return}
  if(/obstacle|رکاوٹ/.test(q)){eye(questions[2]);return}
  if(/settings|ترتیبات/.test(q)){go('Profile');return}
  if(/text to speech|تحریر سے آواز/.test(q)){navigate({page:'Communicate',speech:true});return}
  if(/caption|speech to text|کیپشن/.test(q)){go('Communicate');return}
  if(/report|رپورٹ/.test(q)){setReport({id:route.id});return}
  if(/save|محفوظ/.test(q)){if(route.id)toggleSave(route.id);else setSaveScene(true);return}
  if(/back|close|واپس/.test(q)){back();return}
  const normalize=(text:string)=>text.trim().toLowerCase().replace(/\s+/g,' ')
  const target=Array.from(pageTitle.current?.querySelectorAll<HTMLElement>('button:not(:disabled)')??[]).find(button=>normalize(button.getAttribute('aria-label')??button.textContent??'')===q)
  if(target){target.click();return}
  eye(raw)
 }
 function recognize(callback:(s:string)=>void, fallback:()=>void){
  stopVoice();setListening(true)
  engine.current=listen(locale,callback,()=>{setListening(false);fallback()},()=>setListening(false))
 }
 function dictate(set:(s:string)=>void){recognize(set,()=>{setTyped('');setDictation({set})})}
 function startVoice(){setCommand('');setVoice(true)}
 async function install(){if(installEvent){await installEvent.prompt();setInstallEvent(undefined)}else setInstallHelp(true)}
 function reset(){
  Object.keys(localStorage).filter(k=>k.startsWith('raabta.')).forEach(k=>localStorage.removeItem(k))
  setSettings(defaults);setSaved([]);setReports([]);setSetup(false);go('Home');toast('Local data deleted.')
 }
 function swipeEnd(e:React.TouchEvent){
  const start=touch.current;touch.current=undefined;if(!start)return
  const point=e.changedTouches[0],dx=point.clientX-start.x,dy=point.clientY-start.y
  if(start.top&&dy>105&&Math.abs(dx)<45&&['Home','Places'].includes(route.page))toast(offline?'You’re offline. Core features still work.':'You’re up to date.')
  else if(route.page==='place'&&Math.abs(dy)<55&&((settings.language==='ur'&&start.x>innerWidth-35&&dx<-85)||(settings.language==='en'&&start.x<35&&dx>85)))back()
 }
 const current=route.page==='place'?'Places':route.page
 const nav=(className:string)=><nav aria-label={t('Main navigation')} className={className}>{tabs.map(([label,Icon])=><button key={label} className={(current===label?'active ':'')+(label==='RAABTA Eye'?'eye-tab':'')} aria-current={current===label?'page':undefined} onClick={()=>go(label)}><span><Icon/></span><span>{t(label)}</span></button>)}</nav>
 return <MotionConfig reducedMotion={settings.reduced?'always':'user'}><a className="skip-link" href="#main-content">{t('Skip to content')}</a>
 <aside className="sidebar"><button className="brand-button" onClick={()=>go('Home')} aria-label={t('Home')}><Brand/></button><p className="sidebar-tag">{t('Your accessibility companion')}</p>{nav('desktop-nav')}<div className="side-bottom"><button className="side-help" onClick={()=>setOnboarding(true)}><HelpCircle/>{t('Getting started')}</button><button className="side-help" onClick={()=>go('Profile')}><Settings/>{t('Settings')}</button></div></aside>
 <div className="app-shell"><header className="topbar"><div className="top-inner"><div className="desktop-context"><span className="context-icon"><MapPin size={18}/></span><span><small>{t('Your area')}</small><strong>{t('Islamabad, Pakistan')}</strong></span></div><button className="brand-button mobile-brand" onClick={()=>go('Home')} aria-label={t('Home')}><Brand/></button><div className="top-actions"><button className="language" onClick={()=>patch({language:settings.language==='en'?'ur':'en'})} aria-label={settings.language==='en'?'اردو میں بدلیں':'Switch to English'}><Globe size={21}/><span lang={settings.language==='en'?'ur':'en'}>{settings.language==='en'?'اردو':'English'}</span></button><button className="avatar" aria-label={t('Profile')} onClick={()=>go('Profile')}>{settings.displayName?.trim().slice(0,1).toUpperCase()||<User size={23}/>}</button><button className="icon-btn mobile-menu" aria-label={t('Menu')} onClick={()=>setMenu(true)}><Menu/></button></div></div></header>
 {offline&&<div className="offline" role="status"><WifiOff/>{t('You’re offline. Core features still work.')}</div>}
 <main id="main-content" ref={pageTitle} tabIndex={-1} onTouchStart={e=>{if(e.target instanceof Element&&e.target.closest('input,textarea,select,.carousel,.sheet-handle'))return;const p=e.touches[0];touch.current={x:p.clientX,y:p.clientY,top:window.scrollY===0}}} onTouchEnd={swipeEnd}>
 <motion.div key={route.page+'-'+(route.id??'')+'-'+(route.q??'')+'-'+String(route.demo??false)+'-'+String(route.speech??false)} initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.22}}>
 {route.page==='Home'&&<Home t={t} eye={eye} voice={startVoice} go={go} place={open} demo={demo} needs={settings.needs} extra={reports} displayName={settings.displayName}/>}
 {route.page==='RAABTA Eye'&&<EyeScreen t={t} question={route.q??''} demo={!!route.demo} close={back} say={say} guide={settings.guidance} dictate={dictate} toast={toast} save={()=>setSaveScene(true)} report={()=>setReport({photo:sample})}/>}
 {route.page==='Places'&&<PlacesScreen t={t} open={open}/>}
 {route.page==='place'&&selected&&<PlaceDetail t={t} place={selected} back={back} saved={saved.includes(selected.id)} save={()=>toggleSave(selected.id)} report={()=>setReport({id:selected.id})} additions={reports.filter(r=>r.place===selected.name)}/>}
 {route.page==='Communicate'&&<Communicate key={locale} t={t} language={locale} say={say} toast={toast} speed={settings.speed} initialTab={route.speech}/>}
 {route.page==='Profile'&&<Profile t={t} settings={settings} patch={patch} saved={saved} open={open} reportCount={reports.length} reset={reset} replay={()=>setOnboarding(true)} install={()=>void install()} toast={toast}/>}
 </motion.div></main></div>
 {nav('bottom-nav')}
 <button className="floating-voice" onClick={startVoice}><Mic size={24}/>{t('Voice')}</button>
 <div className="sr-only" aria-live="polite" aria-atomic="true">{notices?.text}</div>{notices&&<div key={notices.id} className="toast" aria-hidden="true">{notices.warning?<AlertTriangle/>:<CheckCircle2/>}{notices.text}</div>}
 {menu&&<Modal title={t('Menu')} close={()=>setMenu(false)}><button className="btn secondary full" onClick={()=>{setMenu(false);setOnboarding(true)}}><HelpCircle/>{t('Getting started')}</button><button className="btn secondary full" onClick={()=>{setMenu(false);go('Profile')}}><Settings/>{t('Settings')}</button><button className="btn secondary full" onClick={()=>{setMenu(false);demo()}}><Play/>{t('Try the demo')}</button></Modal>}
 {onboarding&&<Onboarding t={t} settings={settings} patch={patch} close={()=>{setOnboarding(false);setSetup(true)}} say={say} reduced={settings.reduced}/>}
 {voice&&<Modal title={t('Talk to RAABTA')} close={()=>{stopVoice();setVoice(false)}}><div className="voice-center"><button className="voice-launch" aria-label={t(listening?'Stop listening':'Start listening')} onClick={()=>listening?stopVoice():recognize(runCommand,()=>toast('Microphone unavailable. Type a command below.',true))}><Ripple active={listening}><Mic size={34}/></Ripple></button><p aria-live="polite">{t(listening?'Listening…':'Say a question or open a tool by name.')}</p></div><div className="filter-chips">{['Open Places','Start captions','Try the demo'].map(item=><button className="chip" key={item} onClick={()=>runCommand(item)}>{t(item)}</button>)}</div><form className="row" onSubmit={e=>{e.preventDefault();runCommand(command)}}><input aria-label={t('Type a command')} placeholder={t('Type a command')} value={command} onChange={e=>setCommand(e.target.value)}/><button className="icon-btn mint" aria-label={t('Send')} disabled={!command.trim()}><Send/></button></form></Modal>}
 {dictation&&<Modal title={t('Enter text')} close={()=>setDictation(undefined)}><p>{t('Microphone unavailable. You can type here.')}</p><form className="row" onSubmit={e=>{e.preventDefault();dictation.set(typed);setDictation(undefined)}}><input aria-label={t('Enter text')} value={typed} onChange={e=>setTyped(e.target.value)}/><button className="icon-btn mint" aria-label={t('Send')} disabled={!typed.trim()}><Send/></button></form></Modal>}
 {report&&<ReportFlow t={t} place={reportPlace} initialPhoto={report.photo} submit={r=>{setReports(old=>[r,...old]);toast('Report saved on this device.')}} close={()=>setReport(undefined)} dictate={dictate} blur={settings.blur} toast={toast} reduced={settings.reduced}/>}
 {saveScene&&<Modal title={t('Save to place')} close={()=>setSaveScene(false)}><p>{t('Choose a venue to add to your saved places.')}</p><label className="field">{t('Place')}<select defaultValue="" onChange={e=>{const id=e.target.value;if(!id)return;setSaved(old=>old.includes(id)?old:[...old,id]);setSaveScene(false);toast('Place saved.')}}><option value="">{t('Choose a place')}</option>{places.map(p=><option value={p.id} key={p.id}>{p.name}</option>)}</select></label></Modal>}
 {installHelp&&<Modal title={t('Install RAABTA')} close={()=>setInstallHelp(false)}><p>{t('Open your browser menu and choose Install app or Add to Home Screen. On iPhone, use Share in Safari.')}</p></Modal>}
 {route.page==='place'&&<button className="floating-report" onClick={()=>setReport({id:route.id})}><Flag/>{t('Report update')}</button>}
 {route.page==='Home'&&!setup&&<button className="onboarding-link plain" onClick={()=>setOnboarding(true)}><HelpCircle/>{t('Getting started')}</button>}
 </MotionConfig>
}
createRoot(document.getElementById('root')!).render(<App/>)
if(import.meta.env.PROD&&'serviceWorker' in navigator)window.addEventListener('load',()=>{void navigator.serviceWorker.register('/sw.js').catch(()=>{})})
