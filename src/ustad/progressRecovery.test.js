import test from 'node:test';
import assert from 'node:assert/strict';
import {freshProfile,validateSaved,recoverSaved,mergeSaved,mergeProfile} from './engine.js';
import {outlineLessons,freshCourse,salvageCourse,mergeCourses,validateCourse} from './firstSteps/state.js';

const finished=(ids,extra={})=>Object.fromEntries(ids.map(id=>{const l=outlineLessons.find(x=>x.id===id),checks=l.tasks.filter(t=>t.stage==='check').map(t=>t.id);return [id,{first:Object.fromEntries(checks.map(c=>[c,true])),taskCount:l.tasks.length,promptMode:'recorded_or_device',...extra}];}));
const ids=outlineLessons.slice(0,30).map(l=>l.id);

test('a save the strict check rejects keeps every learner and every finished lesson',()=>{
 const p={...freshProfile('Ali'),completed:['alphabet-A'],days:['2026-12-01'],
  // Written by another version: an unknown setting, a lesson count from an older course and a half-done lesson that no longer fits.
  adventure:{classIndex:0,avatar:'fox',somethingNew:true},
  firstSteps:{version:'first-steps-2026-12-19-v4',revision:40,startIndex:0,liveReader:false,resume:ids[5],placement:null,
   mastered:{...finished(ids.slice(0,20)),[ids[20]]:{first:{x:true},taskCount:3,promptMode:'recorded_or_device'},'L99-01':{first:{},taskCount:1,promptMode:'recorded_or_device'}},
   lessons:{[ids[21]]:{cursor:999,solved:[],first:{},tries:{},placed:[],dots:0,strokes:[],status:'active',round:0,history:[],listened:[],chosen:null,currentSolved:false}}}};
 const input={profiles:[p],active:0,language:'ps',goal:3};
 assert.throws(()=>validateSaved(input));
 const out=recoverSaved(input),ali=out.profiles[0];
 assert.equal(ali.name,'Ali');assert.deepEqual(ali.completed,['alphabet-A']);
 assert.equal(Object.keys(ali.firstSteps.mastered).length,21,'20 checked lessons and one restored; the unknown lesson is dropped');
 assert.equal(ali.firstSteps.mastered[ids[20]].restored,true);assert.ok(!ali.firstSteps.mastered['L99-01']);
 assert.equal(ali.firstSteps.resume,ids[5]);assert.deepEqual(ali.firstSteps.lessons,{});
 // What was recovered passes the strict check from now on, so it is saved normally.
 assert.deepEqual(validateSaved(JSON.parse(JSON.stringify(out))).profiles[0].firstSteps.mastered,ali.firstSteps.mastered);
});

test('a learner lost by an older version is found again in its recovery copy',()=>{
 const lost={...freshProfile('Ayesha'),firstSteps:{...freshCourse(),revision:12,mastered:finished(ids.slice(0,15))}};
 const empty={profiles:[freshProfile()],active:0,language:'ps',goal:3};
 const {saved,restored}=mergeSaved(empty,{profiles:[lost],active:0,language:'ps',goal:3});
 assert.deepEqual(restored,['Ayesha']);assert.equal(saved.profiles.length,1,'the empty starting learner is replaced');
 assert.equal(Object.keys(saved.profiles[0].firstSteps.mastered).length,15);
});

test('joining two copies of a learner never loses newer progress to older progress',()=>{
 const base=freshProfile('Ali');
 const phone={...base,completed:['a','b'],firstSteps:{...freshCourse(),revision:50,resume:ids[12],mastered:finished(ids.slice(0,12))}};
 const backup={...base,completed:['a','c'],firstSteps:{...freshCourse(),revision:10,resume:ids[3],mastered:finished(ids.slice(0,3))}};
 const m=mergeProfile(phone,backup);
 assert.deepEqual(m.completed.sort(),['a','b','c']);
 assert.equal(Object.keys(m.firstSteps.mastered).length,12);assert.equal(m.firstSteps.resume,ids[12],'the newer place to continue wins');
 const m2=mergeProfile(backup,phone);assert.equal(Object.keys(m2.firstSteps.mastered).length,12);assert.equal(m2.firstSteps.resume,ids[12],'whichever copy comes first');
 const c=mergeCourses({...freshCourse(),revision:5,mastered:finished([ids[0]])},{...freshCourse(),revision:6,mastered:finished([ids[1]])});
 assert.deepEqual(Object.keys(c.mastered).sort(),[ids[0],ids[1]].sort());assert.ok(c.revision>6);
});

test('a course update that changes lessons keeps the finished lessons that still exist',()=>{
 const old={version:'first-steps-2026-10-27-v2',revision:3,startIndex:0,liveReader:false,lessons:{},resume:null,placement:null,mastered:finished(ids.slice(0,8),{taskCount:12})};
 const out=salvageCourse(old);assert.equal(Object.keys(out.mastered).length,8);assert.doesNotThrow(()=>validateCourse(JSON.parse(JSON.stringify(out))));
 assert.deepEqual(salvageCourse('not a save'),freshCourse());
});
