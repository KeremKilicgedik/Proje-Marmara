'use strict';
// Model-level regressions for the existing bilingual review editor. No browser,
// network or permanent user data is needed; browser interaction is checked separately.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const data=JSON.parse(read('data.json'));
const statistics=JSON.parse(read('statistics.json'));
const fixtureCommentPolicy=JSON.parse(read('comment_policy.json'));
const nodes=new Map();
function node(id){
 if(!nodes.has(id))nodes.set(id,{value:'',textContent:'',innerHTML:'',dataset:{},hidden:false,disabled:false,open:id==='modal',addEventListener(){},setAttribute(){},querySelectorAll(){return []}});
 return nodes.get(id);
}
const document={getElementById:node,addEventListener(){},querySelectorAll(){return []}};
const sandbox={document,window:{AI_COMPASS_PREVIEW:true,addEventListener(){}},URL,console,data,statistics,fixtureCommentPolicy,matchMedia:()=>({matches:false,addEventListener(){}}),setTimeout,clearTimeout};
vm.createContext(sandbox);
const source=read('app.js').replace(/^init\(\);\s*$/m,'');
vm.runInContext(source+'\nconfigureCommentPolicy(fixtureCommentPolicy);tools=data;stats=statistics;renderModalReviews=()=>{};',sandbox);
const run=code=>vm.runInContext(code,sandbox);
const json=code=>JSON.parse(run('JSON.stringify('+code+')'));

(async()=>{
 const expected={coding:'First line\nSecond line',education:'Education note'};
 for(const from of ['tr','en'])for(const to of ['tr','en']){
  sandbox.from=from;sandbox.to=to;sandbox.comments=expected;
  const parsed=JSON.parse(run("language=from;const savedText=composeReviewComment('Overall note',comments);language=to;JSON.stringify(parseReviewComment(savedText))".replace('const savedText=','var savedText=')));
  assert.deepEqual(parsed,{overall:'Overall note',byCat:expected},from+' -> '+to+' preserves per-use-case comments and line breaks');
 }
 run("reviewDraft={overall:0,categories:{},categoryComments:{}};updatePicker('coding',4)");
 assert.equal(json('reviewDraft').categories.coding,4,'A hidden use-case picker still updates the review model');
 sandbox.toolId=data[0].id;
 run("language='tr';modalId=toolId;modalVersion=1;reviewDraft={overall:0,categories:{},categoryComments:{}};storage.setItem('compass_personal_ratings',JSON.stringify({[toolId]:{rating:5,categories:{coding:4,education:3},comment:composeReviewComment('Existing overall',{coding:'Existing category'})}}))");
 await run('loadReviews(toolId,1)');
 assert.deepEqual(json('reviewDraft.categories'),{coding:4,education:3},'Loading an existing review keeps ratings whose picker is not currently rendered');
 node('comment').value='Edited overall';
 await run('saveReview()');
 let stored=json('personalRatings()[toolId]');
 assert.deepEqual(stored.categories,{coding:4,education:3},'Editing only the overall comment does not erase use-case ratings');
 assert.equal(json('parseReviewComment(personalRatings()[toolId].comment)').byCat.coding,'Existing category');
 const before=JSON.stringify(stored);
 node('comment').value='a'.repeat(500);
 run("reviewDraft.categoryComments={coding:'b'.repeat(300)}");
 await run('saveReview()');
 assert.equal(JSON.stringify(json('personalRatings()[toolId]')),before,'An over-limit combined comment must leave the saved review unchanged');
 assert.match(node('reviewMessage').textContent,/500/,'The existing message field explains the combined limit');
 assert.equal(node('submitReview').disabled,false,'Over-limit validation leaves the editor usable');
 node('comment').value='a'.repeat(500);
 run('reviewDraft.categoryComments={}');
 await run('saveReview()');
 stored=json('personalRatings()[toolId]');
 assert.equal(stored.comment.length,500,'A valid comment at the limit is preserved in full');
 console.log('PASS: TR/EN and multiline comment round trips, hidden use-case ratings, edit persistence and non-destructive length validation.');
})().catch(error=>{console.error(error);process.exitCode=1;});
