import {ArrowUpRight,ScanLine,Mic,Eye,AudioLines,Footprints,MapPin,ChevronRight,Play,Lightbulb,Accessibility,Elevator,SquareParking,ArrowUp} from 'lucide-react'
import {places,reports,filters,type Place} from '../services/places'
import {Ripple} from '../components/ui'
type T=(text:string)=>string
export function PlaceCard({place,onClick,t}:{place:Place;onClick:()=>void;t:T}){
  return <button className="place-card" onClick={onClick}>
    <div className="place-img"><img src={place.photo} alt="" loading="lazy"/><span className="distance"><MapPin size={15}/>{place.distance} km</span></div>
    <div className="place-content"><div className="between"><div><h3>{place.name}</h3><p>{place.area}</p></div><span className="score" style={{'--score':place.score+'%'} as React.CSSProperties} aria-label={place.score+' out of 100 accessibility score'}><span>{place.score}</span></span></div>
    <div className="badges">{place.features.slice(0,2).map(i=><span key={i}>{i===0?<Accessibility size={16}/>:i===2?<Elevator size={16}/>:<ArrowUp size={16}/>} {t(filters[i])}</span>)}</div></div>
  </button>
}
export function Home({t,eye,voice,go,place,demo,needs,extra,displayName}:{t:T;eye:(q?:string)=>void;voice:()=>void;go:(p:string)=>void;place:(id:string)=>void;demo:()=>void;needs:string[];displayName?:string;extra:{title:string;place:string;time:string;type:string}[]}){
  const hour=new Date().getHours()
  const tools=[
    {name:'See',need:'Seeing',detail:'Understand what’s around you',icon:Eye,color:'mint',action:()=>eye()},
    {name:'Hear',need:'Hearing',detail:'Turn conversations into text',icon:AudioLines,color:'lavender',action:()=>go('Communicate')},
    {name:'Move',need:'Mobility',detail:'Find accessible places nearby',icon:Footprints,color:'sand',action:()=>go('Places')},
  ].sort((a,b)=>Number(needs.includes(b.need))-Number(needs.includes(a.need)))
  return <>
    <section className={'welcome '+(hour<12?'morning':hour<17?'afternoon':'evening')}><p className="eyebrow"><span className="status-dot"/>{t('Good to see you')}</p><h1>{t('Assalam-o-Alaikum')}{displayName?.trim()&&<>, <bdi>{displayName.trim()}</bdi></>} <span className="wave" aria-hidden="true">✦</span></h1><p>{t('Your day, your way.')}</p></section>
    <section className="hero"><img className="hero-photo" src="/entrance.jpg" alt=""/><div className="hero-overlay"/><div className="hero-content">
      <span className="hero-label"><ScanLine size={17}/> {t('RAABTA Eye')}</span><h2>{t('Ask RAABTA anything')}</h2><p>{t('Point your camera at a space. Get a clearer picture of what’s ahead.')}</p>
      <div className="row hero-actions"><button className="btn hero-main" onClick={()=>eye()}><ScanLine/>{t('Open RAABTA Eye')}</button><button className="btn hero-demo" onClick={demo}><Play size={21}/>{t('Try the demo')}</button></div>
    </div><button className="hero-mic" onClick={voice} aria-label={t('Voice')}><Ripple><Mic size={32}/></Ripple></button></section>
    <div className="suggestions" aria-label="Suggested questions">{['Can I enter this building?','What’s around me?','Read this sign'].map((q,i)=><button className="chip" key={q} onClick={()=>eye(['Can I enter with a wheelchair?','Describe what’s ahead','Read the sign'][i])}>{t(q)}<ArrowUpRight size={17}/></button>)}</div>
    <section className="home-section"><h2>{t('Explore your tools')}</h2><div className="tools-grid">{tools.map(({name,detail,icon:Icon,color,action})=><button className={'tool-card '+color} key={name} onClick={action}><span className="tile-icon"><Icon/></span><span><strong>{t(name)}</strong><span>{t(detail)}</span></span><ChevronRight className="tool-arrow" size={21}/></button>)}</div></section>
    <div className="home-lower"><section><div className="between section-head"><h2>{t('Nearby accessible places')}</h2><button className="plain" onClick={()=>go('Places')}>{t('View all')} <ChevronRight size={19}/></button></div><div className="carousel">{places.slice(0,3).map(p=><PlaceCard place={p} key={p.id} t={t} onClick={()=>place(p.id)}/>)}</div></section>
    <section><div className="between section-head"><h2>{t('Community updates')}</h2></div><div className="updates">{[...extra,...reports].slice(0,3).map((r,i)=>{const Icon=r.type==='lift'?Elevator:r.type==='parking'?SquareParking:Accessibility;return <button className="update" key={i} onClick={()=>{const match=places.find(p=>p.name===r.place);if(match)place(match.id);else go('Places')}}><span className={'tile-icon '+(r.type==='lift'?'sand':'mint')}><Icon/></span><span><strong>{t(r.title)}</strong><small>{r.place} · {t(r.time)}</small></span></button>})}</div></section></div>
    <aside className="tip"><Lightbulb/><div><strong>{t('Daily tip')}</strong><p>{t('Try a wider photo of the entrance to include the ramp, doorway and landing.')}</p></div></aside>
  </>
}
