
import fs from 'node:fs'; import path from 'node:path';
const ROOT = process.cwd();
const AGES=['2-4','5-7','8-11','12-14','15-18'];
const num=f=>parseInt(f.replace(/\D/g,''),10);
const files=fs.readdirSync('content/b17').filter(f=>/^saints-\d+\.txt$/.test(f)).sort((a,b)=>num(a)-num(b));
const map=new Map();
for(const f of files){ for(const line of fs.readFileSync('content/b17/'+f,'utf8').split('\n')){ if(!line.trim())continue;
 const p=line.split(' || '); if(p.length!==13) throw new Error('bad fields '+p.length+' '+line.slice(0,60));
 const [date,id,name,role,lived,place,pat,scr,...prof]=p; map.set(id,{date,id,name,role,lived,place,patronage:pat.split(';').filter(x=>x&&x!=='—'),scr,prof}); } }
const fixes=new Map();
for(const f of fs.readdirSync('content/b17').filter(f=>/^fixes-\d+\.txt$/.test(f)).sort((a,b)=>num(a)-num(b))){ for(const line of fs.readFileSync('content/b17/'+f,'utf8').split('\n')){ if(!line.trim())continue; const [id,age,body]=line.split(' || '); if(!map.has(id)||!AGES.includes(age)||!body) throw new Error('bad fix '+line.slice(0,60)); map.get(id).prof[AGES.indexOf(age)]=body; } }
const rosterPath='content/shared/saints-roster.json'; const roster=JSON.parse(fs.readFileSync(rosterPath,'utf8'));
roster.saints=roster.saints.filter(s=>s.added_in!=='build17');
const existing=new Set(roster.saints.map(s=>s.id));
const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
const human=d=>{const [m,dd]=d.split('-').map(Number); return dd+' '+months[m-1];};
let added=0; const thin=[];
for(const s of map.values()){
 if(existing.has(s.id)) throw new Error('dup id '+s.id);
 roster.saints.push({id:s.id,name:s.name,feast_date:s.date,role:s.role,patronage:s.patronage,priority_for_weekly_stories:false,review_status:'approved_draft',lived:s.lived,place:s.place,added_in:'build17'});
 s.prof.forEach((pr,i)=>{ const age=AGES[i]; const [text,tryIt]=pr.split(' >> ').map(x=>x.trim()); if(!tryIt) throw new Error('no try '+s.id+age);
  const min=i>=2?[60,25]:[25,12]; if(text.length<min[0]||tryIt.length<min[1]) thin.push(s.id+':'+age);
  const pray = age==='2-4' ? (s.role==='Marian Title'? s.name+', pray for us.' : 'Dear Jesus, help me love You like '+s.name.replace(/^(Saints?|Blessed) /,'')+'. Amen.') : (/Marian Title/.test(s.role)? s.name+', pray for us.' : s.name+', pray for us.');
  const fm=['---','id: saint-profile-'+s.id+'-'+age,'saint_id: '+s.id,'age_group: "'+age+'"','title: '+JSON.stringify(s.name),'feast_date: "'+s.date+'"','one_liner: '+JSON.stringify(text.split(/(?<=\.)\s/)[0]),'scripture_refs: '+JSON.stringify([s.scr]),'ccc_refs: ["946-962"]','sources: ["Roman Martyrology (2004)", "General Roman Calendar and national calendars of England and Wales, Scotland and Ireland"]','review_status: approved_draft','---','',
  '# '+s.name, '**Feast:** '+human(s.date)+(age==='2-4'?'':'  \n**Lived:** '+s.lived+(s.place&&s.place!=='—'?'  \n**Place:** '+s.place:'')),'',text,'','**Try this:** '+tryIt,'','**Pray:** '+pray,''].join('\n');
  const dir=path.join('content/content/saints/profiles',age); fs.writeFileSync(path.join(dir,'b17-'+s.date+'-'+s.id+'.md'),fm); });
 added++; }
roster.count = roster.saints.length;
fs.writeFileSync(rosterPath, JSON.stringify(roster,null,2)+'\n');
console.log('added',added,'thin',thin.length, thin.join(' '));
if(thin.length) process.exitCode=1;
