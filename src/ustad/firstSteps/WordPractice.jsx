import {longOptions} from './activities.jsx';
import {useMemo,useState} from 'react';
import {Bi} from './Bilingual.jsx';
import {words} from './tasks.js';
import {practiceWords,practiceSet} from './wordPractice.js';
import {playCourseClip,sayWord} from './audio.js';
import {hydrateCourse} from './store.js';
import './firstSteps.css';

const hear=id=>{const w=words[id];if(!w)return;playCourseClip(w.audioId).then(r=>{if(r==='pending')sayWord(w.text);});};

export default function WordPractice({profile,go}){
 const pool=useMemo(()=>practiceWords(hydrateCourse(profile).mastered),[profile]);
 const [seed,setSeed]=useState(()=>String(Date.now()));
 const set=useMemo(()=>practiceSet(pool,seed),[pool,seed]);
 const [at,setAt]=useState(0),[right,setRight]=useState(0),[placed,setPlaced]=useState([]),[result,setResult]=useState(null);
 if(pool.length<4)return <section className="first-steps" data-no-support><div className="fs-task"><Bi as="h1" en="Word practice" ps="د لفظونو مشق" ur="الفاظ کی مشق"/><Bi as="p" en="Finish a few more lessons first. Then you can practise their words here." ps="لومړی څو نور سبقونه مکمل کړئ. بیا یې لفظونه دلته مشق کولی شئ." ur="پہلے کچھ اور اسباق مکمل کریں۔ پھر ان کے الفاظ کی یہاں مشق کر سکتے ہیں۔"/><div className="fs-tools"><button className="primary" onClick={()=>go('beginner')}><Bi en="Lesson map" ps="د سبقونو نقشه"/></button></div></div></section>;
 const again=()=>{setSeed(String(Date.now()));setAt(0);setRight(0);setPlaced([]);setResult(null);};
 if(at>=set.length)return <section className="first-steps" data-no-support><div className="fs-task"><Bi as="h1" en="Well done! Practice finished." ps="شاباش! مشق مو پای ته ورساوه." ur="شاباش! مشق مکمل ہو گئی۔"/><p className="fs-letter">{right} / {set.length}</p><div className="fs-tools"><button className="primary" onClick={again}><Bi en="Practise new words" ps="نوي لفظونه مشق کړئ" ur="نئے الفاظ کی مشق کریں"/></button><button onClick={()=>go('beginner')}><Bi en="Lesson map" ps="د سبقونو نقشه"/></button></div></div></section>;
 const q=set[at],next=()=>{setAt(at+1);setPlaced([]);setResult(null);};
 const answer=ok=>{if(result)return;setResult(ok?'right':'wrong');if(ok)setRight(right+1);};
 const place=tile=>{if(result||placed.includes(tile.key))return;const now=[...placed,tile.key];setPlaced(now);if(now.length===q.tokens.length)answer(now.map(k=>q.tiles.find(t=>t.key===k).text).join('')===q.tokens.join(''));};
 return <section className="first-steps" data-no-support><div className="fs-task" data-practice={q.kind}>
  <div className="fs-topbar"><span className="fs-count">{at+1}/{set.length}</span><div className="fs-bar" role="progressbar" aria-label="Practice progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(at/set.length*100)}><span style={{width:`${Math.round(at/set.length*100)}%`}}/></div></div>
  <Bi as="p" className="fs-instruction" en={q.kind==='choose'?'Listen. Which word did you hear?':'Listen. Then build the word with letters.'} ps={q.kind==='choose'?'غوږ ونیسئ. کوم لفظ مو واورېد؟':'اوازونه واورئ او له ټکو نه لفظ جوړ کړئ.'}/>
  <div className="fs-prompt"><button className="primary" onClick={()=>hear(q.id)}><Bi en="◖ Listen" ps="◖ اواز واورئ"/></button></div>
  {q.kind==='choose'?<div className={`fs-options ${longOptions(q.options.map(id=>words[id].text))?'fs-options-long':''}`}>{q.options.map(id=><div className="fs-option" key={id}><button className={result&&id===q.id?'fs-correct':''} disabled={!!result} onClick={()=>answer(id===q.id)} lang="en">{words[id].text}</button></div>)}</div>
  :<><div className="fs-answer" aria-live="polite">{placed.map(k=><button key={k}>{q.tiles.find(t=>t.key===k).text}</button>)}{!placed.length&&<Bi en="Build it here" ps="دلته یې جوړ کړئ"/>}</div>
   <div className="fs-tiles">{q.tiles.map(t=><div className="fs-word-tile" key={t.key}><button disabled={!!result||placed.includes(t.key)} onClick={()=>place(t)}>{t.text}</button></div>)}</div>
   <div className="fs-tools"><button disabled={!!result||!placed.length} onClick={()=>setPlaced(placed.slice(0,-1))}><Bi en="Remove the last letter" ps="اخري ټکی لرې کړئ"/></button></div></>}
  {result&&<div className="fs-note" role="status">{result==='right'?<Bi as="p" en="Well done!" ps="شاباش!" ur="شاباش!"/>:<Bi as="p" en={`The word is ${words[q.id].text}.`} ps={`لفظ ${words[q.id].text} دی.`} ur={`لفظ ${words[q.id].text} ہے۔`}/>}<button className="primary" onClick={next}><Bi en="Next →" ps="بل →" ur="اگلا →"/></button></div>}
 </div></section>;
}
