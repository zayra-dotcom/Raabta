import {useState,useEffect} from 'react'
export function useStored<T>(key:string,initial:T) {
  const [value,setValue]=useState<T>(()=>{try{const saved=localStorage.getItem('raabta.'+key);return saved?JSON.parse(saved):initial}catch{return initial}})
  useEffect(()=>{try{localStorage.setItem('raabta.'+key,JSON.stringify(value))}catch{/* Private mode or storage full */}},[key,value])
  return [value,setValue] as const
}
