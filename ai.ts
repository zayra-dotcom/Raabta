export type Verdict = 'likely_accessible' | 'possibly_accessible' | 'likely_not_accessible' | 'cant_tell'
export interface Analysis {
  verdict: Verdict
  confidence: number
  features: {name:string;status:'seen'|'not_seen'|'unclear';confidence:number;evidence:string}[]
  uncertain:string[]
  needs_verification:string[]
  community_notes:string[]
}
export const sample = '/entrance.jpg'
export const questions = ['Can I enter with a wheelchair?','Describe what’s ahead','Any obstacles?','Read the sign']
export async function analyzeScene(image:string,question:string):Promise<Analysis> {
  await new Promise(resolve=>setTimeout(resolve,2050))
  const blank:Analysis={verdict:'cant_tell',confidence:.18,features:[],uncertain:['This image has no simulated scene data.'],needs_verification:['Check the route and entrance conditions in person.'],community_notes:[]}
  if(image!==sample)return blank
  if(/sign|نشان/.test(question.toLowerCase()))return {...blank,features:[{name:'No readable sign',status:'not_seen',confidence:.48,evidence:'The example photo shows the entrance from a distance.'}],uncertain:['There is no legible sign in this example.']}
  return {
    verdict:'likely_accessible',confidence:.69,
    features:[
      {name:'Ramp on the left',status:'seen',confidence:.9,evidence:'A sloped approach leads toward the main doors.'},
      {name:'Double glass doors',status:'seen',confidence:.83,evidence:'Two glass door panels are visible at the top of the approach.'},
      {name:'Metal handrail',status:'seen',confidence:.82,evidence:'A handrail follows the left side of the ramp.'},
    ],
    uncertain:['The ramp slope is hard to judge from this angle.','It’s unclear whether the doors open automatically.','The threshold height is unclear.'],
    needs_verification:['Door clear width','Ramp clearance and slope','Interior steps or working lift'],
    community_notes:['A visitor reported the ramp blocked three weeks ago.']
  }
}
