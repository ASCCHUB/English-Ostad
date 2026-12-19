// Adds three practice questions (who, what, where) to every story, asked right after the child reads it.
// They are different from the story's check questions, so the final check still tests something new.
// Run once: node scripts/add-story-practice.mjs, then npm run first-steps:build.
// Pashto and Urdu are drafts for native review (listed in docs/beginner-course-phase1/pashto-check-story-questions.md).
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url),cUrl=new URL('docs/beginner-course-phase1/curriculum.json',root),mUrl=new URL('docs/beginner-course-phase1/audio-manifest.json',root);
const course=JSON.parse(await readFile(cUrl,'utf8')),manifest=JSON.parse(await readFile(mUrl,'utf8'));
const review=()=>({status:'pending_review',english:{reviewer:null,signedAt:null},pashto:{reviewer:null,signedAt:null},phonics:{reviewer:null,signedAt:null}});
const hash=s=>createHash('sha1').update(s).digest('hex').slice(0,12);
const template=manifest.recordings.find(r=>r.language==='en-GB'&&r.kind==='speech');
function clip(text,language='en-GB'){
 let r=manifest.recordings.find(x=>x.language===language&&x.kind==='speech'&&x.text===text);
 if(!r){r={...JSON.parse(JSON.stringify(template)),id:`${language}-${hash('speech:'+text)}`,language,text,kind:'speech',recordingNotes:language==='ps-PK'?'Lower Dir Pashto, polite plural; calm, slow and warm.':'A friendly question to a child; clear and slow.'};
  for(const k of Object.keys(r))if(/file|alignment/i.test(k))r[k]=null;manifest.recordings.push(r);}
 return r.id;
}
// [question, answer, Pashto (check), Urdu (check)]
const PRACTICE={
 'L5-01':[['Who is happy?','Dad','څوک خوشحاله دی؟','کون خوش ہے؟'],['Who has a bag at the start?','Dad','په شروع کې چا سره بکس دی؟','شروع میں کس کے پاس بیگ ہے؟'],['What does Ali have at the end?','the bag','په اخر کې علي سره څه دي؟','آخر میں علی کے پاس کیا ہے؟']],
 'L5-02':[['Who has a pen?','Ali','چا سره قلم دی؟','کس کے پاس قلم ہے؟'],['Where do we go?','to school','موږ چرته ځو؟','ہم کہاں جاتے ہیں؟'],['Where do Ali and Ayesha sit?','at the desk','علي او عایشه چرته کېني؟','علی اور عائشہ کہاں بیٹھتے ہیں؟']],
 'L5-03':[['What does Ali like?','apples','علي څه خوښوي؟','علی کو کیا پسند ہے؟'],['Who has milk?','Ayesha','چا سره شیدې دي؟','کس کے پاس دودھ ہے؟'],['Who said, "Here you are."?','Ayesha','چا وویل: "دا واخلئ"؟','کس نے کہا: "یہ لیں"؟']],
 'L5-04':[['What is lost?','the ball','څه ورک دي؟','کیا گم ہے؟'],['Who has a box?','Ayesha','چا سره صندوق دی؟','کس کے پاس ڈبہ ہے؟'],['Is Ali sad at the start?','Yes','آیا علي په شروع کې خفه دی؟','کیا علی شروع میں اداس ہے؟']],
 'L5-05':[['What does Ali have?','milk','علي سره څه دي؟','علی کے پاس کیا ہے؟'],['Where does Ali go first?','to school','علي اول چرته ځي؟','علی پہلے کہاں جاتا ہے؟'],['Where does Ali go at the end?','home','علي په اخر کې چرته ځي؟','علی آخر میں کہاں جاتا ہے؟']],
 'L5-06':[['What does Ali have at the start?','a book','په شروع کې علي سره څه دي؟','شروع میں علی کے پاس کیا ہے؟'],['Who has a pen at the start?','Ayesha','په شروع کې چا سره قلم دی؟','شروع میں کس کے پاس قلم ہے؟'],['What did Ali say first?','A pen, please.','علي اول څه وویل؟','علی نے پہلے کیا کہا؟']],
 'L5-07':[['Where do we go?','to the park','موږ چرته ځو؟','ہم کہاں جاتے ہیں؟'],['What does Ali have?','bread','علي سره څه دي؟','علی کے پاس کیا ہے؟'],['What does Ali like?','apples','علي څه خوښوي؟','علی کو کیا پسند ہے؟']],
 'L5-08':[['Where do we go?','to the farm','موږ چرته ځو؟','ہم کہاں جاتے ہیں؟'],['What can swim?','the duck','څه لامبو وهلی شي؟','کون تیر سکتا ہے؟'],['Who has milk?','Dad','چا سره شیدې دي؟','کس کے پاس دودھ ہے؟']],
 'L5-09':[['Is the sun hot?','Yes','آیا لمر ګرم دی؟','کیا دھوپ گرم ہے؟'],['What does Ayesha have?','a hat','عایشه سره څه دي؟','عائشہ کے پاس کیا ہے؟'],['Where do we go at the end?','home','موږ په اخر کې چرته ځو؟','ہم آخر میں کہاں جاتے ہیں؟']],
 'L5-R1':[['Where does Ali go?','to the farm','علي چرته ځي؟','علی کہاں جاتا ہے؟'],['What does Ali see?','a goat and a sheep','علي څه ویني؟','علی کیا دیکھتا ہے؟'],['Who said, "Yes, I can."?','Ali','چا وویل: "هو، کولی شم"؟','کس نے کہا: "ہاں، میں کر سکتا ہوں"؟']],
 'L6-R4':[['Is it a hot day?','Yes','آیا ګرمه ورځ ده؟','کیا گرم دن ہے؟'],['Where do Ali and Ayesha play?','in the park','علي او عایشه چرته لوبې کوي؟','علی اور عائشہ کہاں کھیلتے ہیں؟'],['What is bright?','the moon','څه روښانه دي؟','کیا روشن ہے؟']]
};
const rows=[],urdu={};
for(const l of course.lessons){
 const spec=PRACTICE[l.id];if(!spec||!l.content.story)continue;
 l.content.story.practiceQuestions=spec.map(([question,answer,ps,ur])=>{rows.push([l.id,question,answer,ps,ur]);urdu[ps]=ur;return {question,questionAudioId:clip(question),answer,psQuestion:ps,psAudioId:clip(ps,'ps-PK'),psStatus:'check',urQuestion:ur,review:review()};});
 // The ReadAlong activity carries its own copy of the story.
 for(const a of l.activities)if(a.type==='ReadAlong'&&a.content?.story)a.content.story.practiceQuestions=l.content.story.practiceQuestions;
}
await writeFile(cUrl,JSON.stringify(course,null,2)+'\n');
await writeFile(mUrl,JSON.stringify(manifest,null,2)+'\n');
await writeFile(new URL('docs/beginner-course-phase1/pashto-check-story-questions.md',root),
`# Story practice questions: Pashto and Urdu to check\n\nEach story now has three practice questions after reading. The Pashto and Urdu are drafts.\n\n| Lesson | English question | Answer | Pashto (check) | Urdu (check) |\n|---|---|---|---|---|\n${rows.map(r=>`| ${r.join(' | ')} |`).join('\n')}\n`);
await writeFile(new URL('src/ustad/locales/storyQuestionsUr.js',root),`// Urdu drafts for the story practice questions, keyed by their Pashto help line (scripts/add-story-practice.mjs).\nexport const storyQuestionUrdu=${JSON.stringify(urdu,null,1)};\n`);
console.log(`Practice questions added: ${rows.length}`);
