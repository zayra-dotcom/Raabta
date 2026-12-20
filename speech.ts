type Recognition = {
  lang:string
  continuous:boolean
  interimResults:boolean
  onresult:((event:{resultIndex:number;results:ArrayLike<{isFinal:boolean;0:{transcript:string}}>})=>void)|null
  onerror:(()=>void)|null
  onend:(()=>void)|null
  start():void
  stop():void
}
type SpeechWindow=Window & { SpeechRecognition?:new()=>Recognition;webkitSpeechRecognition?:new()=>Recognition }
export function listen(language:string,onText:(text:string)=>void,onUnavailable:()=>void,onEnd:()=>void,continuous=false) {
  const browser=window as SpeechWindow
  const Engine=browser.SpeechRecognition??browser.webkitSpeechRecognition
  if(!Engine){onUnavailable();return null}
  const recognition=new Engine()
  recognition.lang=language
  recognition.continuous=continuous
  recognition.interimResults=false
  recognition.onresult=event=>{
    for(let i=event.resultIndex;i<event.results.length;i++){
      if(event.results[i].isFinal)onText(event.results[i][0].transcript)
    }
  }
  recognition.onerror=onUnavailable
  recognition.onend=onEnd
  try{recognition.start();return recognition}catch{onUnavailable();return null}
}
export function speak(text:string,language:string,rate:number,voice?:string) {
  if(!('speechSynthesis' in window))return false
  const utterance=new SpeechSynthesisUtterance(text)
  utterance.lang=language
  utterance.rate=rate
  utterance.voice=speechSynthesis.getVoices().find(item=>item.name===voice)??null
  speechSynthesis.cancel()
  speechSynthesis.speak(utterance)
  return true
}
