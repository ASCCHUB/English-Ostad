// Starting check, version 3 (2026-12-20): a short ADAPTIVE placement test across the whole 10-level course.
// It still works for children who cannot read yet: every early question has a picture and spoken English, every
// instruction has Pashto, and the child answers by tapping.
//
// Skills ("rungs") follow the course from letter sounds to longer stories. Each rung has a bank of questions built
// from the course itself, so a check rarely repeats: questions come in a different mix every time (from a seed), and
// a retake avoids the questions the child saw last time.
//
// How it adapts: it starts low-middle (reading short words) and asks 2 or 3 questions on a rung. Two right passes
// the rung, two wrong fails it. After a pass it jumps up, after a fail it goes down, halving the gap each time
// (a binary search over the rungs), until the highest rung passed sits right below the lowest rung failed. That
// takes about 8 to 14 questions. The child then starts at the last unit of the highest rung passed (a short review
// before new work), or at Lesson 1 if no rung was passed. Lessons before the start are "skipped by test", never
// "completed", and a retake changes only the starting point, never finished lessons.
import course from './firstSteps/course.json' with {type:'json'};
import outline from './firstSteps/outline.json' with {type:'json'};
import {wordPhoto} from './wordPhotos.js';
export const ASSESSMENT_VERSION='starting-check-4';
const MAX_QUESTIONS=40,START_RUNG=3;
const unitStart=id=>course.levels.flatMap(l=>l.units).find(u=>u.id===id).lessonIds[0];
const unique=a=>[...new Set(a)];
const pictured=w=>!!wordPhoto(w);
// ---------- Question kinds ----------
// onset: picture + spoken word → the letter it starts with.   hear: spoken word (+ picture if there is one) → its spelling.
// sentence: printed sentence → its picture.   story: printed story + question → the picture answer.
// read: printed story + question (with Pashto help) → a written answer.
const ins={
 onset:{en:'Listen to the word. Which letter does it start with?',ps:'لفظ واورئ. په کوم ټکي شروع کېږي؟'},
 hear:{en:'Listen to the word. Which one is it?',ps:'لفظ واورئ. سم لفظ کوم یو دی؟'},
 sentence:{en:'Read the sentence. Which picture shows it?',ps:'جمله ولولئ. کوم تصویر یې ښيي؟'},
 story:{en:'Read the story. Then choose the right picture.',ps:'قیصه ولولئ. بیا سم تصویر غوره کړئ.'},
 read:{en:'Read the story. Then choose the right answer.',ps:'قیصه ولولئ. بیا سم جواب غوره کړئ.'}
};
export const instructionFor=q=>ins[q.kind];
// ---------- Building the bank from the course ----------
const letterGroup=letters=>course.alphabet.filter(a=>letters.includes(a.lower)&&pictured(a.picture.text)).map(a=>a.picture.text);
const onsetQuestion=(rung,word,letters)=>{const answer=word[0];
 // Wrong letters: from the same group, never one with the same first sound (c/k).
 const near=letters.filter(c=>c!==answer&&!(['c','k'].includes(c)&&['c','k'].includes(answer))).sort((x,y)=>(x.charCodeAt(0)*7+word.length)%13-(y.charCodeAt(0)*7+word.length)%13);
 return {id:`${rung}-${word}`,kind:'onset',word,picture:word,answer,options:[answer,...near.slice(0,2)]};};
const words=course.words.filter(w=>w.category==='decodable'&&/^[a-z]+$/.test(w.id));
const introducedIn=prefixes=>words.filter(w=>prefixes.some(p=>w.introducedAt?.startsWith(p)));
const likeness=(a,b)=>[...a].filter((c,i)=>b[i]===c).length*2+[...a].filter(c=>b.includes(c)).length-Math.abs(a.length-b.length)*2;
function hearQuestion(rung,word,pool){
 const near=unique([...pool,...words.map(w=>w.id)]).filter(w=>w!==word&&Math.abs(w.length-word.length)<=1).sort((x,y)=>likeness(y,word)-likeness(x,word)||x.localeCompare(y));
 if(near.length<2)return null;
 return {id:`${rung}-${word}`,kind:'hear',word,...(pictured(word)?{picture:word}:{}),answer:word,options:[word,near[0],near[1]]};
}
const hearBank=(rung,list)=>unique(list).map(w=>hearQuestion(rung,w,list)).filter(Boolean);
const sentence=(id,text,answer,options)=>({id,kind:'sentence',text,answer,options});
const storyQ=(id,passage,question,questionPs,answer,options)=>({id,kind:'story',passage,question,questionPs,answer,options});
// Written-answer story questions from the course's story lessons: the answer and two other answers from the same story.
function readBank(rung,lessonIds){
 return lessonIds.flatMap(id=>{const l=course.lessons.find(x=>x.id===id),st=l?.content.story;if(!st)return [];
  const qs=[...(st.questions||[]),...(st.practiceQuestions||[])],answers=unique(qs.map(q=>String(q.answer))),yn=a=>['Yes','No'].includes(a);
  return qs.map((q,i)=>{const a=String(q.answer),options=yn(a)?['Yes','No',answers.find(x=>!yn(x))]:[a,...answers.filter(x=>x!==a&&!yn(x)).slice(0,2)];
   return options.filter(Boolean).length===3&&q.psQuestion?{id:`${rung}-${id}-${i}`,kind:'read',passage:st.sentences.join(' '),question:q.question,questionPs:q.psQuestion,answer:a,options}:null;}).filter(Boolean);});
}
const storyLessons=levels=>course.lessons.filter(l=>levels.includes(l.level)&&l.content.story).map(l=>l.id);
const has=(w,parts)=>parts.some(p=>w.includes(p));
const cvc=vowels=>introducedIn(['L1','L2']).map(w=>w.id).filter(w=>new RegExp(`^[^aeiou][${vowels}][^aeiou]$`).test(w));
export const assessmentSkills=[
 {id:'sounds-1',en:'Letter sounds: s a t p i n m d',ps:'د ټکو اوازونه: s a t p i n m d',startGroup:'L1-U2',questions:letterGroup([...'satpinmd']).map(w=>onsetQuestion('s1',w,[...'satpinmd']))},
 {id:'sounds-2',en:'Letter sounds: g o c k e u r h',ps:'د ټکو اوازونه: g o c k e u r h',startGroup:'L1-U4',questions:letterGroup([...'gockeurh']).map(w=>onsetQuestion('s2',w,[...'gockeurh']))},
 {id:'sounds-3',en:'Letter sounds: b f l j v w x y z',ps:'د ټکو اوازونه: b f l j v w x y z',startGroup:'L1-U7',questions:letterGroup([...'bfljvwyz']).map(w=>onsetQuestion('s3',w,[...'bfljvwyz']))},
 {id:'blend-1',en:'Reading short a, i, o words',ps:'د a، i، o لنډ لفظونه لوستل',startGroup:'L2-U2',questions:hearBank('b1',cvc('aio'))},
 {id:'blend-2',en:'Reading short e and u words',ps:'د e او u لنډ لفظونه لوستل',startGroup:'L2-U5',questions:hearBank('b2',cvc('eu'))},
 {id:'digraphs',en:'Reading sh, ch, th, ck, ng',ps:'د sh، ch، th، ck، ng لوستل',startGroup:'L3-U1',questions:hearBank('d',introducedIn(['L3-0']).map(w=>w.id).filter(w=>has(w,['sh','ch','th','ck','ng'])))},
 {id:'vowel-teams',en:'Reading ee, oo, ai, oa, ar',ps:'د ee، oo، ai، oa، ar لوستل',startGroup:'L3-U2',questions:hearBank('v',introducedIn(['L3-08','L3-09','L3-10','L3-11','L3-12','L3-13']).map(w=>w.id))},
 {id:'longer-words',en:'Reading longer words: frog, cake, kite',ps:'د frog، cake، kite په شان لفظونه لوستل',startGroup:'L3-U4',questions:hearBank('w',introducedIn(['L3-14','L3-15','L3-16','L3-17','L3-20','L3-23']).map(w=>w.id))},
 {id:'sentences',en:'Reading a sentence',ps:'جمله لوستل',startGroup:'L4-U5',questions:[sentence('r-pen','This is a pen.','pen',['cat','pen','ball']),sentence('r-hat','I have a hat.','hat',['hat','cup','bed']),sentence('r-apples','I like apples.','apples',['milk','bread','apples']),sentence('r-dog','This is a big dog.','dog',['dog','fish','cake']),sentence('r-cat','The cat is on the mat.','cat',['cat','bus','sun']),sentence('r-fish','I see a little fish.','fish',['fish','hat','box'])].filter(q=>q.options.every(pictured))},
 {id:'stories',en:'Reading a short story',ps:'لنډه قیصه لوستل',startGroup:'L5-U8',questions:[
  storyQ('t-ayesha','Ali has a cat. Ayesha has a red ball. The ball is in a box.','What does Ayesha have?','عایشه سره څه دي؟','ball',['ball','cat','pen']),
  storyQ('t-where','Ali has a cat. Ayesha has a red ball. The ball is in a box.','Where is the ball?','توپ چرته دی؟','box',['bag','box','bed']),
  storyQ('t-ali','Ali has a cat. Ayesha has a red ball. The ball is in a box.','What does Ali have?','علي سره څه دي؟','cat',['cat','ball','fish']),
  storyQ('t-dad','Dad has a hat. Mum has a cup of milk. The dog is on the bed.','What does Dad have?','پلار سره څه دي؟','hat',['hat','cup','dog']),
  storyQ('t-dog','Dad has a hat. Mum has a cup of milk. The dog is on the bed.','Where is the dog?','سپی چرته دی؟','bed',['bed','box','bus']),
  storyQ('t-mum','Dad has a hat. Mum has a cup of milk. The dog is on the bed.','What does Mum have?','مور سره څه دي؟','cup',['cup','hat','pen'])].filter(q=>q.options.every(pictured))},
 {id:'level-6',en:'Reading ay, igh, ow, oi, er and -ing words',ps:'د ay، igh، ow، oi، er او ing- لفظونه لوستل',startGroup:'L6-U4',questions:hearBank('l6',introducedIn(['L6']).map(w=>w.id))},
 {id:'level-7',en:'Reading snow, fly, head, knee, catch',ps:'د snow، fly، head، knee، catch لفظونه لوستل',startGroup:'L7-U4',questions:hearBank('l7',introducedIn(['L7']).map(w=>w.id))},
 {id:'level-8',en:'Reading a short paragraph',ps:'لنډه پاراګراف لوستل',startGroup:'L8-U3',questions:readBank('l8',storyLessons([8]))},
 {id:'level-10',en:'Reading a longer story',ps:'اوږده قیصه لوستل',startGroup:'L10-U5',questions:readBank('l10',storyLessons([9,10]))}
];
export const assessmentQuestions=assessmentSkills.flatMap(s=>s.questions);
const byId=Object.fromEntries(assessmentQuestions.map(q=>[q.id,q]));
export const skillOf=question=>assessmentSkills.find(s=>s.questions.includes(question));
export const answerCorrect=(question,value)=>value===question.answer;
// ---------- The adaptive run (replayed from the answers, so a saved check can always be checked again) ----------
function random(seed){let n=2166136261;for(const c of String(seed))n=Math.imul(n^c.charCodeAt(0),16777619);return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
// Each class level is asked until it is clear: 5 right passes it, 3 wrong stops it (so 3 to 7 questions).
// The search halves the levels left each time. When it ends, the highest level passed is asked again with
// new questions (3 right keeps it, 2 wrong drops it); if that fails the search goes on below.
const PASS_RIGHT=5,FAIL_WRONG=3,CONFIRM_RIGHT=3,CONFIRM_WRONG=2;
function walk(state){
 const R=assessmentSkills.length;let lo=-1,hi=R,rung=START_RUNG,right=0,wrong=0,done=false,confirming=false;const results=[],asked=[],passed=[],confirmed=new Set();
 const pick=()=>{const pool=assessmentSkills[rung].questions,open=pool.filter(q=>!asked.includes(q.id)),fresh=open.filter(q=>!state.avoid.includes(q.id)),list=fresh.length?fresh:open;
  if(!list.length)return null;const r=random(state.seed+':'+asked.length);return list[Math.floor(r()*list.length)];};
 // A level is settled: go on searching, check the level found once more, or stop (false).
 const settle=ok=>{results.push({skill:assessmentSkills[rung].id,rung,correct:right,total:right+wrong,passed:ok,...(confirming?{check:true}:{})});
  if(confirming){if(ok)confirmed.add(rung);else{hi=rung;passed.splice(passed.indexOf(rung),1);lo=passed.filter(x=>x<rung).reduce((a,b)=>Math.max(a,b),-1);}}
  else if(ok){lo=Math.max(lo,rung);passed.push(rung);}else hi=Math.min(hi,rung);
  right=0;wrong=0;
  if(hi-lo>1){rung=lo+Math.max(1,Math.floor((hi-lo)/2));confirming=false;return true;}
  if(lo>=0&&!confirmed.has(lo)){rung=lo;confirming=true;return true;}
  return false;};
 // The next question; a level whose questions have all been asked is settled by what was answered so far.
 const following=()=>{for(let guard=0;guard<R*3;guard++){const q=pick();if(q)return q;if(!settle(right>wrong))return null;}return null;};
 let next=following();
 for(const answer of state.answers){
  if(!next){done=true;break;}
  asked.push(next.id);if(answerCorrect(next,answer))right++;else wrong++;
  const [need,stop]=confirming?[CONFIRM_RIGHT,CONFIRM_WRONG]:[PASS_RIGHT,FAIL_WRONG];
  if((right>=need||wrong>=stop)&&!settle(right>=need)){done=true;next=null;break;}
  if(asked.length>=MAX_QUESTIONS){done=true;next=null;break;}
  next=following();if(!next){done=true;break;}
 }
 if(!next)done=true;
 return {lo,hi,rung,results,asked,next:done?null:next,done};
}
export const freshAssessment=()=>({version:ASSESSMENT_VERSION,status:'intro',seed:'',avoid:[],answers:[],startedAt:null,completedAt:null});
// seed: a new mix each time; avoid: the questions of the last check, so a retake asks different ones.
export const startAssessment=(now=new Date().toISOString(),{seed=now+':'+Math.random().toString(36).slice(2,8),avoid=[]}={})=>({...freshAssessment(),status:'active',seed:String(seed).slice(0,80),avoid:avoid.filter(id=>byId[id]).slice(-60),startedAt:now});
export const askedQuestions=state=>state&&state.version===ASSESSMENT_VERSION&&state.status!=='intro'&&state.status!=='skipped'?walk(state).asked:[];
export function assessmentQuestion(state){return state.status==='active'?walk(state).next:null;}
export const MAX_ASSESSMENT_QUESTIONS=MAX_QUESTIONS;
export function submitAssessment(state,response,now=new Date().toISOString()){
 if(state.status!=='active')return state;
 const question=assessmentQuestion(state);if(!question||typeof response!=='string'||response!==''&&!question.options.includes(response))throw Error('Invalid starting-check response');
 const next={...state,answers:[...state.answers,response]},w=walk(next);
 return {...next,status:w.done?'completed':'active',completedAt:w.done?now:null};
}
export function skipAssessment(now=new Date().toISOString()){return {...freshAssessment(),status:'skipped',startedAt:now,completedAt:now};}
export function skillResults(state){return walk(state).results;}
export function validateAssessment(input){
 if(input===undefined)return undefined;
 // A result from an earlier version is replaced by a fresh check. The starting lesson it chose is kept by the
 // course progress (as a grown-up's choice), so where the child is does not change.
 if(input&&typeof input==='object'&&['starting-check-1','starting-check-2'].includes(input.version))return freshAssessment();
 const fail=()=>{throw Error('Invalid starting-level check');},date=s=>typeof s==='string'&&Number.isFinite(Date.parse(s));
 if(!input||typeof input!=='object'||input.version!==ASSESSMENT_VERSION||!Array.isArray(input.answers)||input.answers.length>MAX_QUESTIONS||!Array.isArray(input.avoid)||!input.avoid.every(id=>typeof id==='string')||typeof input.seed!=='string')fail();
 if(input.status==='intro'){if(input.answers.length||input.startedAt!==null||input.completedAt!==null)fail();return freshAssessment();}
 if(!date(input.startedAt))fail();
 if(input.status==='skipped'){if(input.answers.length||!date(input.completedAt))fail();return skipAssessment(input.completedAt);}
 let state=startAssessment(input.startedAt,{seed:input.seed,avoid:input.avoid});
 for(const answer of input.answers){if(state.status!=='active')fail();state=submitAssessment(state,answer,input.completedAt||input.startedAt);}
 if(state.status!==input.status||state.status==='completed'&&!date(input.completedAt)||state.status==='active'&&input.completedAt!==null)fail();
 return state.status==='completed'?{...state,completedAt:input.completedAt}:state;
}
// Where to start, what went well and what to practise.
// One line for each level asked (a level asked twice adds up); it counts as passed only if it was never failed.
function mergeResults(list){const by=new Map();for(const r of list){const m=by.get(r.skill)||{skill:r.skill,rung:r.rung,correct:0,total:0,passed:true};m.correct+=r.correct;m.total+=r.total;m.passed=m.passed&&r.passed;by.set(r.skill,m);}return [...by.values()];}
export function assessmentRecommendation(input){
 const state=validateAssessment(input);if(!state||!['completed','skipped'].includes(state.status))throw Error('Finish the starting check first');
 const w=state.status==='skipped'?{lo:-1,results:[],asked:[]}:walk(state),skill=w.lo>=0?assessmentSkills[w.lo]:null;
 const lessonId=skill?unitStart(skill.startGroup):outline.lessons[0].id,startIndex=outline.lessons.findIndex(l=>l.id===lessonId);
 return {level:outline.lessons[startIndex].level,startIndex,lessonId,skill:skill?.id||null,stoppedEarly:state.status==='completed'&&w.lo<0,results:mergeResults(w.results),
  strengths:[...new Set(w.results.filter(r=>r.passed).map(r=>r.skill))].filter(id=>!w.results.some(r=>r.skill===id&&!r.passed)),practise:[...new Set(w.results.filter(r=>!r.passed).map(r=>r.skill))],answered:w.asked.length,
  band:w.lo<0?'new':w.lo<=4?'beginner':w.lo<=9?'intermediate':'advanced'};
}
export function assessmentPlacement(state){const clean=validateAssessment(state),r=assessmentRecommendation(clean);return {source:'starting-check',level:r.level,date:clean.completedAt,assessment:clean};}
// Stable shuffle per learner and question, so the right answer is not always in the same place.
export function assessmentOptions(question,learnerId=''){let n=0;for(const c of question.id+learnerId)n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;const out=[...question.options];for(let i=out.length-1;i>0;i--){n=(Math.imul(n,1664525)+1013904223)>>>0;const j=n%(i+1);[out[i],out[j]]=[out[j],out[i]];}return out;}
