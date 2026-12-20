import test from 'node:test';
import assert from 'node:assert/strict';
import {assessmentSkills,assessmentQuestions,assessmentQuestion,instructionFor,assessmentOptions,startAssessment,skipAssessment,submitAssessment,validateAssessment,assessmentRecommendation,assessmentPlacement,askedQuestions,MAX_ASSESSMENT_QUESTIONS} from './startingAssessment.js';
import {freshCourse,validateCourse,outlineLessons,isUnlocked,skippedByTest,setStartingLesson} from './firstSteps/state.js';
import {wordPhoto} from './wordPhotos.js';
import course from './firstSteps/course.json' with {type:'json'};
const date='2026-12-20T07:00:00.000Z';
const firstOfGroup=id=>course.levels.flatMap(l=>l.units).find(u=>u.id===id).lessonIds[0];
const rungOf=q=>assessmentSkills.findIndex(s=>s.questions.includes(q));
// A child who knows every skill below `ability` and nothing from there up.
function run(ability,seed='seed-'+ability,avoid=[]){let s=startAssessment(date,{seed,avoid});while(s.status==='active'){const q=assessmentQuestion(s);s=submitAssessment(s,rungOf(q)<ability?q.answer:'',date);}return s;}

test('every question works for a young child: English and Pashto instruction, tap to answer, pictures that exist',()=>{
 for(const q of assessmentQuestions){
  const ins=instructionFor(q);assert.ok(ins.en&&ins.ps,q.id);
  if(q.picture)assert.ok(wordPhoto(q.picture),`${q.id}: picture ${q.picture}`);
  if(['onset','hear'].includes(q.kind))assert.ok(q.word,`${q.id} speaks its word`);
  if(['story','read'].includes(q.kind))assert.ok(q.passage&&q.question&&q.questionPs,q.id);
  if(['sentence','story'].includes(q.kind))for(const o of q.options)assert.ok(wordPhoto(o),`${q.id}: picture answer ${o}`);
  assert.equal(q.options.length,3,q.id);assert.equal(new Set(q.options).size,3,q.id);assert.equal(q.options.filter(o=>o===q.answer).length,1,q.id);
 }
});
test('the bank covers all 10 levels with enough questions to vary, and letter SOUNDS are tested',()=>{
 for(const s of assessmentSkills)assert.ok(s.questions.length>=6,`${s.id} has ${s.questions.length}`);
 assert.ok(assessmentQuestions.length>=300);
 assert.deepEqual([...new Set(assessmentSkills.map(s=>firstOfGroup(s.startGroup).split('-')[0]))],['L1','L2','L3','L4','L5','L6','L7','L8','L10']);
 assert.ok(assessmentSkills.slice(0,3).flatMap(s=>s.questions).every(q=>q.kind==='onset'&&q.word.startsWith(q.answer)));
 const positions=new Set(assessmentQuestions.map(q=>assessmentOptions(q,'learner-1').indexOf(q.answer)));assert.equal(positions.size,3);
});
test('it adapts: long enough to judge, and each child lands at their level, from Lesson 1 to Level 10',()=>{
 let last=-1;
 for(let ability=0;ability<=assessmentSkills.length;ability++){
  const s=run(ability),r=assessmentRecommendation(s);
  assert.equal(s.status,'completed');assert.ok(s.answers.length<=MAX_ASSESSMENT_QUESTIONS&&s.answers.length>=(ability?14:9),`ability ${ability}: ${s.answers.length} questions`);
  const expected=ability?firstOfGroup(assessmentSkills[ability-1].startGroup):'L1-01';
  assert.equal(r.lessonId,expected,`ability ${ability}`);assert.ok(r.startIndex>=last);last=r.startIndex;
 }
 assert.equal(assessmentRecommendation(run(assessmentSkills.length)).level,10);
 assert.equal(assessmentRecommendation(run(0)).band,'new');assert.equal(assessmentRecommendation(run(12)).band,'advanced');
});
test('questions differ each time, and a retake avoids the questions seen last time',()=>{
 const a=askedQuestions(run(8,'one')),b=askedQuestions(run(8,'two'));assert.notDeepEqual(a,b);
 const again=askedQuestions(run(8,'three',a));assert.equal(again.filter(id=>a.includes(id)).length,0);
});
test('a slip does not decide: two answers out of three settle each skill',()=>{
 // Right, wrong, right on the first skill still passes it.
 let s=startAssessment(date,{seed:'slip'}),n=0;
 while(s.status==='active'){const q=assessmentQuestion(s);s=submitAssessment(s,n===1?'':q.answer,date);n++;}
 assert.ok(assessmentRecommendation(s).strengths.includes(assessmentSkills[3].id));
});
test('strengths and things to practise are reported',()=>{
 const r=assessmentRecommendation(run(7));
 assert.ok(r.strengths.includes('digraphs'));assert.ok(r.practise.includes('longer-words'));assert.ok(r.answered<=MAX_ASSESSMENT_QUESTIONS);
});
test('lessons before the start are open and "skipped by test", never completed; a retake keeps finished lessons',()=>{
 const s=run(6),r=assessmentRecommendation(s);
 const progress=validateCourse({...freshCourse(),revision:1,startIndex:r.startIndex,resume:r.lessonId,placement:assessmentPlacement(s)});
 assert.equal(Object.keys(progress.mastered).length,0);
 for(let i=0;i<r.startIndex;i++){assert.ok(isUnlocked(progress,i));assert.ok(skippedByTest(progress,i));}
 assert.equal(skippedByTest(progress,r.startIndex),false);
 const moved=validateCourse(setStartingLesson(progress,10,date));assert.equal(moved.startIndex,10);assert.equal(moved.placement.assessment.status,'completed');
});
test('saved checks validate; skipping starts at Lesson 1; older results become a fresh check and keep the starting lesson',()=>{
 const s=run(5);assert.deepEqual(validateAssessment(JSON.parse(JSON.stringify(s))),s);
 assert.throws(()=>validateAssessment({...s,answers:[...s.answers,'x']}));
 assert.equal(assessmentRecommendation(skipAssessment(date)).startIndex,0);
 assert.equal(validateAssessment({version:'starting-check-2',status:'completed',answers:['a'],startedAt:date,completedAt:date}).status,'intro');
 assert.throws(()=>submitAssessment(startAssessment(date),'not an option'));
 const old=validateCourse({...freshCourse(),revision:2,startIndex:40,resume:outlineLessons[40].id,placement:{source:'starting-check',level:outlineLessons[40].level,date,assessment:{version:'starting-check-2',status:'completed',answers:[]}}});
 assert.equal(old.startIndex,40);assert.equal(old.placement.source,'parent');
});
