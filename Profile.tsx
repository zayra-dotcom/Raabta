import {useState} from 'react'
import {User,Settings,Eye,AudioLines,Footprints,Shield,HeartHandshake,Award,Bookmark,MapPin,Trash2,Download,ChevronRight,Accessibility} from 'lucide-react'
import {Brand,Empty,Modal} from '../components/ui'
import {places} from '../services/places'
import type {Language} from '../i18n'
export interface SettingsState{displayName?:string;language:Language;needs:string[];guidance:boolean;theme:'auto'|'light'|'dark';size:number;contrast:boolean;reduced:boolean;haptics:boolean;speed:number;voiceLanguage:string;blur:boolean;contact:string}
export const defaults:SettingsState={language:'en',needs:[],guidance:false,theme:'auto',size:0,contrast:false,reduced:false,haptics:true,speed:1,voiceLanguage:'auto',blur:true,contact:''}
type Shared={t:(s:string)=>string;settings:SettingsState;patch:(s:Partial<SettingsState>)=>void}
const needs=[['Seeing',Eye],['Hearing',AudioLines],['Mobility',Footprints]] as const
function Needs({settings,patch,t}:Shared){return <div className="needs-grid">{needs.map(([k,Icon])=><button className="btn secondary" aria-pressed={settings.needs.includes(k)} key={k} onClick={()=>patch({needs:settings.needs.includes(k)?settings.needs.filter(n=>n!==k):[...settings.needs,k]})}><Icon/>{t(k)}</button>)}</div>}
export function Onboarding({t,settings,patch,close,say,reduced}:{close:()=>void;say:(s:string)=>void;reduced:boolean}&Shared){
 const [step,setStep]=useState(0)
 const cards=[['See the world your way','Use your camera to understand signs, entrances and what’s ahead.',Eye],['Speak and be heard','Follow conversations with captions or speak using typed messages.',AudioLines],['Move with confidence','Explore accessibility details and learn from community reports.',Footprints]] as const
 const card=cards[step], Icon=card?.[2], title=card?card[0]:'Make RAABTA yours'
 function go(next:number){const index=Math.max(0,Math.min(3,next));setStep(index);if(settings.guidance)say(t(cards[index]?.[0]??'Make RAABTA yours')+'. '+(cards[index]?t(cards[index][1]):''))}
 return <Modal title={t(title)} close={close}><div className="between"><Brand/><button className="plain" onClick={close}>{t('Skip')}</button></div>
 <div onTouchStart={e=>{if(!reduced)e.currentTarget.dataset.start=String(e.touches[0].clientX)}} onTouchEnd={e=>{const start=e.currentTarget.dataset.start;if(!start)return;const d=e.changedTouches[0].clientX-Number(start);delete e.currentTarget.dataset.start;if(Math.abs(d)>50)go(step+(d<0?1:-1)*(settings.language==='ur'?-1:1))}}>
 {card&&Icon?<div className={'onboard-art '+['mint','lavender','sand'][step]}><Icon size={74}/><p>{t(card[1])}</p></div>:<><label className="field">{t('Language')}<select value={settings.language} onChange={e=>patch({language:e.target.value as Language})}><option value="en">English</option><option value="ur">اردو</option></select></label><h3>{t('How can RAABTA help?')}</h3><Needs t={t} settings={settings} patch={patch}/></>}
 </div>
 <label className="setting-row">{t('Voice guidance')}<input type="checkbox" checked={settings.guidance} onChange={e=>{patch({guidance:e.target.checked});if(e.target.checked)say(t(title)+(card?'. '+t(card[1]):''))}}/></label>
 <div className="between wrap"><button className="plain" disabled={!step} onClick={()=>go(step-1)}>{t('Back')}</button><span aria-live="polite">{step+1} / 4</span><button className="btn primary" onClick={()=>step===3?close():go(step+1)}>{t(step===3?'Get started':'Next')} <ChevronRight/></button></div></Modal>
}
type Props=Shared&{saved:string[];open:(id:string)=>void;reportCount:number;reset:()=>void;replay:()=>void;install:()=>void;toast:(s:string,w?:boolean)=>void}
export function Profile({t,settings:s,patch,saved,open,reportCount,reset,replay,install,toast}:Props){
 const [confirm,setConfirm]=useState(false),[location,setLocation]=useState(''),[locating,setLocating]=useState(false)
 function share(){
  if(!navigator.geolocation){toast('This device does not support location sharing.',true);return}
  setLocating(true)
  navigator.geolocation.getCurrentPosition(({coords})=>{setLocation('https://www.openstreetmap.org/?mlat='+coords.latitude+'&mlon='+coords.longitude+'#map=17/'+coords.latitude+'/'+coords.longitude);setLocating(false)},()=>{setLocating(false);toast('Location unavailable. Check your location permission.',true)},{timeout:12000})
 }
 const toggles=[['High contrast','contrast'],['Reduce motion','reduced'],['Voice guidance','guidance'],['Haptics','haptics'],['Blur faces','blur']] as const
 return <><header className="screen-heading"><p className="eyebrow"><User size={18}/>{t('Your account')}</p><h1>{t('Profile')}</h1><p>{t('Make RAABTA work the way you do.')}</p></header>
 <section className="surface profile-intro"><span className="avatar large" aria-hidden="true">{s.displayName?.trim().slice(0,1).toUpperCase()||<User/>}</span><div><h2 dir="auto">{s.displayName?.trim()||t('Guest')}</h2><p>{reportCount} {t('updates saved on this device')}</p></div>{reportCount>0&&<div className="profile-badges"><span><Award/>{t('Pathfinder')}</span>{reportCount>=5&&<span><Accessibility/>{t('Ramp Hero')}</span>}</div>}<label className="field">{t('Display name')}<input dir="auto" value={s.displayName??''} maxLength={40} onChange={e=>patch({displayName:e.target.value})}/><small>{t('Saved in this browser.')}</small></label></section>
 <div className="profile-grid"><section className="surface detail-section"><h2><Settings/>{t('Accessibility preferences')}</h2><label className="field">{t('Language')}<select value={s.language} onChange={e=>patch({language:e.target.value as Language})}><option value="en">English</option><option value="ur">اردو</option></select></label>
 <h3>{t('Your needs')}</h3><Needs t={t} settings={s} patch={patch}/>
 <label className="field">{t('Text size')}<select value={s.size} onChange={e=>patch({size:+e.target.value})}>{['Default','Large','Extra large','200%'].map((label,i)=><option value={i} key={label}>{t(label)}</option>)}</select></label>
 <label className="field">{t('Theme')}<select value={s.theme} onChange={e=>patch({theme:e.target.value as SettingsState['theme']})}>{(['auto','light','dark'] as const).map(k=><option key={k} value={k}>{t(k)}</option>)}</select></label>
 <label className="field">{t('Voice language')}<select value={s.voiceLanguage} onChange={e=>patch({voiceLanguage:e.target.value})}><option value="auto">{t('Same as app')}</option><option value="en-PK">English</option><option value="ur-PK">اردو</option></select></label>
 <label className="field">{t('Voice speed')} · {s.speed.toFixed(1)}×<input type="range" min=".6" max="1.6" step=".1" value={s.speed} onChange={e=>patch({speed:+e.target.value})}/></label>
 {toggles.slice(0,4).map(([label,key])=><label className="setting-row" key={key}>{t(label)}<input type="checkbox" role="switch" checked={s[key]} onChange={e=>patch({[key]:e.target.checked})}/></label>)}
 </section><div><section className="surface detail-section"><h2><Bookmark/>{t('Saved places')}</h2>{!saved.length?<Empty title={t('No saved places yet')}><p>{t('Save a place to find it here again.')}</p></Empty>:places.filter(p=>saved.includes(p.id)).map(p=><button className="plain full" key={p.id} onClick={()=>open(p.id)}><MapPin/>{p.name}<ChevronRight/></button>)}</section>
 <section className="surface detail-section"><h2><HeartHandshake/>{t('Emergency contact')}</h2><label className="field">{t('Phone number')}<input type="tel" inputMode="tel" autoComplete="tel" value={s.contact} onChange={e=>patch({contact:e.target.value})} placeholder="+92 300 0000000"/></label><button className="btn primary full" disabled={locating} onClick={share}><MapPin/>{t(locating?'Finding location…':'Share my location')}</button></section>
 <section className="surface detail-section"><h2><Shield/>{t('Privacy and app')}</h2><label className="setting-row">{t('Blur faces')}<input type="checkbox" role="switch" checked={s.blur} onChange={e=>patch({blur:e.target.checked})}/></label><p>{t('When on, RAABTA blurs the whole report photo before saving it.')}</p><button className="plain full" onClick={install}><Download/>{t('Install RAABTA')}</button><button className="plain full" onClick={replay}>{t('Replay setup')}</button><button className="plain full danger-text" onClick={()=>setConfirm(true)}><Trash2/>{t('Delete my data')}</button></section>
 </div></div>
 {confirm&&<Modal title={t('Delete my data')} close={()=>setConfirm(false)}><p>{t('This clears your settings, reports, phrases and saved places on this device.')}</p><button className="btn destructive" onClick={()=>{setConfirm(false);reset()}}><Trash2/>{t('Delete local data')}</button></Modal>}
 {location&&<Modal title={t('Share my location')} close={()=>setLocation('')}><p>{t('You can review the message before sending it.')}</p><input aria-label={t('Location link')} value={location} readOnly onFocus={e=>e.target.select()}/><div className="row wrap">{s.contact&&<a className="btn primary" href={'sms:'+s.contact.replace(/[^+0-9]/g,'')+'?body='+encodeURIComponent(location)}>{t('Text contact')}</a>}<button className="btn secondary" onClick={async()=>{try{if(navigator.share)await navigator.share({title:t('My location'),url:location});else{await navigator.clipboard.writeText(location);toast('Location link copied.')}}catch(e){if((e as Error).name!=='AbortError')toast('Select the link to copy it manually.',true)}}}>{t('Share location link')}</button></div></Modal>}
 </>
}
