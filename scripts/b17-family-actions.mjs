import fs from 'node:fs';
const AGES=['2-4','5-7','8-11','12-14','15-18'];
const weeks=[]; const seen=new Set();
for(const f of ['family-actions-1.txt','family-actions-2.txt']) for(const line of fs.readFileSync('content/b17/'+f,'utf8').split('\n')){ if(!line.trim())continue;
 const p=line.split(' || '); if(p.length!==6) throw new Error('bad line '+line.slice(0,40));
 const week=Number(p[0]); const actions={}; p.slice(1).forEach((t,i)=>{ t=t.trim(); if(t.length<40) throw new Error('thin '+week+' '+AGES[i]); if(seen.has(t)) throw new Error('dup '+t); seen.add(t); actions[AGES[i]]=t; });
 weeks.push({week,actions}); }
weeks.sort((a,b)=>a.week-b.week);
if(weeks.length!==52||weeks.some((w,i)=>w.week!==i+1)) throw new Error('need weeks 1-52');
fs.writeFileSync('src/generated/family-actions.json', JSON.stringify({version:1,source:'content/b17/family-actions-*.txt',weeks})+'\n');
console.log('family actions', weeks.length*5);
