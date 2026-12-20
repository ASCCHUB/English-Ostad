// Makes every lesson's final check longer: 8 questions instead of 5, with at least 3 where the child
// builds the answer (a word from its sound, a letter pair or a sentence). Passing stays at 80%: 7 of 8.
// The 3 new questions use words and sentences the check did not already use where the lesson has them.
// Run once: node scripts/extend-checks.mjs, then npm run first-steps:build.
import {readFile,writeFile} from 'node:fs/promises';
const url=new URL('../docs/beginner-course-phase1/curriculum.json',import.meta.url);
const course=JSON.parse(await readFile(url,'utf8'));
const TOTAL=8,PASS=7,BUILDS=3;
let changed=0;
for(const l of course.lessons){
 const items=l.assessment.items;if(items.length>=TOTAL)continue;
 const template=items.find(q=>q.instruction)||items[0],used=new Set(items.map(q=>JSON.stringify(q.target??q.answer)));
 const fresh=list=>[...list.filter(x=>!used.has(JSON.stringify(x))),...list];// unused ones first, then repeats
 const words=fresh(l.content.wordIds||[]),sentences=fresh(l.content.sentences?.length?l.content.sentences:l.content.story?.sentences||[]);
 const letter=l.content.letters[1];
 let builds=items.filter(q=>q.constructed).length,w=0,s=0;const add=[];
 const item=(type,answer,constructed,target)=>({...JSON.parse(JSON.stringify(template)),id:`${l.id}-check-${items.length+add.length+1}`,type,answer,constructed,...(target!==undefined?{target}:{})});
 while(items.length+add.length<TOTAL){
  const needBuild=builds<BUILDS;
  if(needBuild&&words.length){const t=words[w++%words.length];add.push(item('BuildFromAudio',t,true,t));builds++;}
  else if(needBuild&&sentences.length){const t=sentences[s++%sentences.length];add.push(item('SentenceBuild',t,true,t));builds++;}
  else if(needBuild&&letter){add.push(item('ConstructCasePair',[letter.toUpperCase(),letter],true));builds++;}
  else if(words.length){const t=words[w++%words.length];add.push(item('ListenAndSelect',t,false,t));}
  else if(letter){add.push(item('LetterRecognition',letter.toUpperCase(),false));}
  else if(sentences.length){const t=sentences[s++%sentences.length];add.push(item('MeaningChoice',t,false,t));}
  else throw Error('No material for a check question in '+l.id);
 }
 items.push(...add);
 Object.assign(l.assessment,{scoredItems:TOTAL,minimumUnassistedCorrect:PASS,minimumPercent:80});
 // The IndependentCheck activity keeps a list of its item ids in some lessons.
 for(const a of l.activities)if(a.type==='IndependentCheck'&&Array.isArray(a.content?.itemIds))a.content.itemIds=items.map(q=>q.id);
 changed++;
}
await writeFile(url,JSON.stringify(course,null,2)+'\n');
console.log(`Checks extended to ${TOTAL} questions in ${changed} lessons.`);
