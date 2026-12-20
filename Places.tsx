import {useState} from 'react'
import {Search,Map,MapPin,List,CheckCircle2,ArrowLeft,Bookmark,Flag,ImagePlus,Mic,Camera,Route} from 'lucide-react'
import {motion} from 'framer-motion'
import {filters,places,type Place} from '../services/places'
import {PlaceCard} from './Home'
import {Empty,Modal,Ripple} from '../components/ui'
type T=(s:string)=>string
export function PlacesScreen({t,open}:{t:T;open:(id:string)=>void}){
 const [query,setQuery]=useState(''),[selected,setSelected]=useState<number[]>([]),[map,setMap]=useState(false),[active,setActive]=useState<string>()
 const matches=places.filter(p=>(p.name+' '+p.area+' '+p.kind).toLowerCase().includes(query.trim().toLowerCase())&&selected.every(i=>p.features.includes(i)))
 return <><header className="screen-heading"><p className="eyebrow"><MapPin size={18}/> {t('Islamabad & Rawalpindi')}</p><h1>{t('Places')}</h1><p>{t('Find a place that works for you.')}</p></header><div className="surface place-search">
 <label className="search"><Search/><input value={query} onChange={e=>{setQuery(e.target.value);setActive(undefined)}} placeholder={t('Search places')} aria-label={t('Search places')}/></label>
 <div className="filter-chips">{filters.map((f,i)=><button className="chip" aria-pressed={selected.includes(i)} key={f} onClick={()=>{setSelected(s=>s.includes(i)?s.filter(v=>v!==i):[...s,i]);setActive(undefined)}}>{t(f)}</button>)}</div></div>
 <div className="between section-head"><h2>{matches.length} {t('places')}</h2><div className="segmented"><button aria-pressed={!map} onClick={()=>setMap(false)}><List/>{t('List')}</button><button aria-pressed={map} onClick={()=>setMap(true)}><Map/>{t('Map')}</button></div></div>
 {!matches.length?<Empty title={t('No matching places')}><button className="btn secondary" onClick={()=>{setQuery('');setSelected([])}}>{t('Clear search and filters')}</button></Empty>:map?<><div className="map-art" aria-label={t('Illustrated map of Islamabad and Rawalpindi, example locations')}><span className="city-label one">Islamabad</span><span className="city-label two">Rawalpindi</span>{matches.map((p,i)=><button key={p.id} className="map-pin" style={{left:[46,55,25,68,62,39,81,24,69][i]+'%',top:[30,47,62,24,65,46,46,27,77][i]+'%'}} aria-label={p.name} aria-pressed={active===p.id} onClick={()=>setActive(p.id)}><MapPin/></button>)}</div>{matches.filter(p=>p.id===active).map(p=><div className="map-result" key={p.id}><PlaceCard place={p} onClick={()=>open(p.id)} t={t}/></div>)}</>:<div className="places-grid">{matches.map(p=><PlaceCard key={p.id} place={p} onClick={()=>open(p.id)} t={t}/>)}</div>}</>
}
export function PlaceDetail({t,place,back,saved,save,report,additions}:{t:T;place:Place;back:()=>void;saved:boolean;save:()=>void;report:()=>void;additions:{title:string;place:string;note?:string;photo?:string}[]}){
 const [gallery,setGallery]=useState<string>()
 const galleryPhotos=[place.photo,...additions.flatMap(a=>a.photo?[a.photo]:[])]
 return <><button className="plain back" onClick={back}><ArrowLeft/>{t('Back')}</button><div className="detail-hero"><img src={place.photo} alt=""/><div><p className="eyebrow"><MapPin size={18}/>{place.area}</p><h1>{place.name}</h1><p>{t(place.kind)} · {place.distance} km</p></div></div>
 <div className="row wrap detail-actions"><button className="btn secondary" aria-pressed={saved} onClick={save}><Bookmark fill={saved?'currentColor':'none'}/>{t(saved?'Saved':'Save place')}</button><button className="btn primary" onClick={report}><Flag/>{t('Report update')}</button></div>
 <section className="surface detail-section"><h2>{t('Accessibility Summary')}</h2><p>{t('Example venue information')}</p>{filters.map((f,i)=><article className="setting-row" key={f}><span className="tile-icon mint">{place.features.includes(i)?<CheckCircle2/>:<Route/>}</span><div><strong>{t(f)}</strong><small>{place.features.includes(i)?t((['Community','Official','AI'][i%3]))+' · '+t(i%3===2?'Awaiting in-person checks':'Confirmed by 4 people · 3 weeks ago'):t('Verification needed')}</small></div></article>)}</section>
 <section className="surface detail-section"><h2>{t('Photo gallery')}</h2><div className="row wrap gallery">{galleryPhotos.map((photo,i)=><button aria-label={t('Open photo')+' '+(i+1)} key={i} onClick={()=>setGallery(photo)}><img src={photo} alt=""/></button>)}</div></section>
 <section className="surface detail-section"><h2>{t('Community reviews')}</h2>{additions.map((r,i)=><article className="review" key={i}><strong>{r.title}</strong>{r.note&&<p>{r.note}</p>}</article>)}<article className="review"><strong>Ayesha R. · {t('Example report')}</strong><p>{t('I used the main entrance. It’s worth checking with staff if you need lift access.')}</p></article></section>
 {gallery&&<Modal title={t('Photo gallery')} close={()=>setGallery(undefined)}><img className="gallery-modal" src={gallery} alt={place.name}/></Modal>}</>
}
export const tags=['Ramp','Lift working','Lift broken','Blocked entrance','Accessible toilet','Steps','Narrow door']
export type Report={title:string;place:string;time:string;type:string;note?:string;photo?:string}
export function ReportFlow({t,place,initialPhoto,submit,close,dictate,blur,toast,reduced}:{t:T;place?:Place;initialPhoto?:string;submit:(r:Report)=>void;close:()=>void;dictate:(f:(s:string)=>void)=>void;blur:boolean;toast:(s:string,w?:boolean)=>void;reduced:boolean}){
 const [photo,setPhoto]=useState(initialPhoto),[placeId,setPlaceId]=useState(place?.id??''),[chosen,setChosen]=useState<string[]>([]),[note,setNote]=useState(''),[done,setDone]=useState(false)
 function read(file?:File){
  if(!file)return
  const url=URL.createObjectURL(file), img=new Image()
  img.onload=()=>{const size=Math.min(1,720/Math.max(img.width,img.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.width*size));canvas.height=Math.max(1,Math.round(img.height*size));const ctx=canvas.getContext('2d');if(ctx){ctx.filter=blur?'blur(6px)':'none';ctx.drawImage(img,0,0,canvas.width,canvas.height);setPhoto(canvas.toDataURL('image/jpeg',.72))}URL.revokeObjectURL(url)}
  img.onerror=()=>{URL.revokeObjectURL(url);toast('Could not open that photo.',true)}
  img.src=url
 }
 return <Modal title={t(done?'Report submitted':'Report update')} close={close}>{done?<div className="empty"><motion.div initial={reduced?{opacity:0}:{scale:.7}} animate={{opacity:1,scale:1}}><Ripple><CheckCircle2 size={32}/></Ripple></motion.div><h3>{t('Thank you for sharing what you found.')}</h3><p>{t('Your update is saved on this device.')}</p><button className="btn primary" onClick={close}>{t('Done')}</button></div>:<form onSubmit={e=>{e.preventDefault();const target=places.find(p=>p.id===placeId);if(!target||!chosen.length)return;submit({title:chosen.map(t).join(' · '),place:target.name,time:'Today',type:chosen.some(s=>s.startsWith('Lift'))?'lift':'ramp',note,photo});setDone(true)}}>
 {!place&&<label className="field">{t('Place')}<select required value={placeId} onChange={e=>setPlaceId(e.target.value)}><option value="">{t('Choose a place')}</option>{places.map(p=><option value={p.id} key={p.id}>{p.name}</option>)}</select></label>}
 <h3>{t('Add a photo')}</h3>{photo&&<img className="report-photo" src={photo} alt={t('Report photo')}/>}
 <div className="row wrap"><label className="btn secondary file-btn"><Camera/>{t('Take photo')}<input type="file" accept="image/*" capture="environment" onChange={e=>read(e.target.files?.[0])}/></label><label className="btn secondary file-btn"><ImagePlus/>{t('Gallery')}<input type="file" accept="image/*" onChange={e=>read(e.target.files?.[0])}/></label></div>
 <h3>{t('What did you find?')}</h3><div className="filter-chips">{tags.map(tag=><button type="button" key={tag} className="chip" aria-pressed={chosen.includes(tag)} onClick={()=>setChosen(a=>a.includes(tag)?a.filter(x=>x!==tag):[...a,tag])}>{t(tag)}</button>)}</div>
 <label className="field" htmlFor="report-note">{t('Optional note')}</label><div className="row"><input id="report-note" value={note} onChange={e=>setNote(e.target.value)}/><button type="button" className="icon-btn mint" aria-label={t('Dictate note')} onClick={()=>dictate(s=>setNote(x=>[x,s].filter(Boolean).join(' ')))}><Mic/></button></div><button className="btn primary full" disabled={!placeId||!chosen.length}>{t('Submit report')}</button>
 </form>}</Modal>
}
