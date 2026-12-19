import test from 'node:test';
import assert from 'node:assert/strict';
import {practiceWords,practiceSet} from './firstSteps/wordPractice.js';
import {lessons,words} from './firstSteps/tasks.js';

test('word practice uses only words from finished lessons, in a fresh mix each time',()=>{
 const mastered=Object.fromEntries(lessons.slice(0,40).map(l=>[l.id,{}]));
 const pool=practiceWords(mastered),allowed=new Set(lessons.slice(0,40).flatMap(l=>l.content.wordIds));
 assert.ok(pool.length>=10);assert.ok(pool.every(id=>allowed.has(id)));
 const a=practiceSet(pool,'one'),b=practiceSet(pool,'two');
 assert.equal(a.length,10);assert.notDeepEqual(a.map(q=>q.id),b.map(q=>q.id));
 for(const q of a){
  if(q.kind==='choose'){assert.equal(q.options.length,3);assert.ok(q.options.includes(q.id));}
  else{assert.equal(q.tokens.join(''),words[q.id].text);assert.equal(q.tiles.length,q.tokens.length+2);}
 }
 assert.deepEqual(practiceWords({}),[]);
});
