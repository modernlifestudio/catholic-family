
// Build 17: rewrite profiles of saints that were already in the roster before Build 17.
// Source: content/b17/older-*.txt, same line format as saints-*.txt. Existing profile files are overwritten in place.
import fs from 'node:fs'; import path from 'node:path';
const AGES=['2-4','5-7','8-11','12-14','15-18'];
const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
const human=d=>{ if(!/^\d\d-\d\d$/.test(d)) return 'moveable feast'; const [m,dd]=d.split('-').map(Number); return dd+' '+months[m-1]; };
const roster=JSON.parse(fs.readFileSync('content/shared/saints-roster.json','utf8'));
const byId=new Map(roster.saints.map(s=>[s.id,s]));
const num=f=>parseInt(f.replace(/\D/g,''),10);
const files=fs.readdirSync('content/b17').filter(f=>/^older-\d+\.txt$/.test(f)).sort((a,b)=>num(a)-num(b));
const index=new Map();
for(const age of AGES){ const dir=path.join('content/content/saints/profiles',age); for(const f of fs.readdirSync(dir)){ const t=fs.readFileSync(path.join(dir,f),'utf8'); const m=t.match(/^saint_id:\s*"?([^"\n]+)"?/m); if(m) index.set(m[1].trim()+'|'+age, path.join(dir,f)); } }
const fixes=new Map();
for(const f of fs.readdirSync('content/b17').filter(f=>/^older-fixes-\d+\.txt$/.test(f))) for(const line of fs.readFileSync('content/b17/'+f,'utf8').split('\n')){ if(!line.trim()) continue; const [id,age,body]=line.split(' || '); if(!AGES.includes(age)||!body) throw new Error('bad fix '+line.slice(0,50)); fixes.set(id+'|'+age, body); }
const PRAY={'holy-family':'Jesus, Mary and Joseph, bless our family. Amen.','lateran':'Glory be to the Father, and to the Son, and to the Holy Spirit. Amen.'};
let n=0; const thin=[];
for(const f of files) for(const line of fs.readFileSync('content/b17/'+f,'utf8').split('\n')){ if(!line.trim()) continue;
  const p=line.split(' || '); if(p.length!==13) throw new Error('bad fields '+line.slice(0,60));
  const [date,id,name,role,lived,place,pat,scr,...prof]=p; const r=byId.get(id); if(!r) throw new Error('unknown saint '+id);
  if(r.added_in==='build17') throw new Error('build17 saint in older file '+id);
  prof.forEach((pr0,i)=>{ const age=AGES[i]; const pr=fixes.get(id+'|'+age) ?? pr0; const [text,tryIt]=pr.split(' >> ').map(x=>(x||'').trim());
    const min=i>=2?[60,25]:[25,12]; if(text.length<min[0]||(tryIt||'').length<min[1]) thin.push(id+':'+age);
    const fd=r.feast_date; const pray = PRAY[id] ?? (age==='2-4' && !/Lord|Marian|BVM|Solemnity|Feast|Commemoration/.test(role) ? 'Dear Jesus, help me love You like '+name.replace(/^(Saints?|Blessed|St) /,'')+'. Amen.' : (/\bLord\b|Christ\b|Sacred Heart|Body and Blood|Holy Name of Jesus|Transfiguration|Holy Cross|Lateran|All Souls/.test(name) ? 'Glory be to the Father, and to the Son, and to the Holy Spirit. Amen.' : name+', pray for us.'));
    const body=['---','id: saint-profile-'+id+'-'+age,'saint_id: '+id,'age_group: "'+age+'"','title: '+JSON.stringify(r.name),'feast_date: "'+fd+'"','one_liner: '+JSON.stringify(text.split(/(?<=\.)\s/)[0]),'scripture_refs: '+JSON.stringify([scr]),'ccc_refs: ["946-962"]','sources: ["Roman Martyrology (2004)", "General Roman Calendar and national calendars of England and Wales, Scotland and Ireland"]','review_status: approved_draft','rewritten_in: build17','---','',
      '# '+r.name,'**Feast:** '+human(fd)+(age==='2-4'?'':'  \n**Lived:** '+lived+(place&&place!=='—'?'  \n**Place:** '+place:'')),'',text,'','**Try this:** '+tryIt,'','**Pray:** '+pray,''].join('\n');
    const target=index.get(id+'|'+age) ?? path.join('content/content/saints/profiles',age,'b17r-'+id+'.md');
    fs.writeFileSync(target, body); });
  n++; }
console.log('rewrote',n,'older saints; thin',thin.length,thin.join(' '));
if(thin.length) process.exitCode=1;
