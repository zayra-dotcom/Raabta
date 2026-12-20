export const filters=['Step-free entrance','Ramp','Lift','Accessible toilet','Parking','Tactile paving','Wide doors']
export type Place={id:string;name:string;area:string;kind:string;distance:number;score:number;photo:string;features:number[]}
export const places:Place[]=[
{id:'centaurus',name:'The Centaurus Mall',area:'F-8, Islamabad',kind:'Shopping mall',distance:2.4,score:92,photo:'/mall.jpg',features:[0,1,2,3,4,6]},
{id:'shifa',name:'Shifa International Hospital',area:'H-8, Islamabad',kind:'Hospital',distance:3.1,score:88,photo:'/hospital.jpg',features:[0,1,2,3,4,5]},
{id:'nust',name:'NUST Main Campus',area:'H-12, Islamabad',kind:'University',distance:8.8,score:76,photo:'/university.jpg',features:[1,2,4,6]},
{id:'nadra',name:'NADRA Mega Centre',area:'Blue Area, Islamabad',kind:'Government office',distance:4.6,score:67,photo:'/office.jpg',features:[1,4]},
{id:'hbl',name:'HBL Blue Area Branch',area:'G-7, Islamabad',kind:'Bank',distance:3.9,score:60,photo:'/city.jpg',features:[1,6]},
{id:'pims',name:'Pakistan Institute of Medical Sciences',area:'G-8, Islamabad',kind:'Hospital',distance:3.7,score:80,photo:'/hospital.jpg',features:[0,1,2,3]},
{id:'quaid',name:'Quaid-i-Azam University',area:'University Road, Islamabad',kind:'University',distance:11.2,score:55,photo:'/university.jpg',features:[1,4]},
{id:'giga',name:'Giga Mall',area:'DHA Phase II, Islamabad',kind:'Shopping mall',distance:18.5,score:89,photo:'/mall.jpg',features:[0,1,2,3,4,6]},
{id:'holy',name:'Holy Family Hospital',area:'Satellite Town, Rawalpindi',kind:'Hospital',distance:13.4,score:72,photo:'/hospital.jpg',features:[1,2,4]},
]
export const reports=[
{title:'Main entrance ramp cleared',place:'The Centaurus Mall',time:'Today',type:'ramp'},
{title:'Lift temporarily out of service',place:'NADRA Mega Centre',time:'Yesterday',type:'lift'},
{title:'Accessible parking confirmed',place:'Shifa International Hospital',time:'2 days ago',type:'parking'},
]
