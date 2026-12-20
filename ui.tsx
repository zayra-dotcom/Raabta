import {useEffect,useRef,type ReactNode} from 'react'
import {motion,useReducedMotion} from 'framer-motion'
import {X,Workflow} from 'lucide-react'
export function Brand(){return <span className="brand"><span className="brand-mark" aria-hidden="true"><i/><i/></span><span>RAABTA<small lang="ur">رابطہ</small></span></span>}
export function Ripple({children,active=true}:{children:ReactNode;active?:boolean}){return <span className={'ripple '+(active?'active':'')}><i/><i/><span>{children}</span></span>}
export function Modal({title,close,children,wide=false}:{title:string;close:()=>void;children:ReactNode;wide?:boolean}){
  const ref=useRef<HTMLDialogElement>(null)
  const low=useReducedMotion()||document.documentElement.dataset.reduced==='true'
  useEffect(()=>{const dialog=ref.current;dialog?.showModal();return()=>dialog?.close()},[])
  return <dialog ref={ref} className={wide?'wide-dialog':''} aria-label={title} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}}>
    <motion.div initial={low?{opacity:0}:{opacity:0,y:22}} animate={{opacity:1,y:0}} transition={{duration:.24}}><div className="between"><h2>{title}</h2><button className="icon-btn" aria-label="Close" onClick={close}><X/></button></div>{children}</motion.div>
  </dialog>
}
export function Empty({title,children}:{title:string;children:ReactNode}){return <div className="empty"><span className="tile-icon mint"><Workflow/></span><h3>{title}</h3>{children}</div>}
