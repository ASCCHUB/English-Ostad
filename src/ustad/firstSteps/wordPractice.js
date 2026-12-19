import {lessons,words,gpcs,shuffled} from './tasks.js';
// Word practice: a fresh mix of 10 quick questions on words from the lessons the child has finished.
// Half are "hear it, choose it", half are "hear it, build it" (with two wrong tiles). Nothing is saved:
// it is extra practice, and it never changes lesson progress.
const QUESTIONS=10;
export function practiceWords(mastered){
 const ids=lessons.filter(l=>mastered[l.id]).flatMap(l=>l.content.wordIds);
 return [...new Set(ids)].filter(id=>words[id]?.segments?.length>1&&!words[id].segments.some(s=>s.includes('_')));
}
export function practiceSet(pool,seed){
 const picked=shuffled(pool,seed).slice(0,QUESTIONS);
 return picked.map((id,i)=>{
  const w=words[id];
  if(i%2===0){const others=shuffled(pool.filter(x=>x!==id),seed+id).slice(0,2);return {kind:'choose',id,options:shuffled([id,...others],seed+i)};}
  const tokens=w.segments.map(s=>gpcs[s].spelling),spare=shuffled([...new Set(pool.flatMap(x=>words[x].segments.map(s=>gpcs[s].spelling)))].filter(x=>!tokens.includes(x)),seed+i).slice(0,2);
  return {kind:'build',id,tokens,tiles:shuffled([...tokens,...spare].map((text,n)=>({key:String(n),text})),seed+id)};
 });
}
