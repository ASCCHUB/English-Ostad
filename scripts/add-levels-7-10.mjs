// Adds Levels 7 to 10 (20 lessons each) after Level 6, in the same lesson shapes as Levels 3 to 6:
//  Level 7  More spellings and tricky words: new spellings for known sounds (snow, fly, happy, pie, toe, blue,
//           head, hair, ear, more, knee, write, catch, bridge), tricky words (they, was, one ...), -ly and longer words.
//  Level 8  Sentences and short paragraphs: past and present, was and were, questions with why, when and how,
//           describing, and, but, because, then and next, and short paragraph stories.
//  Level 9  Everyday topics: family, body, clothes, food, weather, school, home, animals, days and places,
//           with about 10 new words each, and short dialogues.
//  Level 10 Longer reading and writing: three stories in three parts, writing about yourself, and a final reading test.
// Every sentence uses only words and sounds taught by then (npm run course:audit checks this).
// Every Pashto and Urdu line is a draft marked "check" (docs/beginner-course-phase1/pashto-check-levels-7-10.md).
// Run once: node scripts/add-levels-7-10.mjs, then node scripts/extend-checks.mjs and npm run first-steps:build.
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url),cUrl=new URL('docs/beginner-course-phase1/curriculum.json',root),mUrl=new URL('docs/beginner-course-phase1/audio-manifest.json',root);
const course=JSON.parse(await readFile(cUrl,'utf8')),manifest=JSON.parse(await readFile(mUrl,'utf8'));
if(course.levels.some(l=>l.number===7)){console.log('Levels 7 to 10 are already in the curriculum.');process.exit(0);}
const review=()=>({status:'pending_review',english:{reviewer:null,signedAt:null},pashto:{reviewer:null,signedAt:null},phonics:{reviewer:null,signedAt:null}});
const hash=s=>createHash('sha1').update(s).digest('hex').slice(0,12);
const copy=o=>JSON.parse(JSON.stringify(o));
function clip(text,{language='en-GB',kind='speech',notes='',cue=null}={}){
 let r=manifest.recordings.find(x=>x.language===language&&x.kind===kind&&x.text===text);
 if(!r){r={id:`${language}-${hash(kind+':'+text)}`,language,text,kind,recordingNotes:notes||(language==='ps-PK'?'Lower Dir Pashto, polite plural; calm, slow and warm.':'Clear, warm, unhurried.'),file:null,alignmentFile:null,recordingStatus:'pending_recording',...(cue?{artistCue:cue}:{})};manifest.recordings.push(r);}
 return r.id;
}
const toCheck=[],checkPs=(where,en,ps,ur='')=>{toCheck.push({where,en,ps,ur});return ps;};
const lexicon=new Map(course.lexicon.map(w=>[w.id,w])),gpcs=new Map(course.graphemePhonemeCorrespondences.map(g=>[g.id,g]));
const lessonsById=new Map(course.lessons.map(l=>[l.id,l]));

// ---------- New spellings (Level 7). Each says a sound the child already knows, except air and ear. ----------
const NEW_GPCS=[
 ['ow-long','ow','/əʊ/','L7-01','ow as in snow: the same sound as oa in boat.',{same:'oa'}],
 ['y-igh','y','/aɪ/','L7-02','y at the end of a short word says igh, as in fly.',{same:'igh'}],
 ['y-ee','y','/iː/','L7-03','y at the end of a longer word says ee, as in candy.',{same:'ee'}],
 ['ie','ie','/aɪ/','L7-04','ie as in pie: the same sound as igh.',{same:'igh'}],
 ['oe','oe','/əʊ/','L7-04','oe as in toe: the same sound as oa.',{same:'oa'}],
 ['ue','ue','/uː/','L7-04','ue as in blue: the same sound as oo in moon.',{same:'oo-long'}],
 ['ea-short','ea','/e/','L7-05','ea as in head: the same sound as e in bed.',{same:'e'}],
 ['air','air','/eə/','L7-06','air as in hair.',{cue:'air as in hair.'}],
 ['are','are','/eə/','L7-06','are as in care: the same sound as air.',{same:'air'}],
 ['ear','ear','/ɪə/','L7-07','ear as in hear.',{cue:'ear as in hear.'}],
 ['ore','ore','/ɔː/','L7-08','ore as in more: the same sound as or.',{same:'or'}],
 ['kn','kn','/n/','L7-09','kn says n: the k is silent, as in knee.',{same:'n'}],
 ['wr','wr','/r/','L7-09','wr says r: the w is silent, as in write.',{same:'r'}],
 ['tch','tch','/tʃ/','L7-10','tch says ch after a short vowel, as in catch.',{same:'ch'}],
 ['dge','dge','/dʒ/','L7-10','dge says j after a short vowel, as in bridge.',{same:'j'}]
];
for(const [id,spelling,ipa,introducedAt,notes,src] of NEW_GPCS){
 const recordingId=src.same?gpcs.get(src.same).recordingId:clip(ipa,{kind:'pure_phoneme',notes:'Record pure sounds.',cue:src.cue});
 const g={id,spelling,ipa,introducedAt,recordingId,notes,review:review()};course.graphemePhonemeCorrespondences.push(g);gpcs.set(id,g);
}

// ---------- Words ----------
// Segments: '-' between sound patterns. Short names: ow~ (snow), y^ (fly), y~ (candy), ea~ (head), c* g* (soft c, g), oo (moon).
const ALIAS={'ow~':'ow-long','y^':'y-igh','y~':'y-ee','ea~':'ea-short','c*':'c-soft','g*':'g-soft','oo':'oo-long','s+':'plural-s'};
const S=s=>s.split('-').map(x=>ALIAS[x]||x);
const SEG={
 // Level 7
 snow:'s-n-ow~',grow:'g-r-ow~',slow:'s-l-ow~',show:'sh-ow~',bowl:'b-ow~-l',throw:'th-r-ow~',
 fly:'f-l-y^',sky:'s-k-y^',cry:'c-r-y^',dry:'d-r-y^',try:'t-r-y^',why:'wh-y^',
 candy:'c-a-n-d-y~',windy:'w-i-n-d-y~',jelly:'j-e-ll-y~',silly:'s-i-ll-y~',puppy:'p-u-pp-y~',party:'p-ar-t-y~',
 pie:'p-ie',tie:'t-ie',lie:'l-ie',toe:'t-oe',goes:'g-oe-s',blue:'b-l-ue',glue:'g-l-ue',true:'t-r-ue',
 head:'h-ea~-d',heavy:'h-ea~-v-y~',feather:'f-ea~-th-er',ready:'r-ea~-d-y~',weather:'w-ea~-th-er',
 hair:'h-air',chair:'ch-air',fair:'f-air',pair:'p-air',stairs:'s-t-air-s',care:'c-are',share:'sh-are',square:'s-qu-are',
 hear:'h-ear',near:'n-ear',ear:'ear',year:'y-ear',dear:'d-ear',clear:'c-l-ear',beard:'b-ear-d',
 more:'m-ore',store:'s-t-ore',shore:'sh-ore',score:'s-c-ore',snore:'s-n-ore',
 knee:'kn-ee',knock:'kn-o-ck',knot:'kn-o-t',know:'kn-ow~',write:'wr-i_e-t',wrap:'wr-a-p',wrong:'wr-o-ng',wrist:'wr-i-s-t',
 catch:'c-a-tch',match:'m-a-tch',kitchen:'k-i-tch-e-n',fetch:'f-e-tch',bridge:'b-r-i-dge',badge:'b-a-dge',edge:'e-dge',hedge:'h-e-dge',
 quickly:'qu-i-ck-l-y~',sadly:'s-a-d-l-y~',softly:'s-o-f-t-l-y~',slowly:'s-l-ow~-l-y~',badly:'b-a-d-l-y~',
 children:'ch-i-l-d-r-e-n',kitten:'k-i-tt-e-n',button:'b-u-tt-o-n',pencil:'p-e-n-c*-i-l',insect:'i-n-s-e-c-t',magnet:'m-a-g-n-e-t',
 // Levels 8 to 10
 fine:'f-i_e-n',white:'wh-i_e-t',fast:'f-a-s-t',bike:'b-i_e-k',three:'th-r-ee',next:'n-e-x-t',seven:'s-e-v-e-n',
 lunch:'l-u-n-ch',rainy:'r-ai-n-y~',cloudy:'c-l-ou-d-y~',snowy:'s-n-ow~-y~',wind:'w-i-n-d',teacher:'t-ea-ch-er',lesson:'l-e-ss-o-n',
 room:'r-oo-m',week:'w-ee-k',morning:'m-or-n-i-ng',clock:'c-l-o-ck',time:'t-i_e-m',market:'m-ar-k-e-t',city:'c*-i-t-y~',street:'s-t-r-ee-t',
 dress:'d-r-e-ss',skirt:'s-k-ir-t',socks:'s-o-ck-s',scarf:'s-c-ar-f',boots:'b-oo-t-s',jumper:'j-u-m-p-er',
 cheek:'ch-ee-k',lips:'l-i-p-s',skin:'s-k-i-n',toes:'t-oe-s',
 cup:'c-u-p',jump:'j-u-m-p',sing:'s-i-ng',gift:'g-i-f-t',moon:'m-oo-n',stop:'s-t-o-p',tree:'t-r-ee',wait:'w-ai-t',
 helps:'h-e-l-p-s',looked:'l-oo-k-ed',opened:'o-p-e-n-ed',cleaned:'c-l-ee-n-ed',called:'c-a-ll-ed',
 sleep:'s-l-ee-p',crying:'c-r-y^-i-ng',playground:'p-l-ay-g-r-ou-n-d',
 rabbit:null
};
delete SEG.rabbit;
// Tricky words: read as whole words (some letters do not make their usual sound).
const TRICKY=new Set(['they','was','one','two','come','some','there','were','little','all','of','your','could','would','should','put','because','door',
 'mother','father','baby','uncle','aunt','grandma','grandpa','family','cousin','eye','body','finger','tummy','thumb','elbow',
 'shoes','jacket','trousers','gloves','egg','cheese','banana','orange','carrot','chicken','soup','fruit','dinner',
 'sunny','cold','warm','foggy','class','ruler','chalk','board','friend','paper','crayon',
 'house','window','table','sofa','garden','floor','wall','lion','tiger','monkey','zebra','horse','elephant','parrot','mouse','donkey',
 'monday','friday','sunday','today','evening','tomorrow','hospital','mosque','bank','village','old','very','many','love','our','again','into','something','someone','over']);
const NOTE={they:'ey says ay here.',was:'a says o and s says z here.',one:'Said "wun".',two:'The w is silent.',come:'o says u; the e is silent.',some:'o says u; the e is silent.',there:'ere says air here.',were:'Said "wer".',little:'le at the end, with a short i.',all:'a says or before ll.',of:'f says v here.',your:'our says or here.',could:'oul says oo as in book; the l is silent.',would:'oul says oo as in book; the l is silent.',should:'oul says oo as in book; the l is silent.',put:'u says oo as in book.',because:'au says o; se says z.'};
// Pashto meanings (drafts, marked check) and Urdu meanings (drafts) for the new words.
const appWords=Object.fromEntries((await import(new URL('src/ustad/content.js',root))).words.map(w=>[w.en.toLowerCase(),w.ps]));
const PS={snow:'واوره',grow:'لویېدل',slow:'ورو',show:'ښودل',bowl:'کاسه',throw:'غورځول',fly:'الوتل',sky:'اسمان',cry:'ژړل',dry:'وچ',try:'هڅه کول',why:'ولې',
 candy:'خوږه',windy:'بادي',jelly:'جیلي',silly:'ساده (ټوکمار)',puppy:'کوچنی سپی',party:'جشن',pie:'پای (خواږه)',tie:'نکټایي',lie:'څملاستل',toe:'د پښې ګوته',goes:'ځي',blue:'شین',glue:'سرېښ',true:'رښتیا',
 head:'سر',heavy:'دروند',feather:'بڼکه',ready:'تیار',weather:'هوا',hair:'وېښتان',chair:'څوکۍ',fair:'عادلانه',pair:'جوړه',stairs:'زینې',care:'پاملرنه',share:'شریکول',square:'مربع',
 hear:'اورېدل',near:'نږدې',ear:'غوږ',year:'کال',dear:'ګران',clear:'روښانه',beard:'ږیره',more:'نور',store:'دوکان',shore:'ساحل',score:'نمرې',snore:'خرخر کول',
 knee:'زنګون',knock:'ټکول',knot:'غوټه',know:'پوهېدل',write:'لیکل',wrap:'نغښتل',wrong:'غلط',wrist:'مړوند',catch:'نیول',match:'سیالي (لوبه)',kitchen:'پخلنځی',fetch:'راوړل',bridge:'پل',badge:'بیج',edge:'څنډه',hedge:'د بوټو کتار',
 quickly:'ژر',sadly:'په خفګان',softly:'ورو ورو',slowly:'ورو ورو',badly:'بد',children:'ماشومان',kitten:'پیشوګوټی',button:'تڼۍ',pencil:'پنسل',insect:'حشره',magnet:'مقناطیس',
 they:'دوی',was:'و',one:'یو',two:'دوه',come:'راتلل',some:'یو څه',there:'هلته',were:'وو',little:'کوچنی',all:'ټول',of:'د',your:'ستاسو',could:'کولی شو',would:'به',should:'باید',put:'ایښودل',because:'ځکه چې',door:'دروازه',
 fine:'ښه',white:'سپین',fast:'چټک',bike:'بایسکل',three:'درې',next:'بل',seven:'اووه',
 mother:'مور',father:'پلار',baby:'ماشوم',uncle:'کاکا',aunt:'ترور',grandma:'انا',grandpa:'نیکه',family:'کورنۍ',cousin:'د تره زوی',
 eye:'سترګه',body:'بدن',finger:'ګوته',tummy:'ګېډه',thumb:'غټه ګوته',elbow:'څنګل',cheek:'باڼه (رخسار)',lips:'شونډې',skin:'پوستکی',toes:'د پښو ګوتې',
 dress:'جامه',skirt:'لمن',socks:'جورابې',shoes:'بوټونه',jacket:'جاکټ',scarf:'شال',boots:'موزې',trousers:'پرتوګ',jumper:'سویټر',gloves:'دستکشې',
 egg:'هګۍ',cheese:'پنیر',banana:'کېله',orange:'مالټه',carrot:'ګازره',chicken:'چرګ',soup:'ښوروا',fruit:'مېوه',lunch:'غرمنۍ ډوډۍ',dinner:'د ماښام ډوډۍ',
 sunny:'لمریز',rainy:'باراني',cloudy:'ورېځ',snowy:'واوره یز',cold:'سوړ',warm:'ګرم',wind:'باد',foggy:'لړه یز',
 teacher:'ښوونکی',class:'ټولګی',ruler:'خطکش',chalk:'تباشیر',board:'تخته',friend:'ملګری',lesson:'سبق',paper:'کاغذ',crayon:'رنګه پنسل',
 house:'کور',room:'کوټه',window:'کړکۍ',table:'مېز',sofa:'کوچ',garden:'باغچه',floor:'فرش',wall:'دېوال',
 lion:'زمری',tiger:'پړانګ',monkey:'بیزو',zebra:'زیبرا',horse:'آس',elephant:'پیل',parrot:'طوطي',mouse:'موږک',donkey:'خر',
 monday:'دوشنبه',friday:'جمعه',sunday:'یکشنبه',week:'اونۍ',today:'نن',morning:'سهار',evening:'ماښام',clock:'ساعت',time:'وخت',tomorrow:'سبا',
 market:'بازار',hospital:'روغتون',mosque:'جومات',bank:'بانک',city:'ښار',village:'کلی',street:'کوڅه',old:'زوړ',very:'ډېر',many:'ډېر',love:'مینه',our:'زموږ',again:'بیا',into:'دننه',something:'یو شی',someone:'یو څوک',over:'پورته',
 helps:'مرسته کوي',looked:'وکتل',opened:'پرانیست',cleaned:'پاک یې کړ',called:'غږ یې کړ',sleep:'خوب',crying:'ژړا',playground:'د لوبو ډګر'};
const UR={snow:'برف',fly:'اڑنا',sky:'آسمان',head:'سر',hair:'بال',chair:'کرسی',ear:'کان',knee:'گھٹنا',write:'لکھنا',kitchen:'باورچی خانہ',bridge:'پل',children:'بچے',pencil:'پنسل',
 they:'وہ',one:'ایک',two:'دو',mother:'ماں',father:'باپ',family:'خاندان',eye:'آنکھ',shoes:'جوتے',egg:'انڈا',cold:'ٹھنڈا',teacher:'استاد',friend:'دوست',house:'گھر',window:'کھڑکی',lion:'شیر',monday:'پیر',today:'آج',tomorrow:'کل',market:'بازار',mosque:'مسجد',village:'گاؤں'};
function addMeaning(w){if(w.psMeaning)return;if(appWords[w.id]){w.psMeaning=appWords[w.id];w.psMeaningSource='app_vocabulary';}else if(PS[w.id]){w.psMeaning=checkPs(`Word meaning: ${w.id}`,w.id,PS[w.id],UR[w.id]||'');w.psMeaningSource='new';w.psStatus='check';}}
const text=id=>id==='i'?'I':['ali','ayesha','monday','friday','sunday'].includes(id)?id[0].toUpperCase()+id.slice(1):id;
const MISSING=new Set();
function word(id){
 if(SEG[id]){
  const segments=S(SEG[id]);for(const s of segments)if(!gpcs.has(s))throw Error(`${id}: unknown sound pattern ${s}`);
  if(!segments.some(s=>s.includes('_'))&&segments.map(s=>gpcs.get(s).spelling).join('')!==id)throw Error(`${id}: segments do not spell the word`);
  if(!lexicon.has(id))lexicon.set(id,{id,text:text(id),introducedAt:null,category:'decodable',segments,notes:'',audioId:clip(text(id)),review:review(),fresh:true});
  const w=lexicon.get(id);if(w.category==='oral_picture'){Object.assign(w,{category:'decodable',segments,notes:'',fresh:true});}
  addMeaning(w);return id;
 }
 if(TRICKY.has(id)){
  if(!lexicon.has(id))lexicon.set(id,{id,text:text(id),introducedAt:null,category:'common_exception',segments:null,notes:NOTE[id]||'Read as a whole word.',audioId:clip(text(id)),review:review(),fresh:true});
  const w=lexicon.get(id);if(w.category==='oral_picture')Object.assign(w,{category:'common_exception',segments:null,notes:NOTE[id]||'Read as a whole word.',fresh:true});
  addMeaning(w);return id;
 }
 const w=lexicon.get(id);
 if(!w){if(process.env.LIST){MISSING.add(id);return id;}throw Error(`${id} is not in the word list; add it to SEG or TRICKY`);}
 if(w.category==='oral_picture'){if(process.env.LIST){MISSING.add(id+'(picture)');return id;}throw Error(`${id} is a picture word; add it to SEG or TRICKY to read it`);}
 return id;
}
const sentenceWords=s=>(s.match(/[A-Za-z]+/g)||[]).map(t=>t.toLowerCase());
const readSentence=s=>{for(const t of sentenceWords(s))word(t);clip(s,{notes:'Read naturally, as a short phrase or sentence, not word by word.'});return s;};
const split=s=>(s||'').split(' ').filter(Boolean);

// ---------- Lesson shapes ----------
const P3=lessonsById.get('L3-11'),P3R=lessonsById.get('L3-R2'),PT=lessonsById.get('L3-21'),PS4=lessonsById.get('L4-11'),PD=lessonsById.get('L4-09'),P5=lessonsById.get('L5-R1');
const keep=(l,type)=>l.activities.find(a=>a.type===type);
const act=(lessonId,list)=>list.filter(Boolean).map((a,i)=>({...a,id:`${lessonId}-a${i+1}`,englishAudioIds:[],review:review()}));
const item=(base,lessonId,i,type,answer,constructed=false,target)=>({...copy(base),id:`${lessonId}-check-${i+1}`,type,answer,constructed,...(target!==undefined?{target}:{})});
function head(l,spec,level){
 l.id=spec.id;l.level=level;l.title=spec.title;l.titlePs=checkPs(`${spec.id} lesson title`,spec.title,spec.titlePs,spec.titleUr);
 l.goal=spec.goal;l.objectives=[spec.goal];l.review=review();l.focus=spec.focus||null;l.durationMinutes={minimum:10,maximum:15};
}
// Swap a template lesson's words and sentences in every activity.
function fill(l,content,words){
 const all=[...content.wordIds,...content.trickyWordIds];
 l.content={letters:[],newGpcIds:[],story:null,dialogue:[],reviewOf:[],...content};
 l.activities=act(l.id,l.activities.map(a=>{const b=copy(a),c=b.content||{};
  if('englishText' in c)c.englishText=content.sentences[0]||text(all[0]);if('newGpcIds' in c)c.newGpcIds=content.newGpcIds||[];
  if('wordIds' in c)c.wordIds=b.type==='TrickyWordMap'?content.trickyWordIds:all;if('sentences' in c)c.sentences=content.sentences;if('dialogue' in c)c.dialogue=content.dialogue||[];
  if('trickyParts' in c)c.trickyParts=content.trickyWordIds.map(id=>({wordId:id,notes:lexicon.get(id).notes}));
  if(b.type==='IndependentCheck')b.content={...c,assessmentId:`${l.id}-check`};
  if(b.type==='Celebration')b.content={...c,enEditorialGoal:l.goal,englishPracticeTarget:content.sentences[0]||text(all[0])};
  return b;}));
 l.achievement={...copy(l.achievement),enEditorialGoal:l.goal};
 return l;
}
function phonicsLesson(spec,level){
 const l=copy(spec.review?P3R:P3);head(l,{...spec,goal:spec.goal||`Read and spell words with ${spec.gpc.map(g=>gpcs.get(g).spelling).join(', ')} (${spec.example}).`},level);
 const words=split(spec.words).map(word),phrases=spec.phrases.map(readSentence);
 l.content={letters:[],newGpcIds:spec.gpc||[],wordIds:words,trickyWordIds:[],sentences:phrases,story:null,dialogue:[],reviewOf:[]};
 const g=keep(P3,'GuidedListen'),tb=keep(P3,'TileBuilder'),ml=keep(P3,'MissingLetter'),cel=keep(P3,'Celebration');
 l.activities=act(l.id,[
  {...copy(keep(P3,'CharacterExample')),content:{englishText:words[0],newGpcIds:l.content.newGpcIds,focus:spec.review?'Review':null}},
  {...copy(g),content:{...copy(g.content),wordIds:words,newGpcIds:l.content.newGpcIds,trickyParts:[]}},
  !spec.review&&{...copy(keep(P3,'BlendWord')),content:{wordIds:words}},
  {...copy(tb),content:{...copy(tb.content),wordIds:words}},
  {...copy(ml),content:{...copy(ml.content),wordIds:words}},
  {...copy(keep(P3,'ReadAlong')),content:{sentences:phrases}},
  {...copy(keep(P3,'SentenceBuild')),content:{sentences:phrases}},
  {...copy(keep(P3,'IndependentCheck')),content:{assessmentId:`${l.id}-check`}},
  {...copy(cel),content:{...copy(cel.content),enEditorialGoal:l.goal,englishPracticeTarget:phrases[0]}}]);
 const base=P3.assessment.items[0],w=i=>words[i%words.length];
 l.assessment={...copy(P3.assessment),items:[item(base,l.id,0,'ListenAndSelect',w(0),false,w(0)),item(base,l.id,1,'BuildFromAudio',w(1),true,w(1)),item(base,l.id,2,'ListenAndSelect',w(2),false,w(2)),item(base,l.id,3,'BuildFromAudio',w(3),true,w(3)),item(base,l.id,4,'SentenceBuild',phrases[0],true,phrases[0])]};
 l.achievement={...copy(P3.achievement),enEditorialGoal:l.goal};
 return l;
}
function trickyLesson(spec,level){
 const l=copy(PT);head(l,spec,level);const tricky=split(spec.words).map(word),sentences=spec.sentences.map(readSentence);
 fill(l,{wordIds:[],trickyWordIds:tricky,sentences},tricky);
 const base=PT.assessment.items[0],w=i=>tricky[i%tricky.length];
 l.assessment={...copy(PT.assessment),items:[item(base,l.id,0,'ListenAndSelect',w(0),false,w(0)),item(base,l.id,1,'BuildFromAudio',w(1),true,w(1)),item(base,l.id,2,'ListenAndSelect',w(2),false,w(2)),item(base,l.id,3,'BuildFromAudio',w(3),true,w(3)),item(base,l.id,4,'SentenceBuild',sentences[0],true,sentences[0])]};
 return l;
}
function sentenceLesson(spec,level,template=PS4){
 const l=copy(template);head(l,spec,level);
 const sentences=spec.sentences.map(readSentence),words=split(spec.words).map(word),tricky=split(spec.tricky).map(word),dialogue=(spec.dialogue||[]).map(d=>d.map(readSentence));
 fill(l,{wordIds:words.filter(id=>lexicon.get(id).category==='decodable'),trickyWordIds:[...tricky,...words.filter(id=>lexicon.get(id).category==='common_exception')],sentences,dialogue},words);
 const base=template.assessment.items[0],s=i=>sentences[i%sentences.length],build=template===PD?'SentenceOrder':'SentenceBuild';
 l.assessment={...copy(template.assessment),items:[item(base,l.id,0,'MeaningChoice',s(0)),item(base,l.id,1,build,s(1),true),item(base,l.id,2,'MeaningChoice',s(2)),item(base,l.id,3,'SentenceOrder',s(3),true),item(base,l.id,4,'MeaningChoice',s(4))]};
 return l;
}
const STORY_QUESTIONS=[],UR_QUESTIONS={};
function question([q,answer,ps,ur],where){sentenceWords(q).concat(sentenceWords(answer)).forEach(word);UR_QUESTIONS[ps]=ur;return {questionEditorialOnly:q,question:q,questionAudioId:clip(q,{notes:'A friendly question to a child; clear and slow.'}),answer,childQuestionLanguage:'en-GB',psHelpQuestion:true,psQuestion:checkPs(where,q,ps,ur),psAudioId:clip(ps,{language:'ps-PK'}),psStatus:'check',review:review()};}
function storyLesson(spec,level){
 const l=copy(P5);head(l,spec,level);
 const sentences=spec.sentences.map(readSentence),words=split(spec.words).map(word);
 const story={id:`${spec.id}-story`,title:spec.title,sentences,illustrations:sentences.map((s,i)=>({id:`${spec.id}-scene-${i+1}`,brief:s,asset:null})),
  questions:spec.questions.map(q=>question(q,`${spec.id} story check question`)),
  practiceQuestions:spec.practice.map(q=>{const x=question(q,`${spec.id} story practice question`);return {question:x.question,questionAudioId:x.questionAudioId,answer:x.answer,psQuestion:x.psQuestion,psAudioId:x.psAudioId,psStatus:'check',urQuestion:q[3],review:review()};})};
 l.content={letters:[],newGpcIds:[],wordIds:words,trickyWordIds:[],sentences:[],story,dialogue:[],reviewOf:[]};
 l.activities=act(l.id,P5.activities.map(a=>{const b=copy(a);if(b.type==='ReadAlong')b.content.story=copy(story);if(b.type==='StorySequence')b.content.storyId=story.id;if(b.type==='CharacterExample')b.content.englishText=sentences[0];if(b.type==='IndependentCheck')b.content={...b.content,assessmentId:`${l.id}-check`};if(b.type==='Celebration')b.content={...b.content,enEditorialGoal:l.goal,englishPracticeTarget:sentences[0]};if(b.content&&'wordIds' in b.content)b.content.wordIds=words;return b;}));
 const base=P5.assessment.items[0],last=sentences.at(-1);
 const items=story.questions.map((q,i)=>({...copy(base),id:`${l.id}-check-${i+1}`,type:'LiteralMeaning',question:q.question,questionAudioId:q.questionAudioId,psQuestion:q.psQuestion,psAudioId:q.psAudioId,answer:q.answer,constructed:false}));
 items.push({...copy(P5.assessment.items.find(x=>x.type==='SentenceBuild')),id:`${l.id}-check-4`,scene:last,answer:last});
 items.push({...copy(P5.assessment.items.find(x=>x.type==='StorySequence')),id:`${l.id}-check-5`,answer:sentences.slice(0,3)});
 l.assessment={...copy(P5.assessment),items};l.achievement={...copy(P5.achievement),enEditorialGoal:l.goal};
 return l;
}
const make=(spec,level)=>spec.kind==='phonics'?phonicsLesson(spec,level):spec.kind==='tricky'?trickyLesson(spec,level):spec.kind==='story'?storyLesson(spec,level):spec.kind==='dialogue'?sentenceLesson(spec,level,PD):sentenceLesson(spec,level);

// ---------- Level 7: More spellings and tricky words ----------
const L7=[
 {kind:'phonics',id:'L7-01',gpc:['ow-long'],example:'snow',title:'Spell: ow as in snow',titlePs:'ow لکه snow',titleUr:'ow جیسے snow',words:'snow grow slow show bowl throw',phrases:['the snow is slow','a bowl of rice']},
 {kind:'phonics',id:'L7-02',gpc:['y-igh'],example:'fly',title:'Spell: y as in fly',titlePs:'y لکه fly',titleUr:'y جیسے fly',words:'fly sky cry dry try why',phrases:['a bird can fly','a bird in the sky']},
 {kind:'phonics',id:'L7-03',gpc:['y-ee'],example:'candy',title:'Spell: y as in candy',titlePs:'y لکه candy',titleUr:'y جیسے candy',words:'candy windy jelly silly puppy party',phrases:['a puppy at the party','it is windy']},
 {kind:'phonics',id:'L7-04',gpc:['ie','oe','ue'],example:'pie, toe, blue',title:'Spell: ie, oe, ue',titlePs:'ie، oe، ue لکه pie، toe، blue',titleUr:'ie، oe، ue جیسے pie، toe، blue',words:'pie tie lie toe goes blue glue true',phrases:['a pie on a plate','Dad has a blue tie']},
 {kind:'phonics',id:'L7-05',gpc:['ea-short'],example:'head',title:'Spell: ea as in head',titlePs:'ea لکه head',titleUr:'ea جیسے head',words:'head heavy feather ready weather',phrases:['a feather on my head','the box is heavy']},
 {kind:'phonics',review:true,id:'L7-R1',gpc:[],title:'Review: snow, fly, candy, pie, head',titlePs:'تکرار: snow، fly، candy، pie، head',titleUr:'دہرائی: snow، fly، candy، pie، head',goal:'Read and spell words with ow, y, ie, oe, ue and ea.',words:'snow fly candy pie blue head',phrases:['a bird can fly','a pie on a plate','the box is heavy']},
 {kind:'phonics',id:'L7-06',gpc:['air','are'],example:'hair, care',title:'Spell: air, are',titlePs:'air او are لکه hair او care',titleUr:'air اور are جیسے hair اور care',words:'hair chair fair pair stairs care share square',phrases:['sit on the chair','we share the cake']},
 {kind:'phonics',id:'L7-07',gpc:['ear'],example:'hear',title:'Spell: ear as in hear',titlePs:'ear لکه hear',titleUr:'ear جیسے hear',words:'hear near ear year dear clear beard',phrases:['I hear a bird','Dad has a beard']},
 {kind:'phonics',id:'L7-08',gpc:['ore'],example:'more',title:'Spell: ore as in more',titlePs:'ore لکه more',titleUr:'ore جیسے more',words:'more store shore score snore',phrases:['more rice, please','a shop on the shore']},
 {kind:'phonics',id:'L7-09',gpc:['kn','wr'],example:'knee, write',title:'Silent letters: kn, wr',titlePs:'چوپ ټکي: kn او wr',titleUr:'خاموش حروف: kn اور wr',words:'knee knock knot know write wrap wrong wrist',phrases:['knock on the door','I can write my name']},
 {kind:'phonics',id:'L7-10',gpc:['tch','dge'],example:'catch, bridge',title:'Spell: tch, dge',titlePs:'tch او dge لکه catch او bridge',titleUr:'tch اور dge جیسے catch اور bridge',words:'catch match kitchen fetch bridge badge edge hedge',phrases:['catch the ball','a bridge on the river']},
 {kind:'phonics',review:true,id:'L7-R2',gpc:[],title:'Review: hair, hear, more, knee, catch',titlePs:'تکرار: hair، hear، more، knee، catch',titleUr:'دہرائی: hair، hear، more، knee، catch',goal:'Read and spell words with air, are, ear, ore, kn, wr, tch and dge.',words:'chair hear more knee write catch bridge',phrases:['sit on the chair','I can write my name','catch the ball']},
 {kind:'tricky',id:'L7-11',title:'Tricky words: they, was, one, two',titlePs:'ګران لفظونه: they، was، one، two',titleUr:'مشکل الفاظ: they، was، one، two',goal:'Read and spell the tricky words they, was, one and two.',words:'they was one two',sentences:['they are in the park','it was hot','one cat and two dogs']},
 {kind:'tricky',id:'L7-12',title:'Tricky words: come, some, there, were',titlePs:'ګران لفظونه: come، some، there، were',titleUr:'مشکل الفاظ: come، some، there، were',goal:'Read and spell the tricky words come, some, there and were.',words:'come some there were',sentences:['come and see','some bread for me','we were there']},
 {kind:'tricky',id:'L7-13',title:'Tricky words: little, all, of, your',titlePs:'ګران لفظونه: little، all، of، your',titleUr:'مشکل الفاظ: little، all، of، your',goal:'Read and spell the tricky words little, all, of and your.',words:'little all of your',sentences:['a little bird','all of the cake','is it your hat?']},
 {kind:'tricky',id:'L7-14',title:'Tricky words: could, would, should, put',titlePs:'ګران لفظونه: could، would، should، put',titleUr:'مشکل الفاظ: could، would، should، put',goal:'Read and spell the tricky words could, would, should and put.',words:'could would should put',sentences:['put it on the desk','I could see the moon','you should sleep']},
 {kind:'tricky',id:'L7-R3',focus:'Review',title:'Review: tricky words',titlePs:'تکرار: ګران لفظونه',titleUr:'دہرائی: مشکل الفاظ',goal:'Read and spell the tricky words from Level 7.',words:'they was one some there your put',sentences:['they were in the park','one cat was little','put some bread there']},
 {kind:'phonics',id:'L7-15',gpc:[],example:'quickly',title:'Add -ly',titlePs:'ly- زیاتول',titleUr:'-ly لگائیں',goal:'Read and spell words that end in -ly: quick + ly = quickly.',words:'quickly sadly softly slowly badly',phrases:['the cat ran quickly','the snow fell softly']},
 {kind:'phonics',id:'L7-16',gpc:[],example:'kitten',title:'Longer words',titlePs:'اوږده لفظونه',titleUr:'لمبے الفاظ',goal:'Read longer words in parts: kit + ten = kitten.',words:'children kitten button pencil insect magnet',phrases:['the children have a kitten','a pencil and a magnet']},
 {kind:'story',id:'L7-R4',title:'Level 7 review: The snow day',titlePs:'تکرار: د واورې ورځ',titleUr:'دہرائی: برف کا دن',goal:'Read a story with the new spellings and tricky words on your own, and answer questions.',words:'snow children kitten chair',
  sentences:['It is a cold day.','There is snow on the hedge.','The children come out to play.','They throw snow and shout.','A little kitten is near the door.','It was cold and wet.','Ayesha takes it to the kitchen.','The kitten sleeps on a chair.'],
  questions:[['What is on the hedge?','snow','په بوټو باندې څه دي؟','جھاڑی پر کیا ہے؟'],['Where is the kitten?','near the door','پیشوګوټی چرته دی؟','بلی کا بچہ کہاں ہے؟'],['Where does the kitten sleep?','on a chair','پیشوګوټی چرته ویده کېږي؟','بلی کا بچہ کہاں سوتا ہے؟']],
  practice:[['Is it a hot day?','No','آیا ګرمه ورځ ده؟','کیا گرم دن ہے؟'],['Who comes out to play?','the children','څوک لوبو ته راوځي؟','کون کھیلنے باہر آتا ہے؟'],['Who takes the kitten to the kitchen?','Ayesha','پیشوګوټی پخلنځي ته څوک وړي؟','بلی کے بچے کو باورچی خانے میں کون لے جاتا ہے؟']]}
];
SEG.takes='t-a_e-k-s';SEG.sleeps='s-l-ee-p-s';SEG.fell='f-e-ll';
// ---------- Level 8: Sentences and short paragraphs ----------
const L8=[
 {kind:'sentence',id:'L8-01',title:'Yesterday: words with -ed',titlePs:'پرون: د ed- لفظونه',titleUr:'کل (گزرا ہوا): -ed والے الفاظ',goal:'Read and build sentences about what happened before.',sentences:['I played with my sister.','We jumped in the park.','Dad helped me.','It rained at night.','The ice melted.']},
 {kind:'sentence',id:'L8-02',title:'Now: words with -ing',titlePs:'اوس: د ing- لفظونه',titleUr:'ابھی: -ing والے الفاظ',goal:'Read and build sentences about what is happening now.',sentences:['I am reading a book.','Ayesha is singing.','We are playing in the park.','The cat is sleeping.','Dad is eating rice.']},
 {kind:'sentence',id:'L8-03',title:'Was and were',titlePs:'was او were',titleUr:'was اور were',goal:'Read and build sentences with was and were.',sentences:['I was at school.','We were at the farm.','The cat was in the box.','They were happy.','It was a hot day.']},
 {kind:'sentence',id:'L8-04',title:'Questions: why, when, how',titlePs:'پوښتنې: why، when، how',titleUr:'سوال: why، when، how',goal:'Read and answer questions with why, when and how.',tricky:'because',sentences:['Why is Ali sad?','Because the ball is lost.','When do we go home?','We go home at night.','How are you?','I am fine.']},
 {kind:'sentence',id:'L8-05',title:'Questions: what, where, who',titlePs:'پوښتنې: what، where، who',titleUr:'سوال: what، where، who',goal:'Ask and answer questions with what, where and who.',tricky:'door',sentences:['What is in the box?','It is a toy.','Where is my hat?','It is on the chair.','Who is at the door?','It is Dad.']},
 {kind:'sentence',id:'L8-06',title:'Describing words',titlePs:'تشریحي لفظونه',titleUr:'بیان کرنے والے الفاظ',goal:'Read and build sentences that describe things.',sentences:['The sky is blue.','The snow is white.','The pie is hot.','My hair is long.','The puppy is little.']},
 {kind:'sentence',id:'L8-07',title:'And, but, because',titlePs:'and، but، because',titleUr:'and، but، because',goal:'Join ideas with and, but and because.',tricky:'because',sentences:['I like tea and cake.','It is sunny but windy.','I am happy because it is my party.','I am sad because the toy is lost.','The bag is big but light.']},
 {kind:'sentence',id:'L8-08',title:'First, then, next',titlePs:'اول، بیا، بل',titleUr:'پہلے، پھر، اگلا',goal:'Read and order the steps of a day.',sentences:['I get up.','Then I wash my face.','Next I eat bread.','Then I go to school.','At night I go to bed.']},
 {kind:'story',id:'L8-09',title:'A short paragraph: My family',titlePs:'لنډه پاراګراف: زما کورنۍ',titleUr:'مختصر پیراگراف: میرا خاندان',goal:'Read a short paragraph and answer questions.',words:'family mother father baby',
  sentences:['This is my family.','My mother is in the kitchen.','My father is reading a book.','My little sister is a baby.','The baby likes to sleep.','I love my family.'],
  questions:[['Where is my mother?','in the kitchen','زما مور چرته ده؟','میری ماں کہاں ہے؟'],['What is my father doing?','reading a book','زما پلار څه کوي؟','میرے والد کیا کر رہے ہیں؟'],['What does the baby like?','to sleep','ماشوم څه خوښوي؟','بچے کو کیا پسند ہے؟']],
  practice:[['Who is a baby?','my little sister','څوک ماشوم دی؟','کون بچہ ہے؟'],['Who is in the kitchen?','my mother','په پخلنځي کې څوک دی؟','باورچی خانے میں کون ہے؟'],['Do I love my family?','Yes','آیا زه خپله کورنۍ خوښوم؟','کیا میں اپنے خاندان سے پیار کرتا ہوں؟']]},
 {kind:'sentence',id:'L8-R1',focus:'Review',title:'Review: sentences about now and before',titlePs:'تکرار: د اوس او پرون جملې',titleUr:'دہرائی: ابھی اور پہلے کے جملے',goal:'Read and build sentences from Level 8 so far.',tricky:'because',sentences:['We jumped in the park.','Ayesha is singing.','They were happy.','Why is Ali sad?','I like tea and cake.']},
 {kind:'sentence',id:'L8-10',title:'I can',titlePs:'زه کولی شم',titleUr:'میں کر سکتا ہوں',goal:'Read and build sentences about what people can do.',sentences:['I can swim.','I can draw a cat.','She can run fast.','He can read a book.','We can play a game.']},
 {kind:'sentence',id:'L8-11',title:'Have and has',titlePs:'have او has',titleUr:'have اور has',goal:'Read and build sentences with have and has.',sentences:['I have a red bike.','She has a new pen.','We have a kitten.','He has a phone.','They have a big kite.']},
 {kind:'sentence',id:'L8-12',title:'There is, there are',titlePs:'there is او there are',titleUr:'there is اور there are',goal:'Read and build sentences with there is and there are.',sentences:['There is a cat on the chair.','There are two dogs.','There is a bird in the sky.','There are three apples.','There is one cake.']},
 {kind:'story',id:'L8-13',title:'A short paragraph: At the shop',titlePs:'لنډه پاراګراف: په دوکان کې',titleUr:'مختصر پیراگراف: دکان پر',goal:'Read a short paragraph and answer questions.',words:'shop store bread milk',
  sentences:['Dad and I go to the shop.','We need bread and milk.','There is a big cake in the shop.','I would like some cake.','Dad gets a little cake for me.','I say, "Thank you, Dad."'],
  questions:[['Where do Dad and I go?','to the shop','پلار او زه چرته ځو؟','ابو اور میں کہاں جاتے ہیں؟'],['What do we need?','bread and milk','موږ ته څه پکار دي؟','ہمیں کیا چاہیے؟'],['What does Dad get for me?','a little cake','پلار ماته څه اخلي؟','ابو میرے لیے کیا لیتے ہیں؟']],
  practice:[['Is there a big cake in the shop?','Yes','آیا په دوکان کې لوی کېک شته؟','کیا دکان میں بڑا کیک ہے؟'],['What would I like?','some cake','زه څه غواړم؟','مجھے کیا چاہیے؟'],['What do I say?','Thank you, Dad.','زه څه وایم؟','میں کیا کہتا ہوں؟']]},
 {kind:'story',id:'L8-14',title:'A short paragraph: The rainy day',titlePs:'لنډه پاراګراف: باراني ورځ',titleUr:'مختصر پیراگراف: بارش کا دن',goal:'Read a short paragraph and answer questions.',words:'rainy coat play',
  sentences:['It is a rainy day.','We can not play in the park.','Ayesha and I play in my room.','We draw a big boat.','Then the sun comes out.','We go out to play.'],
  questions:[['What day is it?','a rainy day','کومه ورځ ده؟','کیسا دن ہے؟'],['What do we draw?','a big boat','موږ څه انځوروو؟','ہم کیا بناتے ہیں؟'],['What comes out?','the sun','څه راوځي؟','کیا نکلتا ہے؟']],
  practice:[['Can we play in the park?','No','آیا موږ په باغ کې لوبې کولی شو؟','کیا ہم پارک میں کھیل سکتے ہیں؟'],['Where do we play?','in my room','موږ چرته لوبې کوو؟','ہم کہاں کھیلتے ہیں؟'],['Who plays with me?','Ayesha','زما سره څوک لوبې کوي؟','میرے ساتھ کون کھیلتا ہے؟']]},
 {kind:'sentence',id:'L8-R2',focus:'Review',title:'Review: can, have, there is',titlePs:'تکرار: can، have، there is',titleUr:'دہرائی: can، have، there is',goal:'Read and build sentences from Level 8 so far.',sentences:['She can run fast.','We have a kitten.','There are two dogs.','He can read a book.','There is a bird in the sky.']},
 {kind:'dialogue',id:'L8-15',title:'Asking for help',titlePs:'د مرستې غوښتل',titleUr:'مدد مانگنا',goal:'Ask for help and say thank you.',sentences:['Can you help me?','Yes, I can.','Thank you.','The box is heavy.','Can I help you?','Yes, please.'],dialogue:[['Can you help me?','Yes, I can.','Thank you.']]},
 {kind:'story',id:'L8-16',title:'A short paragraph: My school',titlePs:'لنډه پاراګراف: زما ښوونځی',titleUr:'مختصر پیراگراف: میرا اسکول',goal:'Read a short paragraph and answer questions.',words:'school desk book pen',
  sentences:['I go to school.','My school is big.','I sit at a desk.','I have a pen and a book.','We read and write.','I like my school.'],
  questions:[['Is my school big?','Yes','آیا زما ښوونځی لوی دی؟','کیا میرا اسکول بڑا ہے؟'],['Where do I sit?','at a desk','زه چرته کېنم؟','میں کہاں بیٹھتا ہوں؟'],['What do we do?','read and write','موږ څه کوو؟','ہم کیا کرتے ہیں؟']],
  practice:[['Where do I go?','to school','زه چرته ځم؟','میں کہاں جاتا ہوں؟'],['What do I have?','a pen and a book','زه څه لرم؟','میرے پاس کیا ہے؟'],['Do I like my school?','Yes','آیا زه خپل ښوونځی خوښوم؟','کیا مجھے اپنا اسکول پسند ہے؟']]},
 {kind:'story',id:'L8-17',title:'A short paragraph: The lost kitten',titlePs:'لنډه پاراګراف: ورک پیشوګوټی',titleUr:'مختصر پیراگراف: گمشدہ بلی کا بچہ',goal:'Read a short paragraph and answer questions.',words:'kitten lost box',
  sentences:['My kitten is lost.','I look in the kitchen.','It is not there.','I look in the garden.','The kitten is in a box.','I am happy.'],
  questions:[['What is lost?','my kitten','څه ورک دي؟','کیا گم ہے؟'],['Where is the kitten?','in a box','پیشوګوټی چرته دی؟','بلی کا بچہ کہاں ہے؟'],['Am I happy at the end?','Yes','آیا زه په اخر کې خوشحاله یم؟','کیا میں آخر میں خوش ہوں؟']],
  practice:[['Where do I look first?','in the kitchen','زه اول چرته ګورم؟','میں پہلے کہاں دیکھتا ہوں؟'],['Is the kitten in the kitchen?','No','آیا پیشوګوټی په پخلنځي کې دی؟','کیا بلی کا بچہ باورچی خانے میں ہے؟'],['Where do I look next?','in the garden','زه بیا چرته ګورم؟','میں پھر کہاں دیکھتا ہوں؟']]},
 {kind:'sentence',id:'L8-18',title:'Opposites',titlePs:'متضاد لفظونه',titleUr:'متضاد الفاظ',goal:'Read and build sentences with opposite words.',tricky:'cold',sentences:['The cat is big but the mouse is little.','The tea is hot but the ice is cold.','The bird is fast but the snail is slow.','Ali is happy but Ayesha is sad.','The kite goes up and the ball comes down.']},
 {kind:'story',id:'L8-R3',title:'Level 8 review: A day at the farm',titlePs:'تکرار: په فارم کې یوه ورځ',titleUr:'دہرائی: فارم پر ایک دن',goal:'Read a paragraph on your own and answer questions.',words:'farm goat hen',
  sentences:['We went to the farm.','There were three goats and a cow.','The hens were in the shed.','Grandpa was in the field.','We helped him with the hens.','It was a good day.'],
  questions:[['How many goats were there?','three','څو وزې وې؟','کتنی بکریاں تھیں؟'],['Where were the hens?','in the shed','چرګې چرته وې؟','مرغیاں کہاں تھیں؟'],['Who was in the field?','Grandpa','په پټي کې څوک و؟','کھیت میں کون تھا؟']],
  practice:[['Where did we go?','to the farm','موږ چرته لاړو؟','ہم کہاں گئے؟'],['Was there a cow?','Yes','آیا هلته غوا وه؟','کیا وہاں گائے تھی؟'],['Was it a good day?','Yes','آیا ښه ورځ وه؟','کیا اچھا دن تھا؟']]}
];
SEG.went='w-e-n-t';SEG.field=null;delete SEG.field;TRICKY.add('field');PS.field='پټی';SEG.goats='g-oa-t-s';SEG.hens=null;delete SEG.hens;SEG.need='n-ee-d';SEG.gets='g-e-t-s';SEG.snail='s-n-ai-l';SEG.comes=null;delete SEG.comes;TRICKY.add('comes');PS.comes='راځي';TRICKY.add('him');SEG.him='h-i-m';TRICKY.delete('him');PS.went='لاړو';PS.need='اړتیا';PS.snail='حلزون';PS.goats='وزې';
SEG.look='l-oo-k';SEG.not='n-o-t';
// ---------- Level 9: Everyday topics ----------
const L9=[
 {kind:'sentence',id:'L9-01',title:'My family',titlePs:'زما کورنۍ',titleUr:'میرا خاندان',goal:'Read and use family words.',words:'family mother father baby uncle aunt grandma grandpa cousin',sentences:['This is my family.','My mother and father are at home.','The baby is little.','My uncle has a red car.','My aunt and my cousin are here.','Grandma and grandpa have a cat.']},
 {kind:'sentence',id:'L9-02',title:'My body',titlePs:'زما بدن',titleUr:'میرا جسم',goal:'Read and use words for the body.',words:'body eye finger toes tummy thumb elbow cheek lips skin',sentences:['This is my body.','I can see with my eye.','I have ten toes.','My thumb is a finger.','I can bend my elbow.','I have a red cheek.']},
 {kind:'sentence',id:'L9-03',title:'My clothes',titlePs:'زما جامې',titleUr:'میرے کپڑے',goal:'Read and use words for clothes.',words:'dress skirt socks shoes jacket scarf boots trousers jumper gloves',sentences:['I have a red dress.','My socks are blue.','Put on your shoes.','It is cold, so I have a scarf.','Dad has a jacket and gloves.','My boots are wet.']},
 {kind:'sentence',id:'L9-04',title:'Food',titlePs:'خواړه',titleUr:'کھانا',goal:'Read and use words for food.',words:'egg cheese banana orange carrot chicken soup fruit lunch dinner',sentences:['I have an egg for lunch.','I like cheese and bread.','A banana is a fruit.','The soup is hot.','We have chicken for dinner.','A carrot is good for me.']},
 {kind:'dialogue',id:'L9-05',title:'At the shop',titlePs:'په دوکان کې',titleUr:'دکان پر',goal:'Ask for things in a shop.',sentences:['Can I have some bread, please?','Here you are.','Thank you.','Can I have an orange, please?','Yes, here you are.'],dialogue:[['Can I have some bread, please?','Here you are.','Thank you.']]},
 {kind:'sentence',id:'L9-06',title:'The weather',titlePs:'هوا',titleUr:'موسم',goal:'Read and use words for the weather.',words:'weather sunny rainy cloudy snowy cold warm wind foggy',sentences:['What is the weather like?','It is sunny and warm.','It is rainy today.','It is cloudy and cold.','It is snowy.','The wind is strong.']},
 {kind:'sentence',id:'L9-07',title:'At school',titlePs:'په ښوونځي کې',titleUr:'اسکول میں',goal:'Read and use words for school.',words:'teacher class ruler chalk board friend lesson paper crayon',sentences:['My teacher is kind.','We sit in class.','I have a ruler and a crayon.','The teacher has chalk.','The board is green.','My friend sits next to me.']},
 {kind:'dialogue',id:'L9-08',title:'Meeting a friend',titlePs:'له ملګري سره لیدل',titleUr:'دوست سے ملنا',goal:'Say hello and ask a name.',sentences:['Hello! What is your name?','My name is Ayesha.','Nice to meet you.','How are you?','I am fine, thank you.'],dialogue:[['Hello! What is your name?','My name is Ayesha.','Nice to meet you.']]},
 {kind:'sentence',id:'L9-09',title:'My home',titlePs:'زما کور',titleUr:'میرا گھر',goal:'Read and use words for the home.',words:'house room door window table sofa garden floor wall',sentences:['This is my house.','My room has a big window.','The door is red.','We eat at the table.','The cat is on the sofa.','There is a tree in the garden.']},
 {kind:'sentence',id:'L9-R1',focus:'Review',title:'Review: family, body, clothes, food',titlePs:'تکرار: کورنۍ، بدن، جامې، خواړه',titleUr:'دہرائی: خاندان، جسم، کپڑے، کھانا',goal:'Read and build sentences with the topic words so far.',sentences:['My mother and father are at home.','I have ten toes.','My socks are blue.','A banana is a fruit.','It is sunny and warm.']},
 {kind:'sentence',id:'L9-10',title:'Animals',titlePs:'ځناور',titleUr:'جانور',goal:'Read and use words for animals.',words:'lion tiger monkey zebra horse elephant parrot mouse donkey',sentences:['A lion is big.','A tiger has stripes.','The monkey is in the tree.','A zebra is black and white.','A horse can run fast.','The elephant has big ears.']},
 {kind:'sentence',id:'L9-11',title:'Days and time',titlePs:'ورځې او وخت',titleUr:'دن اور وقت',goal:'Read and use words for days and time.',words:'monday friday sunday week today tomorrow morning evening clock time',sentences:['Today is Monday.','Tomorrow is Friday.','There are seven days in a week.','I get up in the morning.','We eat dinner in the evening.','What time is it?']},
 {kind:'dialogue',id:'L9-12',title:'Asking the way',titlePs:'د لارې پوښتنه',titleUr:'راستہ پوچھنا',goal:'Ask where a place is.',sentences:['Where is the market?','It is next to the mosque.','Thank you.','Where is the bank?','It is on this street.'],dialogue:[['Where is the market?','It is next to the mosque.','Thank you.']]},
 {kind:'sentence',id:'L9-13',title:'Places in town',titlePs:'په ښار کې ځایونه',titleUr:'شہر کی جگہیں',goal:'Read and use words for places.',words:'market hospital mosque bank city village street',sentences:['We go to the market.','The doctor is at the hospital.','We pray at the mosque.','Dad goes to the bank.','I live in a village.','The city is big.']},
 {kind:'sentence',id:'L9-R2',focus:'Review',title:'Review: school, home, animals, time',titlePs:'تکرار: ښوونځی، کور، ځناور، وخت',titleUr:'دہرائی: اسکول، گھر، جانور، وقت',goal:'Read and build sentences with the topic words.',sentences:['My teacher is kind.','The cat is on the sofa.','A horse can run fast.','Today is Monday.','We go to the market.']},
 {kind:'dialogue',id:'L9-14',title:'On the phone',titlePs:'په ټیلیفون',titleUr:'فون پر',goal:'Talk on the phone.',sentences:['Hello, who is it?','It is your uncle.','Hello, uncle! How are you?','I am fine.','Can you come to my house?'],dialogue:[['Hello, who is it?','It is your uncle.','Hello, uncle! How are you?']]},
 {kind:'dialogue',id:'L9-15',title:'Lunch time',titlePs:'د غرمې ډوډۍ وخت',titleUr:'دوپہر کے کھانے کا وقت',goal:'Talk about food at lunch.',sentences:['What would you like?','I would like soup, please.','Here you are.','Is it hot?','Yes, it is very hot.'],dialogue:[['What would you like?','I would like soup, please.','Here you are.']]},
 {kind:'sentence',id:'L9-16',title:'My day',titlePs:'زما ورځ',titleUr:'میرا دن',goal:'Read about a day from morning to evening.',sentences:['In the morning I get up.','I put on my clothes.','I eat an egg and bread.','I go to school with my friend.','In the evening I read a book.','At night I sleep.']},
 {kind:'sentence',id:'L9-R3',focus:'Review',title:'Review: talking with people',titlePs:'تکرار: له خلکو سره خبرې',titleUr:'دہرائی: لوگوں سے بات چیت',goal:'Read and build the dialogue sentences from Level 9.',sentences:['Can I have some bread, please?','Nice to meet you.','Where is the market?','Hello, who is it?','I would like soup, please.']},
 {kind:'story',id:'L9-R4',title:'Level 9 review: A visit to Grandma',titlePs:'تکرار: انا ته ورتګ',titleUr:'دہرائی: نانی کے پاس جانا',goal:'Read a story with the topic words on your own and answer questions.',words:'grandma house garden',
  sentences:['On Friday we went to see Grandma.','Her house is in a village.','It was cold, so I had my scarf.','Grandma made soup for lunch.','We played in her garden with a little lamb.','In the evening we went home.'],
  questions:[['When did we go to see Grandma?','on Friday','موږ کله انا ته لاړو؟','ہم نانی کے پاس کب گئے؟'],['Where is her house?','in a village','د هغې کور چرته دی؟','ان کا گھر کہاں ہے؟'],['What did Grandma make for lunch?','soup','انا د غرمې لپاره څه پاخه کړل؟','نانی نے دوپہر کے کھانے میں کیا بنایا؟']],
  practice:[['Was it cold?','Yes','آیا یخ و؟','کیا ٹھنڈ تھی؟'],['Where did we play?','in her garden','موږ چرته لوبې وکړې؟','ہم کہاں کھیلے؟'],['When did we go home?','in the evening','موږ کله کور ته لاړو؟','ہم گھر کب گئے؟']]}
];
Object.assign(SEG,{an:'a-n',so:null,bend:'b-e-n-d',ten:'t-e-n',stripes:null,black:'b-l-a-ck',ears:'ear-s',strong:'s-t-r-o-ng',kind:null,sits:'s-i-t-s',doctor:null,pray:'p-r-ay',live:'l-i-v-e',goes:'g-oe-s',clothes:null,made:'m-a_e-d',had:'h-a-d',lamb:null,her:'h-er'});
for(const k of ['so','stripes','kind','doctor','clothes','lamb'])delete SEG[k];
for(const k of ['so','stripes','kind','doctor','clothes','lamb','live','is'])if(k!=='is'&&k!=='live')TRICKY.add(k);
delete SEG.live;TRICKY.add('live');
Object.assign(PS,{so:'نو',stripes:'کرښې',kind:'مهربان',doctor:'ډاکټر',clothes:'جامې',lamb:'ورای',live:'اوسېدل',pray:'لمونځ کول',strong:'پیاوړی',black:'تور',bend:'کږول',made:'جوړ کړ'});
// ---------- Level 10: Longer reading and writing ----------
const part=(n,of)=>`part ${n} of ${of}`;
const L10=[
 {kind:'story',id:'L10-01',title:'The lost kite: part 1',titlePs:'ورک پتنګ: لومړۍ برخه',titleUr:'گمشدہ پتنگ: پہلا حصہ',goal:'Read the first part of a longer story and answer questions.',words:'kite wind sky',
  sentences:['It was a windy day.','Ali had a new kite.','It was red and yellow.','Ali and Ayesha went to the park.','The kite flew up into the sky.','It went very high.'],
  questions:[['What kind of day was it?','a windy day','څنګه ورځ وه؟','کیسا دن تھا؟'],['What did Ali have?','a new kite','علي سره څه وو؟','علی کے پاس کیا تھا؟'],['Where did they go?','to the park','دوی چرته لاړل؟','وہ کہاں گئے؟']],
  practice:[['Was the kite red and yellow?','Yes','آیا پتنګ سور او ژیړ و؟','کیا پتنگ لال اور پیلا تھا؟'],['Who went with Ali?','Ayesha','د علي سره څوک لاړ؟','علی کے ساتھ کون گیا؟'],['Where did the kite fly?','into the sky','پتنګ چرته والوت؟','پتنگ کہاں اڑی؟']]},
 {kind:'story',id:'L10-02',title:'The lost kite: part 2',titlePs:'ورک پتنګ: دویمه برخه',titleUr:'گمشدہ پتنگ: دوسرا حصہ',goal:'Read the second part of the story and answer questions.',words:'kite tree',
  sentences:['Then the wind was very strong.','The kite string broke.','The kite flew over the trees.','Ali was sad.','"Where is my kite?" he said.','Ayesha said, "We can look for it."'],
  questions:[['What broke?','the kite string','څه مات شول؟','کیا ٹوٹا؟'],['Where did the kite fly?','over the trees','پتنګ چرته والوت؟','پتنگ کہاں اڑی؟'],['How did Ali feel?','sad','علي څنګه احساس وکړ؟','علی کو کیسا لگا؟']],
  practice:[['Was the wind strong?','Yes','آیا باد پیاوړی و؟','کیا ہوا تیز تھی؟'],['Who said, "We can look for it."?','Ayesha','چا وویل چې موږ یې لټولی شو؟','کس نے کہا کہ ہم اسے ڈھونڈ سکتے ہیں؟'],['What did Ali lose?','his kite','علي څه ورک کړل؟','علی نے کیا کھویا؟']]},
 {kind:'story',id:'L10-03',title:'The lost kite: part 3',titlePs:'ورک پتنګ: درېیمه برخه',titleUr:'گمشدہ پتنگ: تیسرا حصہ',goal:'Read the end of the story and answer questions.',words:'kite garden',
  sentences:['They looked in the park.','They looked near the pond.','Then they saw the kite in a garden.','An old man had it.','He said, "Is this your kite?"','Ali said, "Yes! Thank you very much."'],
  questions:[['Where did they see the kite?','in a garden','دوی پتنګ چرته ولید؟','انہوں نے پتنگ کہاں دیکھی؟'],['Who had the kite?','an old man','پتنګ چا سره و؟','پتنگ کس کے پاس تھی؟'],['What did Ali say?','Yes! Thank you very much.','علي څه وویل؟','علی نے کیا کہا؟']],
  practice:[['Where did they look first?','in the park','دوی اول چرته وکتل؟','انہوں نے پہلے کہاں دیکھا؟'],['Did they look near the pond?','Yes','آیا دوی د ډنډ سره نږدې وکتل؟','کیا انہوں نے تالاب کے پاس دیکھا؟'],['Was Ali happy at the end?','Yes','آیا علي په اخر کې خوشحاله و؟','کیا علی آخر میں خوش تھا؟']]},
 {kind:'sentence',id:'L10-R1',focus:'Review',title:'Review: The lost kite',titlePs:'تکرار: ورک پتنګ',titleUr:'دہرائی: گمشدہ پتنگ',goal:'Read and build sentences from the whole story.',sentences:['Ali had a new kite.','The kite flew up into the sky.','The kite string broke.','They looked in the park.','An old man had it.']},
 {kind:'story',id:'L10-04',title:'A trip to the market: part 1',titlePs:'بازار ته سفر: لومړۍ برخه',titleUr:'بازار کا سفر: پہلا حصہ',goal:'Read the first part of a longer story and answer questions.',words:'market bus',
  sentences:['On Sunday, Mum said, "We need some food."','Ayesha and Mum went to the market.','They went on the bus.','The market was very big.','There were many shops.','Ayesha held Mum by the hand.'],
  questions:[['When did they go?','on Sunday','دوی کله لاړل؟','وہ کب گئے؟'],['How did they go?','on the bus','دوی څنګه لاړل؟','وہ کیسے گئے؟'],['Was the market big?','Yes','آیا بازار لوی و؟','کیا بازار بڑا تھا؟']],
  practice:[['Who said, "We need some food."?','Mum','چا وویل موږ ته خواړه پکار دي؟','کس نے کہا ہمیں کھانا چاہیے؟'],['Who went with Mum?','Ayesha','د مور سره څوک لاړ؟','امی کے ساتھ کون گیا؟'],['Were there many shops?','Yes','آیا ډېر دوکانونه وو؟','کیا بہت سی دکانیں تھیں؟']]},
 {kind:'story',id:'L10-05',title:'A trip to the market: part 2',titlePs:'بازار ته سفر: دویمه برخه',titleUr:'بازار کا سفر: دوسرا حصہ',goal:'Read the second part of the story and answer questions.',words:'fruit banana',
  sentences:['First they went to the fruit shop.','Mum got bananas and oranges.','Then they got rice and eggs.','Ayesha saw a red dress.','"Can I have it, please?" she said.','Mum said, "Not today."'],
  questions:[['Where did they go first?','to the fruit shop','دوی اول چرته لاړل؟','وہ پہلے کہاں گئے؟'],['What did Mum get first?','bananas and oranges','مور اول څه واخیستل؟','امی نے پہلے کیا لیا؟'],['What did Ayesha see?','a red dress','عایشې څه ولیدل؟','عائشہ نے کیا دیکھا؟']],
  practice:[['Did they get rice and eggs?','Yes','آیا دوی وریجې او هګۍ واخیستې؟','کیا انہوں نے چاول اور انڈے لیے؟'],['What did Ayesha ask?','Can I have it, please?','عایشې څه وپوښتل؟','عائشہ نے کیا پوچھا؟'],['What did Mum say?','Not today.','مور څه وویل؟','امی نے کیا کہا؟']]},
 {kind:'story',id:'L10-06',title:'A trip to the market: part 3',titlePs:'بازار ته سفر: درېیمه برخه',titleUr:'بازار کا سفر: تیسرا حصہ',goal:'Read the end of the story and answer questions.',words:'bag bus',
  sentences:['The bags were very heavy.','Ayesha helped Mum with a bag.','They went home on the bus.','Dad opened the door.','"Thank you for the food," he said.','Then Mum gave Ayesha a little gift.'],
  questions:[['Were the bags heavy?','Yes','آیا بکسونه دروند وو؟','کیا تھیلے بھاری تھے؟'],['Who opened the door?','Dad','دروازه چا پرانیسته؟','دروازہ کس نے کھولا؟'],['What did Mum give Ayesha?','a little gift','مور عایشې ته څه ورکړل؟','امی نے عائشہ کو کیا دیا؟']],
  practice:[['Who helped Mum?','Ayesha','د مور سره چا مرسته وکړه؟','امی کی مدد کس نے کی؟'],['How did they go home?','on the bus','دوی څنګه کور ته لاړل؟','وہ گھر کیسے گئے؟'],['What did Dad say?','Thank you for the food.','پلار څه وویل؟','ابو نے کیا کہا؟']]},
 {kind:'sentence',id:'L10-R2',focus:'Review',title:'Review: A trip to the market',titlePs:'تکرار: بازار ته سفر',titleUr:'دہرائی: بازار کا سفر',goal:'Read and build sentences from the whole story.',sentences:['They went on the bus.','There were many shops.','Ayesha saw a red dress.','The bags were very heavy.','Dad opened the door.']},
 {kind:'sentence',id:'L10-07',title:'Writing about me: my name',titlePs:'زما په اړه لیکل: زما نوم',titleUr:'اپنے بارے میں لکھنا: میرا نام',goal:'Build sentences to tell someone who you are.',sentences:['My name is Ali.','I am seven.','I live in a village.','I have a sister.','Her name is Ayesha.']},
 {kind:'sentence',id:'L10-08',title:'Writing about me: what I like',titlePs:'زما په اړه لیکل: زه څه خوښوم',titleUr:'اپنے بارے میں لکھنا: مجھے کیا پسند ہے',goal:'Build sentences about what you like.',sentences:['I like to read.','I like rice and chicken.','My best friend is Ayesha.','I like to play in the park.','I do not like the cold.']},
 {kind:'sentence',id:'L10-09',title:'Writing about me: my day',titlePs:'زما په اړه لیکل: زما ورځ',titleUr:'اپنے بارے میں لکھنا: میرا دن',goal:'Build sentences about your day.',sentences:['I get up in the morning.','I go to school.','I read and write.','I play with my friends.','I go to bed at night.']},
 {kind:'story',id:'L10-10',title:'The big storm: part 1',titlePs:'لوی توپان: لومړۍ برخه',titleUr:'بڑا طوفان: پہلا حصہ',goal:'Read the first part of a longer story and answer questions.',words:'storm cloud rain',
  sentences:['One evening the sky was dark.','There were big black clouds.','Then it started to rain.','The wind was loud.','Ayesha was scared.','Mum said, "Come and sit with me."'],
  questions:[['When was the sky dark?','one evening','اسمان کله تیاره و؟','آسمان کب اندھیرا تھا؟'],['What colour were the clouds?','black','ورېځې څه رنګ وې؟','بادل کس رنگ کے تھے؟'],['Who was scared?','Ayesha','څوک وېرېده؟','کون ڈرا ہوا تھا؟']],
  practice:[['Did it start to rain?','Yes','آیا باران پیل شو؟','کیا بارش شروع ہوئی؟'],['Was the wind loud?','Yes','آیا باد شور کاوه؟','کیا ہوا تیز آواز کر رہی تھی؟'],['What did Mum say?','Come and sit with me.','مور څه وویل؟','امی نے کیا کہا؟']]},
 {kind:'story',id:'L10-11',title:'The big storm: part 2',titlePs:'لوی توپان: دویمه برخه',titleUr:'بڑا طوفان: دوسرا حصہ',goal:'Read the second part of the story and answer questions.',words:'light lamp',
  sentences:['Then the lights went out.','It was very dark.','Dad got a lamp.','Ali got a torch.','They sat in the kitchen.','Mum told them a story.'],
  questions:[['What went out?','the lights','څه مړ شول؟','کیا بجھ گیا؟'],['What did Dad get?','a lamp','پلار څه راوړل؟','ابو کیا لائے؟'],['Where did they sit?','in the kitchen','دوی چرته کېناستل؟','وہ کہاں بیٹھے؟']],
  practice:[['Was it dark?','Yes','آیا تیاره وه؟','کیا اندھیرا تھا؟'],['What did Ali get?','a torch','علي څه راوړل؟','علی کیا لایا؟'],['What did Mum tell them?','a story','مور دوی ته څه وویل؟','امی نے انہیں کیا سنایا؟']]},
 {kind:'story',id:'L10-12',title:'The big storm: part 3',titlePs:'لوی توپان: درېیمه برخه',titleUr:'بڑا طوفان: تیسرا حصہ',goal:'Read the end of the story and answer questions.',words:'sun morning',
  sentences:['In the morning the storm was over.','The sun came out.','A big tree was down in the street.','Dad and the man next door cut it up.','Ali and Ayesha helped.','Then they all had tea.'],
  questions:[['When was the storm over?','in the morning','توپان کله پای ته ورسېد؟','طوفان کب ختم ہوا؟'],['What was down in the street?','a big tree','په کوڅه کې څه پرېوتي وو؟','گلی میں کیا گرا ہوا تھا؟'],['What did they all have?','tea','دوی ټولو څه وڅښل؟','ان سب نے کیا پیا؟']],
  practice:[['Did the sun come out?','Yes','آیا لمر راووت؟','کیا سورج نکلا؟'],['Who helped Dad?','Ali and Ayesha','د پلار سره چا مرسته وکړه؟','ابو کی مدد کس نے کی؟'],['Who cut up the tree?','Dad and the man next door','ونه چا پرې کړه؟','درخت کس نے کاٹا؟']]},
 {kind:'sentence',id:'L10-R3',focus:'Review',title:'Review: The big storm',titlePs:'تکرار: لوی توپان',titleUr:'دہرائی: بڑا طوفان',goal:'Read and build sentences from the whole story.',sentences:['There were big black clouds.','The wind was loud.','Dad got a lamp.','The sun came out.','Ali and Ayesha helped.']},
 {kind:'sentence',id:'L10-13',title:'Joining sentences',titlePs:'جملې یو ځای کول',titleUr:'جملے جوڑنا',goal:'Join two ideas into one sentence.',sentences:['I was cold, so I got my coat.','It was dark, so we got a lamp.','I like apples and I like bananas.','The kite went up but the string broke.','I am happy because it is Friday.']},
 {kind:'sentence',id:'L10-14',title:'Writing three sentences',titlePs:'درې جملې لیکل',titleUr:'تین جملے لکھنا',goal:'Build three sentences that tell a little story about you.',sentences:['Today I went to the park.','I played with my friend.','Then we went home for lunch.','Yesterday it was rainy.','I read a book in my room.']},
 {kind:'sentence',id:'L10-R4',focus:'Review',title:'Review: writing about me',titlePs:'تکرار: زما په اړه لیکل',titleUr:'دہرائی: اپنے بارے میں لکھنا',goal:'Build the sentences about yourself from Level 10.',sentences:['My name is Ali.','I like to read.','I go to school.','I play with my friends.','Today I went to the park.']},
 {kind:'story',id:'L10-T1',title:'Final reading test: The new friend',titlePs:'وروستۍ د لوستلو ازموینه: نوی ملګری',titleUr:'آخری پڑھائی کا امتحان: نیا دوست',goal:'Read a longer story on your own and answer questions: the end of the course.',words:'friend school',
  sentences:['On Monday a new girl came to our school.','Her name was Sara.','She sat next to Ayesha.','At first Sara was sad.','She did not know anyone.','Ayesha said, "Do you want to play with me?"','They played in the playground.','Now Sara and Ayesha are best friends.'],
  questions:[['When did Sara come to the school?','on Monday','سارا کله ښوونځي ته راغله؟','سارہ اسکول کب آئی؟'],['Who did Sara sit next to?','Ayesha','سارا د چا سره کېناسته؟','سارہ کس کے ساتھ بیٹھی؟'],['Why was Sara sad?','She did not know anyone.','سارا ولې خفه وه؟','سارہ کیوں اداس تھی؟']],
  practice:[['Who was the new girl?','Sara','نوې نجلۍ څوک وه؟','نئی لڑکی کون تھی؟'],['Where did they play?','in the playground','دوی چرته لوبې وکړې؟','وہ کہاں کھیلے؟'],['Are they best friends now?','Yes','آیا دوی اوس ښه ملګرې دي؟','کیا وہ اب پکی سہیلیاں ہیں؟']]}
];
Object.assign(SEG,{string:'s-t-r-i-ng',broke:'b-r-o_e-k',pond:'p-o-n-d',man:'m-a-n',held:'h-e-l-d',got:'g-o-t',saw:'s-aw',sat:'s-a-t',dark:'d-ar-k',started:'s-t-ar-t-ed',torch:'t-or-ch',cut:'c-u-t',best:'b-e-s-t',sara:null,want:null,anyone:null,gave:'g-a_e-v',lights:'l-igh-t-s',clouds:'c-l-ou-d-s',bananas:'b-a-n-a-n-a-s',oranges:null,eggs:null,bags:'b-a-g-s',trees:'t-r-ee-s',friends:null,feel:'f-ee-l'});
for(const k of ['sara','want','anyone','oranges','eggs','friends'])delete SEG[k];
for(const k of ['sara','want','anyone','oranges','eggs','friends','colour','scared','told','came','he','his','them','mum','did','got'])TRICKY.add(k);
for(const k of ['his','them','he','got','did','came','mum'])TRICKY.delete(k);
Object.assign(SEG,{came:'c-a_e-m',his:null});delete SEG.his;
Object.assign(PS,{string:'تار',broke:'مات شو',pond:'ډنډ',man:'سړی',held:'ونیوه',dark:'تیاره',started:'پیل شو',cut:'پرې کول',best:'تر ټولو ښه',sara:'سارا',want:'غوښتل',anyone:'هېڅوک',gave:'ورکړل',colour:'رنګ',scared:'وېرېدلی',told:'وویل',came:'راغی',feel:'احساس کول',oranges:'مالټې',eggs:'هګۍ',friends:'ملګري'});
TRICKY.add('his');PS.his='د هغه';

// Words first read in Levels 7 to 10 that are not in the lists above.
Object.assign(SEG,{river:'r-i-v-er',but:'b-u-t',plays:'p-l-ay-s',days:'d-ay-s',make:'m-a_e-k',yellow:'y-e-ll-ow~',shops:'sh-o-p-s',ask:'a-s-k',story:'s-t-or-y~',tell:'t-e-ll',yesterday:'y-e-s-t-er-d-ay',by:'b-y^'});
for(const k of ['doing','lose','give'])TRICKY.add(k);
Object.assign(PS,{river:'سیند',but:'خو',doing:'کول',plays:'لوبې کوي',days:'ورځې',make:'جوړول',yellow:'ژیړ',shops:'دوکانونه',ask:'پوښتل',story:'کیسه',tell:'ویل',yesterday:'پرون',by:'په',lose:'ورکول',give:'ورکول'});
// ---------- Put the levels together ----------
const LEVELS=[
 {number:7,title:'More spellings and tricky words',specs:L7,units:[['New spellings for long vowels',['L7-01','L7-02','L7-03','L7-04','L7-05','L7-R1']],['air, ear, ore and silent letters',['L7-06','L7-07','L7-08','L7-09','L7-10','L7-R2']],['Tricky words',['L7-11','L7-12','L7-13','L7-14','L7-R3']],['Longer words and a story',['L7-15','L7-16','L7-R4']]]},
 {number:8,title:'Sentences and short paragraphs',specs:L8,units:[['Now and before',['L8-01','L8-02','L8-03','L8-04','L8-05','L8-06','L8-07','L8-08','L8-09','L8-R1']],['Can, have and there is',['L8-10','L8-11','L8-12','L8-13','L8-14','L8-R2']],['Talking and reading paragraphs',['L8-15','L8-16','L8-17','L8-18','L8-R3']]].map(([t,ids])=>[t,ids])},
 {number:9,title:'Everyday topics',specs:L9,units:[['Family, body, clothes and food',['L9-01','L9-02','L9-03','L9-04','L9-05','L9-06','L9-07','L9-08','L9-09','L9-R1']],['Animals, time and places',['L9-10','L9-11','L9-12','L9-13','L9-R2']],['Talking with people',['L9-14','L9-15','L9-16','L9-R3','L9-R4']]]},
 {number:10,title:'Longer reading and writing',specs:L10,units:[['The lost kite',['L10-01','L10-02','L10-03','L10-R1']],['A trip to the market',['L10-04','L10-05','L10-06','L10-R2']],['Writing about me',['L10-07','L10-08','L10-09']],['The big storm',['L10-10','L10-11','L10-12','L10-R3']],['Writing and the final test',['L10-13','L10-14','L10-R4','L10-T1']]]}
];
let prev=course.lessons.at(-1);const added=[];
for(const lv of LEVELS){
 const made=lv.specs.map(s=>make(s,lv.number)),byId=new Map(made.map(l=>[l.id,l]));
 const units=lv.units.map(([title,ids],i)=>{const id=`L${lv.number}-U${i+1}`;ids.forEach(x=>{if(!byId.has(x))throw Error('Unknown lesson '+x);byId.get(x).unit=id;});return {id,title,lessonIds:ids};});
 const ordered=units.flatMap(u=>u.lessonIds.map(x=>byId.get(x)));
 if(ordered.length!==made.length)throw Error(`Level ${lv.number}: every lesson must be in a unit`);
 course.levels.push({id:`level-${lv.number}`,number:lv.number,title:lv.title,objectives:ordered.map(l=>l.goal),units});
 ordered.forEach(l=>{l.prerequisiteLessonIds=[prev.id];prev=l;});
 course.lessons.push(...ordered);added.push(...ordered);
}
if(process.env.LIST){console.log('Missing:',[...MISSING].join(' '));process.exit(0);}
// A new word is introduced in the first lesson that lists it or reads it.
const read=l=>[...l.content.sentences,...(l.content.story?.sentences||[]),...[...(l.content.story?.questions||[]),...(l.content.story?.practiceQuestions||[])].flatMap(q=>[q.question,String(q.answer)])].flatMap(sentenceWords);
for(const w of lexicon.values()){
 if(!w.fresh)continue;delete w.fresh;
 const first=added.find(l=>l.content.wordIds.includes(w.id)||l.content.trickyWordIds.includes(w.id)||read(l).includes(w.id));
 if(!first)throw Error(`${w.id} is never used`);w.introducedAt=first.id;
}
// A tricky word must be taught (listed) in the lesson where it is first read: add it to that lesson's tricky
// words and to its listening step, so the child hears and sees it before reading it in a sentence.
const listed=new Set(course.lessons.filter(l=>!added.includes(l)).flatMap(l=>[...l.content.wordIds,...l.content.trickyWordIds]));
for(const l of added){
 for(const id of [...l.content.wordIds,...l.content.trickyWordIds])listed.add(id);
 const fresh=[...new Set(read(l))].filter(id=>lexicon.get(id)?.category==='common_exception'&&!listed.has(id));
 if(!fresh.length)continue;
 l.content.trickyWordIds=[...l.content.trickyWordIds,...fresh];fresh.forEach(id=>listed.add(id));
 for(const a of l.activities)if(['GuidedListen','TrickyWordMap'].includes(a.type)&&Array.isArray(a.content?.wordIds))a.content.wordIds=[...new Set([...a.content.wordIds,...fresh])];
}
course.lexicon=[...lexicon.values()];
course.enrichmentLevels7to10={id:'2026-12-19-levels-7-10',requestedBy:'project owner',date:'2026-12-19',pendingReview:['Every Pashto and Urdu line marked check (docs/beginner-course-phase1/pashto-check-levels-7-10.md)','New English words, sentences, stories and questions','New sound recordings (air, ear) and every new word and sentence clip']};
manifest.recordingCount=manifest.recordings.length;
await writeFile(cUrl,JSON.stringify(course,null,2)+'\n');await writeFile(mUrl,JSON.stringify(manifest,null,2)+'\n');
const md=['# New Pashto and Urdu for review — Levels 7 to 10','','Every line below is new and is a draft. Correct the Pashto and Urdu; the English is what it should mean.','','| Where | English | Pashto (check) | Urdu (check) |','|---|---|---|---|',...toCheck.map(x=>`| ${x.where} | ${x.en} | ${x.ps} | ${x.ur} |`),''];
await writeFile(new URL('docs/beginner-course-phase1/pashto-check-levels-7-10.md',root),md.join('\n'));
// Urdu help for the story questions, keyed by their Pashto line (merged with the earlier stories').
const urFile=new URL('src/ustad/locales/storyQuestionsUr.js',root),{storyQuestionUrdu}=await import(urFile);
await writeFile(urFile,`// Urdu drafts for the story questions, keyed by their Pashto help line (scripts/add-story-practice.mjs, scripts/add-levels-7-10.mjs).\nexport const storyQuestionUrdu=${JSON.stringify({...storyQuestionUrdu,...UR_QUESTIONS},null,1)};\n`);
console.log(`Levels 7 to 10: ${added.length} lessons, ${NEW_GPCS.length} new spellings. Words: ${course.lexicon.length}. Audio entries: ${manifest.recordings.length}. Lines to check: ${toCheck.length}.`);
