// Level 6 "More sounds, longer words" (added 2026-12-16 at the owner's request).
// Level 5 ends with short decodable stories, but 50 sound patterns are not enough to read real children's books.
// Level 6 finishes the core phonics before the grammar classes: ay, ea, igh, ew, u_e, or, er/ir/ur, ow, ou, oi/oy,
// aw, wh, ph, soft c and g, the -ed ending, -ing words and two-part words, then a final story.
// Lessons copy the current Level 3 spelling lesson (L3-11) and the Level 5 final story (L5-R1), so every activity
// type is one the app already plays. Segments are written out by hand for every new word (no guessing).
// New sounds reuse an existing sound recording where the sound is the same (ay = ai, wh = w, ph = f, ...).
// All new Pashto is marked psStatus:'check' and listed in docs/beginner-course-phase1/pashto-check-level-6.md.
// Usage: node scripts/add-level-6.mjs   (refuses to run twice)   then   npm run first-steps:build
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url),cUrl=new URL('docs/beginner-course-phase1/curriculum.json',root),mUrl=new URL('docs/beginner-course-phase1/audio-manifest.json',root);
const course=JSON.parse(await readFile(cUrl,'utf8')),manifest=JSON.parse(await readFile(mUrl,'utf8'));
const MARK='2026-12-16-level-6';
if(course.enrichmentLevel6?.id===MARK||course.levels.some(l=>l.number===6)){console.log('Level 6 is already in the curriculum.');process.exit(0);}
const review=()=>({status:'pending_review',english:{reviewer:null,signedAt:null},pashto:{reviewer:null,signedAt:null},phonics:{reviewer:null,signedAt:null}});
const hash=s=>createHash('sha1').update(s).digest('hex').slice(0,12);
const copy=o=>JSON.parse(JSON.stringify(o));
function clip(text,{language='en-GB',kind='speech',notes='',cue=null}={}){
 let r=manifest.recordings.find(x=>x.language===language&&x.kind===kind&&x.text===text);
 if(!r){r={id:`${language}-${hash(kind+':'+text)}`,language,text,kind,recordingNotes:notes||(language==='ps-PK'?'Lower Dir Pashto, polite plural; calm, slow and warm.':'Clear, warm, unhurried.'),file:null,alignmentFile:null,recordingStatus:'pending_recording',review:review(),...(cue?{artistCue:cue}:{})};manifest.recordings.push(r);}
 return r.id;
}
const toCheck=[],checkPs=(where,en,ps)=>{toCheck.push({where,en,ps});return ps;};
const promoted=new Set();
const lexicon=new Map(course.lexicon.map(w=>[w.id,w])),gpcs=new Map(course.graphemePhonemeCorrespondences.map(g=>[g.id,g]));
const lessonsById=new Map(course.lessons.map(l=>[l.id,l]));
// ---------- New sound patterns ----------
// [id, spelling, ipa, first lesson, notes, same sound as (reuse its recording) or artist cue for a new recording]
const NEW_GPCS=[
 ['ay','ay','/eɪ/','L6-01','The same sound as ai in rain; ay usually comes at the end of a word.',{same:'ai'}],
 ['ea','ea','/iː/','L6-02','The same sound as ee in see.',{same:'ee'}],
 ['igh','igh','/aɪ/','L6-03','Three letters, one sound: the same sound as i_e in kite.',{cue:'igh as in night.'}],
 ['ew','ew','/uː/','L6-04','The same sound as oo in moon.',{same:'oo-long'}],
 ['u_e','u_e','/uː/','L6-05','Split digraph: the same sound as oo in moon (some speakers say /juː/ in cube); e is not sounded.',{same:'oo-long'}],
 ['or','or','/ɔːr/','L6-06','Rhotic model: the r is sounded (fork, corn).',{cue:'or as in fork, with the r sounded.'}],
 ['er','er','/ɜːr/','L6-07','Stressed er, as in her; rhotic, the r is sounded.',{cue:'er as in her, with the r sounded.'}],
 ['ir','ir','/ɜːr/','L6-07','The same sound as er in her.',{same:'er'}],
 ['ur','ur','/ɜːr/','L6-07','The same sound as er in her.',{same:'er'}],
 ['ow','ow','/aʊ/','L6-08','ow as in cow. (ow in snow is taught later.)',{cue:'ow as in cow.'}],
 ['ou','ou','/aʊ/','L6-09','The same sound as ow in cow.',{same:'ow'}],
 ['oi','oi','/ɔɪ/','L6-10','oi in the middle of a word, as in coin.',{cue:'oi as in coin.'}],
 ['oy','oy','/ɔɪ/','L6-10','The same sound as oi; oy usually comes at the end of a word.',{same:'oi'}],
 ['aw','aw','/ɔː/','L6-11','aw as in saw.',{cue:'aw as in saw.'}],
 ['wh','wh','/w/','L6-12','wh says w in the chosen model.',{same:'w'}],
 ['ph','ph','/f/','L6-12','ph says f.',{same:'f'}],
 ['c-soft','c','/s/','L6-13','c before e or i says s (face, city).',{same:'s'}],
 ['g-soft','g','/dʒ/','L6-13','g before e or i often says j (cage, gem).',{same:'j'}],
 ['ed','ed','/t/ /d/ /ɪd/','L6-14','Past ending: /t/ after p, k (jumped), /d/ after most sounds (played), /ɪd/ after t or d (landed).',{cue:'ed in jumped, played and landed: three ways to say it.'}]
];
for(const [id,spelling,ipa,introducedAt,notes,src] of NEW_GPCS){
 const recordingId=src.same?gpcs.get(src.same).recordingId:clip(ipa,{kind:'pure_phoneme',notes:'Record pure sounds.',cue:src.cue});
 const g={id,spelling,ipa,introducedAt,recordingId,notes,review:review()};course.graphemePhonemeCorrespondences.push(g);gpcs.set(id,g);
}
// ---------- Words (segments written out) ----------
const S=s=>s.split('-').map(x=>x==='c*'?'c-soft':x==='g*'?'g-soft':x==='oo'?'oo-long':x);
const SEG={
 day:'d-ay',play:'p-l-ay',say:'s-ay',way:'w-ay',stay:'s-t-ay',tray:'t-r-ay',
 sea:'s-ea',tea:'t-ea',eat:'ea-t',read:'r-ea-d',meat:'m-ea-t',leaf:'l-ea-f',met:'m-e-t',
 night:'n-igh-t',light:'l-igh-t',high:'h-igh',right:'r-igh-t',bright:'b-r-igh-t',tight:'t-igh-t',lit:'l-i-t',
 new:'n-ew',chew:'ch-ew',grew:'g-r-ew',flew:'f-l-ew',blew:'b-l-ew',drew:'d-r-ew',
 cube:'c-u_e-b',tube:'t-u_e-b',flute:'f-l-u_e-t',rule:'r-u_e-l',
 fork:'f-or-k',corn:'c-or-n',sport:'s-p-or-t',storm:'s-t-or-m',short:'sh-or-t',torch:'t-or-ch',for:'f-or',or:'or',shot:'sh-o-t',
 her:'h-er',fern:'f-er-n',girl:'g-ir-l',bird:'b-ir-d',first:'f-ir-s-t',shirt:'sh-ir-t',burn:'b-ur-n',turn:'t-ur-n',hurt:'h-ur-t',hut:'h-u-t',
 cow:'c-ow',now:'n-ow',how:'h-ow',down:'d-ow-n',town:'t-ow-n',owl:'ow-l',
 out:'ou-t',loud:'l-ou-d',cloud:'c-l-ou-d',shout:'sh-ou-t',mouth:'m-ou-th',round:'r-ou-n-d',
 coin:'c-oi-n',oil:'oi-l',boil:'b-oi-l',point:'p-oi-n-t',boy:'b-oy',toy:'t-oy',joy:'j-oy',
 saw:'s-aw',paw:'p-aw',draw:'d-r-aw',straw:'s-t-r-aw',yawn:'y-aw-n',claw:'c-l-aw',
 when:'wh-e-n',which:'wh-i-ch',whip:'wh-i-p',wheel:'wh-ee-l',phone:'ph-o_e-n',graph:'g-r-a-ph',dolphin:'d-o-l-ph-i-n',
 ice:'i_e-c*',face:'f-a_e-c*',race:'r-a_e-c*',nice:'n-i_e-c*',mice:'m-i_e-c*',cage:'c-a_e-g*',page:'p-a_e-g*',gem:'g*-e-m',
 jumped:'j-u-m-p-ed',helped:'h-e-l-p-ed',played:'p-l-ay-ed',rained:'r-ai-n-ed',landed:'l-a-n-d-ed',melted:'m-e-l-t-ed',
 jumping:'j-u-m-p-i-ng',playing:'p-l-ay-i-ng',reading:'r-ea-d-i-ng',eating:'ea-t-i-ng',sleeping:'s-l-ee-p-i-ng',singing:'s-i-ng-i-ng',
 sunset:'s-u-n-s-e-t',picnic:'p-i-c-n-i-c',bedroom:'b-e-d-r-oo-m',windmill:'w-i-n-d-m-i-ll',popcorn:'p-o-p-c-or-n',laptop:'l-a-p-t-o-p',end:'e-n-d'
};
// Pashto meanings (drafts, marked check) where the app's word list has none.
const appWords=Object.fromEntries((await import(new URL('src/ustad/content.js',root))).words.map(w=>[w.en.toLowerCase(),w.ps]));
const PS={day:'ورځ',play:'لوبه کول',say:'ویل',way:'لار',stay:'پاتې کېدل',tray:'پتنوس',sea:'سمندر',tea:'چای',eat:'خوړل',read:'لوستل',meat:'غوښه',leaf:'پاڼه',
 night:'شپه',light:'رڼا',high:'لوړ',right:'سم',bright:'روښانه',tight:'ټینګ',new:'نوی',chew:'ژوول',grew:'لوی شو',flew:'والوت',blew:'پو یې کړ',drew:'انځور یې کړ',
 cube:'مکعب',tube:'نل',flute:'شپېلۍ',rule:'قانون',fork:'کانټه',corn:'جوار',sport:'لوبه (سپورټ)',storm:'توپان',short:'لنډ',torch:'ټارچ',
 her:'هغې',fern:'سرخس (بوټی)',girl:'نجلۍ',bird:'مرغۍ',first:'اول',shirt:'کمیس',burn:'سوځېدل',turn:'وار',hurt:'درد کول',
 cow:'غوا',now:'اوس',how:'څنګه',down:'ښکته',town:'ښار',owl:'ګونګ',out:'بهر',loud:'په لوړ اواز',cloud:'ورېځ',shout:'چیغه وهل',mouth:'خوله',round:'ګرد',
 coin:'سکه',oil:'تېل',boil:'اېشول',point:'اشاره کول',boy:'هلک',toy:'لوبونی',joy:'خوښي',saw:'ولیدل',paw:'د ځناور پنجه',draw:'انځور کښل',straw:'د څښلو نل',yawn:'اسوېلی',claw:'منګولې',
 when:'کله',which:'کوم',whip:'قمچینه',wheel:'څرخ',phone:'ټیلیفون',graph:'ګراف',dolphin:'دولفین',ice:'یخ',face:'مخ',race:'منډه',nice:'ښه',mice:'موږکان',cage:'پنجره',page:'مخ (د کتاب)',gem:'قیمتي ډبره',
 jumped:'ټوپ یې کړ',helped:'مرسته یې وکړه',played:'لوبه یې وکړه',rained:'باران وشو',landed:'کښته شو',melted:'ویلې شو',
 jumping:'ټوپونه وهل',playing:'لوبې کول',reading:'لوستل',eating:'خوړل',sleeping:'ویده کېدل',singing:'سندرې ویل',
 sunset:'لمر لوېده',picnic:'مېله',bedroom:'د خوب کوټه',windmill:'بادي ژرنده',popcorn:'پاپ کارن',laptop:'لپ ټاپ'};
function addMeaning(w){if(w.psMeaning)return;if(appWords[w.id]){w.psMeaning=appWords[w.id];w.psMeaningSource='app_vocabulary';}else if(PS[w.id]){w.psMeaning=checkPs(`Word meaning: ${w.id}`,w.id,PS[w.id]);w.psMeaningSource='new';w.psStatus='check';}}
function word(id,{oral=false}={}){
 if(SEG[id]){
  const segments=S(SEG[id]);for(const s of segments)if(!gpcs.has(s))throw Error(`${id}: unknown sound pattern ${s}`);
  if(!segments.some(s=>s.includes('_'))&&segments.map(s=>gpcs.get(s).spelling).join('')!==id)throw Error(`${id}: segments do not spell the word`);
  if(!lexicon.has(id))lexicon.set(id,{id,text:id,introducedAt:null,category:'decodable',segments,notes:'',audioId:clip(id),review:review()});
  const w=lexicon.get(id);if(w.category==='oral_picture'){Object.assign(w,{category:'decodable',segments,notes:''});promoted.add(id);}
  addMeaning(w);return id;
 }
 const w=lexicon.get(id);
 if(!w)throw Error(`${id} is not in the word list and has no segments in SEG`);
 if(w.category==='oral_picture'&&!oral)throw Error(`${id} is a picture word; give it segments in SEG to read it`);
 return id;
}
const sentenceWords=s=>(s.match(/[A-Za-z]+/g)||[]).map(t=>t.toLowerCase());
const readSentence=s=>{for(const t of sentenceWords(s))word(t);clip(s,{notes:'Read naturally, as a short phrase or sentence, not word by word.'});return s;};
// ---------- Lessons ----------
const P3=lessonsById.get('L3-11'),P3R=lessonsById.get('L3-R2'),P5=lessonsById.get('L5-R1');
const keep=(l,type)=>l.activities.find(a=>a.type===type);
const act=(lessonId,list)=>list.filter(Boolean).map((a,i)=>({...a,id:`${lessonId}-a${i+1}`,englishAudioIds:[],review:review()}));
const checkItem=(base,lessonId,i,type,target,answer,constructed=false)=>({...copy(base),id:`${lessonId}-check-${i+1}`,type,target,answer,constructed});
const split=s=>(s||'').split(' ').filter(Boolean);
const L6=[
 {id:'L6-01',gpc:['ay'],title:'Spell: ay',titlePs:'ay لکه day',words:'day play say way stay tray',phrases:['we play in the sun','a cake on a tray']},
 {id:'L6-02',gpc:['ea'],title:'Spell: ea',titlePs:'ea لکه sea',words:'sea tea eat read meat leaf',pics:'sea tea meat leaf',phrases:['I eat meat','tea in a cup'],pairs:'met/meat'},
 {id:'L6-03',gpc:['igh'],title:'Spell: igh',titlePs:'igh لکه night',words:'night light high right bright tight',pics:'moon star',phrases:['a light at night','the moon is bright'],pairs:'lit/light'},
 {id:'L6-04',gpc:['ew'],title:'Spell: ew',titlePs:'ew لکه new',words:'new chew grew flew blew drew',phrases:['I have a new book','the kite flew up']},
 {id:'L6-05',gpc:['u_e'],title:'Spell: u_e',titlePs:'u_e لکه cube',words:'cube tube flute rule',phrases:['a red cube','a cube in a tube']},
 {id:'L6-R1',review:true,title:'Review: long vowel sounds',titlePs:'تکرار: اوږده اوازونه',goal:'Read and spell ay, ea, igh, ew and u_e words.',words:'day sea night new cube',phrases:['we play in the sun','a light at night','I have a new book']},
 {id:'L6-06',gpc:['or'],title:'Spell: or',titlePs:'or لکه fork',words:'fork corn sport storm short torch',pics:'corn horse storm',phrases:['a fork on a plate','a short storm'],pairs:'shot/short'},
 {id:'L6-07',gpc:['er','ir','ur'],title:'Spell: er, ir, ur',titlePs:'er، ir، ur لکه bird',words:'her girl bird first shirt burn turn hurt',pics:'bird shirt',phrases:['the girl has a red shirt','a bird in a tree','it is her turn'],pairs:'hut/hurt'},
 {id:'L6-08',gpc:['ow'],title:'Spell: ow',titlePs:'ow لکه cow',words:'cow now how down town owl',pics:'cow house',phrases:['a cow in the town','sit down now']},
 {id:'L6-09',gpc:['ou'],title:'Spell: ou',titlePs:'ou لکه cloud',words:'out loud cloud shout mouth round',pics:'cloud mouth house',phrases:['a big cloud','shout out loud']},
 {id:'L6-10',gpc:['oi','oy'],title:'Spell: oi, oy',titlePs:'oi او oy لکه coin او boy',words:'coin oil boil point boy toy joy',phrases:['a toy for the boy','a coin in my hand']},
 {id:'L6-11',gpc:['aw'],title:'Spell: aw',titlePs:'aw لکه saw',words:'saw paw draw straw yawn claw',phrases:['I saw a cat','draw a big cat']},
 {id:'L6-R2',review:true,title:'Review: vowels with r, ow, ou, oi and aw',titlePs:'تکرار: نور اوازونه',goal:'Read and spell or, er, ir, ur, ow, ou, oi, oy and aw words.',words:'fork girl cow cloud coin saw',phrases:['a fork on a plate','a cow in the town','a toy for the boy']},
 {id:'L6-12',gpc:['wh','ph'],title:'Spell: wh, ph',titlePs:'wh او ph لکه when او phone',words:'when which whip wheel phone graph dolphin',pics:'phone elephant',phrases:['which is my phone?','a wheel on a bus']},
 {id:'L6-13',gpc:['c-soft','g-soft'],title:'Soft c and soft g',titlePs:'نرم c او نرم g',words:'ice face race nice mice cage page gem',pics:'ice',phrases:['a nice face','mice in a cage']},
 {id:'L6-R3',review:true,title:'Review: new consonant spellings',titlePs:'تکرار: نوي ټکي',goal:'Read and spell wh, ph, soft c and soft g words.',words:'when phone dolphin face cage',phrases:['which is my phone?','mice in a cage']},
 {id:'L6-14',gpc:['ed'],title:'Past: -ed',titlePs:'تېر وخت: ed-',goal:'Read and spell words that end in -ed, and hear its three sounds.',words:'jumped helped played rained landed melted',phrases:['I jumped up','Dad helped me','it rained']},
 {id:'L6-15',title:'Add -ing',titlePs:'ing- زیاتول',goal:'Read and spell words that end in -ing.',words:'jumping playing reading eating sleeping singing',phrases:['Ali is jumping','Ayesha is reading','we are singing']},
 {id:'L6-16',title:'Two-part words',titlePs:'دوه برخیز لفظونه',goal:'Read longer words in two parts: sun + set = sunset.',words:'sunset picnic bedroom windmill popcorn laptop',phrases:['a picnic at sunset','popcorn in a dish']}
];
function phonicsLesson(spec){
 const l=copy(spec.review?P3R:P3),proto=l;
 l.id=spec.id;l.level=6;l.title=spec.title;l.titlePs=checkPs(`${spec.id} lesson title`,spec.title,spec.titlePs);
 l.goal=spec.goal||`Read and spell the ${spec.gpc.join(', ')} word set using its taught sound pattern.`;l.objectives=[l.goal];l.review=review();
 const words=split(spec.words).map(w=>word(w)),pics=split(spec.pics).map(w=>word(w,{oral:true})),pairs=split(spec.pairs).map(p=>p.split('/').map(w=>word(w))),phrases=spec.phrases.map(readSentence);
 l.content={letters:[],newGpcIds:spec.gpc||[],wordIds:words,trickyWordIds:[],sentences:phrases,story:null,dialogue:[],reviewOf:[],...(pics.length?{pictureWordIds:pics}:{})};
 const g=keep(P3,'GuidedListen'),tb=keep(P3,'TileBuilder'),ml=keep(P3,'MissingLetter'),cel=keep(proto,'Celebration');
 l.activities=act(l.id,[
  {...copy(keep(proto,'CharacterExample')),content:{englishText:words[0],newGpcIds:l.content.newGpcIds,focus:spec.review?'Review':null}},
  pics.length&&{...copy(keep(P3,'PictureWords')),content:{wordIds:pics,printLabelsOnlyWhenDecodable:true}},
  {...copy(g),content:{...copy(g.content),wordIds:words,newGpcIds:l.content.newGpcIds,trickyParts:[]}},
  !spec.review&&{...copy(keep(P3,'BlendWord')),content:{wordIds:words}},
  pairs.length&&{...copy(keep(P3,'SoundContrast')),content:{pairs}},
  {...copy(tb),content:{...copy(tb.content),wordIds:words}},
  {...copy(ml),content:{...copy(ml.content),wordIds:words}},
  {...copy(keep(P3,'ReadAlong')),content:{sentences:phrases}},
  {...copy(keep(P3,'SentenceBuild')),content:{sentences:phrases}},
  {...copy(keep(proto,'IndependentCheck')),content:{assessmentId:`${l.id}-check`}},
  {...copy(cel),content:{...copy(cel.content),enEditorialGoal:l.goal,englishPracticeTarget:phrases[0]}}]);
 const base=P3.assessment.items[0],w=i=>words[i%words.length];
 l.assessment={...copy(P3.assessment),items:[checkItem(base,l.id,0,'ListenAndSelect',w(0),w(0)),checkItem(base,l.id,1,'BuildFromAudio',w(1),w(1),true),checkItem(base,l.id,2,'ListenAndSelect',w(2),w(2)),checkItem(base,l.id,3,'BuildFromAudio',w(3),w(3),true),checkItem(base,l.id,4,'SentenceBuild',phrases[0],phrases[0],true)]};
 l.achievement={...copy(P3.achievement),enEditorialGoal:l.goal};
 l.durationMinutes={minimum:8,maximum:10};
 return l;
}
// Final story: the new sounds in a story, read alone, with questions and a sentence to build.
const STORY={id:'L6-R4',title:'Level 6 review: A day in the park',titlePs:'تکرار: په باغ کې یوه ورځ',goal:'Read a story with the new sounds on your own, answer questions and build a sentence about it.',
 sentences:['It is a hot day.','Ali and Ayesha play in the park.','Ayesha has a kite.','The kite flew up high.','Then it is night.','The moon is bright.','We go home and eat.'],
 questions:[['What does Ayesha have?','a kite','عایشه سره څه دي؟'],['Where did the kite go?','up high','پتنګ چرته لاړ؟'],['Is it day or night at the end?','night','په اخر کې ورځ ده که شپه؟']]};
function storyLesson(spec){
 const l=copy(P5);l.id=spec.id;l.level=6;l.title=spec.title;l.titlePs=checkPs(`${spec.id} lesson title`,spec.title,spec.titlePs);l.goal=spec.goal;l.objectives=[spec.goal];l.review=review();
 const sentences=spec.sentences.map(readSentence);
 const story={id:`${spec.id}-story`,title:spec.title,sentences,illustrations:sentences.map((s,i)=>({id:`${spec.id}-scene-${i+1}`,brief:s,asset:null})),
  questions:spec.questions.map(([question,answer,ps])=>{sentenceWords(question).concat(sentenceWords(answer)).forEach(t=>word(t));return {questionEditorialOnly:question,question,questionAudioId:clip(question,{notes:'A friendly question to a child; clear and slow.'}),answer,childQuestionLanguage:'en-GB',psHelpQuestion:true,psQuestion:checkPs(`${spec.id} story question`,question,ps),psAudioId:clip(ps,{language:'ps-PK'}),psStatus:'check',review:review()};})};
 // The words to build are the story's new-sound words.
 l.content={letters:[],newGpcIds:[],wordIds:['day','flew','high','night','bright'],trickyWordIds:[],sentences:[],story,dialogue:[],reviewOf:[]};
 l.activities=act(l.id,P5.activities.map(a=>{const b=copy(a);if(b.type==='ReadAlong')b.content.story=copy(story);if(b.type==='StorySequence')b.content.storyId=story.id;if(b.type==='CharacterExample')b.content.englishText=sentences[0];if(b.type==='IndependentCheck')b.content={...b.content,assessmentId:`${l.id}-check`};if(b.type==='Celebration')b.content={...b.content,enEditorialGoal:l.goal,englishPracticeTarget:sentences[0]};return b;}));
 const base=P5.assessment.items[0],last=sentences.at(-1);
 const items=story.questions.map((q,i)=>({...copy(base),id:`${l.id}-check-${i+1}`,type:'LiteralMeaning',question:q.question,questionAudioId:q.questionAudioId,psQuestion:q.psQuestion,psAudioId:q.psAudioId,answer:q.answer,constructed:false}));
 items.push({...copy(P5.assessment.items.find(x=>x.type==='SentenceBuild')),id:`${l.id}-check-4`,scene:last,answer:last});
 items.push({...copy(P5.assessment.items.find(x=>x.type==='StorySequence')),id:`${l.id}-check-5`,answer:sentences.slice(0,3)});
 l.assessment={...copy(P5.assessment),items};
 l.achievement={...copy(P5.achievement),enEditorialGoal:l.goal};
 l.durationMinutes={minimum:8,maximum:10};
 return l;
}
const level6=[...L6.map(phonicsLesson),storyLesson(STORY)];
const UNITS=[['Long vowel sounds',['L6-01','L6-02','L6-03','L6-04','L6-05','L6-R1']],['Vowels with r, ow, ou, oi and aw',['L6-06','L6-07','L6-08','L6-09','L6-10','L6-11','L6-R2']],['New consonant spellings',['L6-12','L6-13','L6-R3']],['Endings, longer words and a story',['L6-14','L6-15','L6-16','L6-R4']]];
const byId=new Map(level6.map(l=>[l.id,l]));
const units=UNITS.map(([title,ids],i)=>{const id=`L6-U${i+1}`;ids.forEach(x=>byId.get(x).unit=id);return {id,title,lessonIds:ids};});
const ordered=units.flatMap(u=>u.lessonIds.map(x=>byId.get(x)));
course.levels.push({id:'level-6',number:6,title:'More sounds, longer words',objectives:ordered.map(l=>l.goal),units});
const prev=course.lessons.at(-1);
course.lessons=[...course.lessons,...ordered];
ordered.forEach((l,i)=>{l.prerequisiteLessonIds=[i?ordered[i-1].id:prev.id];});
// A new word is introduced in the first lesson that lists it or reads it.
const read=l=>[...l.content.sentences,...(l.content.story?.sentences||[]),...(l.content.story?.questions||[]).flatMap(q=>[q.question,String(q.answer)])].flatMap(sentenceWords).concat(l.activities.flatMap(a=>a.content?.pairs?.flat()||[]));
// Picture words first seen in Level 1 (cow, leaf) are read for the first time in Level 6.
for(const w of lexicon.values()){
 if(w.introducedAt&&!promoted.has(w.id))continue;
 const first=ordered.find(l=>l.content.wordIds.includes(w.id)||read(l).includes(w.id));
 if(first)w.introducedAt=first.id;
}
course.lexicon=[...lexicon.values()];
course.enrichmentLevel6={id:MARK,requestedBy:'project owner',date:'2026-12-16',pendingReview:['Every Pashto line marked psStatus:check (see docs/beginner-course-phase1/pashto-check-level-6.md)','New English words, phrases, the story and its questions','New sound recordings (igh, or, er, ow, oi, aw, ed) and every new word and sentence clip']};
manifest.recordingCount=manifest.recordings.length;
await writeFile(cUrl,JSON.stringify(course,null,2)+'\n');await writeFile(mUrl,JSON.stringify(manifest,null,2)+'\n');
const md=['# New Pashto for review — Level 6','','Every line below is new and is marked `check`. Correct the Pashto on the right; the English is what it should mean.','','| Where | English | Pashto (check) |','|---|---|---|',...toCheck.map(x=>`| ${x.where} | ${x.en} | ${x.ps} |`),''];
await writeFile(new URL('docs/beginner-course-phase1/pashto-check-level-6.md',root),md.join('\n'));
console.log(`Level 6: ${ordered.length} lessons, ${NEW_GPCS.length} new sound patterns. Words: ${course.lexicon.length}. Audio entries: ${manifest.recordings.length}. Pashto to check: ${toCheck.length}.`);
