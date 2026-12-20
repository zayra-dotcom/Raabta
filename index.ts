import en from './en.json'
import ur from './ur.json'
export type Language='en'|'ur'
export const translate=(language:Language,key:string)=>((language==='ur'?ur:en) as Record<string,string>)[key]??key
