import test from 'node:test';
import assert from 'node:assert/strict';
import {Brief,parseKit,preserveReleaseName,titleSimilarity,validatePublish} from '../server/domain.js';
import {sampleBrief,sampleKit} from '../src/data.js';

test('valid release kit preserves multilingual hashtags and removes duplicates',()=>{
 const kit=parseKit({...sampleKit,hashtags:[{tag:'#संगीत',reason:'Language'},{tag:'#Music',reason:'Genre'},{tag:'#music',reason:'Duplicate'}]});
 assert.deepEqual(kit.hashtags.map(h=>h.tag),['#संगीत','#Music']);
});

test('provider hashtags missing the # prefix become usable without accepting phrases',()=>{
 const kit=parseKit({...sampleKit,hashtags:[{tag:' ShortFilm ',reason:'Format'},{tag:'संगीत',reason:'Language'},{tag:'#ShortFilm',reason:'Duplicate'}]});
 assert.deepEqual(kit.hashtags.map(h=>h.tag),['#ShortFilm','#संगीत']);
 assert.throws(()=>parseKit({...sampleKit,hashtags:[{tag:'short film',reason:'Invalid phrase'},{tag:'Film',reason:'Format'},{tag:'Music',reason:'Genre'}]}));
});

test('an overlong editorial explanation does not discard usable generated copy',()=>{
 const raw={...sampleKit,thumbnailReason:'Keep the supplied artwork. '+('Explain the visual choice clearly. '.repeat(40)),titles:sampleKit.titles.map(t=>({...t,reason:'This is an editorial reason. '.repeat(40)}))};
 const kit=parseKit(raw);
 assert.equal(kit.description,sampleKit.description);
 assert.deepEqual(kit.titles.map(t=>t.text),sampleKit.titles.map(t=>t.text));
 assert.ok(kit.thumbnailReason.startsWith('Keep the supplied artwork.') && kit.thumbnailReason.length<=600);
 assert.ok(kit.titles.every(t=>t.reason.length<=500));
 assert.throws(()=>parseKit({...raw,thumbnailReason:42}));
});
test('rejects empty briefs, malformed hashtags and overlong generated titles',()=>{
 assert.throws(()=>Brief.parse({...sampleBrief,synopsis:''}));
 assert.throws(()=>parseKit({...sampleKit,titles:sampleKit.titles.map(t=>({...t,text:'x'.repeat(101)}))}));
 assert.throws(()=>parseKit({...sampleKit,hashtags:[{tag:'#not a hashtag',reason:'Bad'},{tag:'#Film',reason:'Good'},{tag:'#Music',reason:'Good'}]}));
});
test('title comparison is insensitive to punctuation and case without claiming global uniqueness',()=>{
 assert.equal(titleSimilarity('The Last Train','THE LAST TRAIN!'),1);
 assert.equal(titleSimilarity('Rain in Mumbai','Summer in Paris'),.2);
 assert.equal(titleSimilarity('','Rain'),0);
});
test('an official release name survives creative title generation and the length limit',()=>{
 const kit=preserveReleaseName({...sampleKit,titles:[{text:'A different creative headline',approach:'Cinematic',reason:'Mood'},{text:'x'.repeat(98),approach:'Searchable',reason:'Topic'}]},'The Last Train');
 assert.ok(kit.titles.every(t=>t.text.includes('The Last Train') && t.text.length<=100));
 assert.deepEqual(preserveReleaseName(sampleKit,''),sampleKit);
});
const upload={title:'A release',description:'A short description.',privacy:'private',madeForKids:false,approved:true};
test('publication requires explicit approval and an audience decision',()=>{
 assert.equal(validatePublish(upload).privacy,'private');
 assert.throws(()=>validatePublish({...upload,approved:false}));
 const {madeForKids,...missingAudience}=upload;assert.throws(()=>validatePublish(missingAudience));
 assert.throws(()=>validatePublish({...upload,title:'A <bad> title'}));
});
test('schedules require a future time and initially private visibility',()=>{
 const future=new Date(Date.now()+3600000).toISOString();
 assert.equal(validatePublish({...upload,publishAt:future}).publishAt,future);
 assert.throws(()=>validatePublish({...upload,publishAt:future,privacy:'public'}));
 assert.throws(()=>validatePublish({...upload,publishAt:'not a date'}));
 assert.throws(()=>validatePublish({...upload,publishAt:new Date(Date.now()-1000).toISOString()}));
});
