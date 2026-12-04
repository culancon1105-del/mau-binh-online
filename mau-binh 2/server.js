const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const rooms = new Map();
const SUITS = ['♠','♥','♦','♣'];
const deck = () => Array.from({length:52},(_,i)=>({id:i,rank:2+i%13,suit:SUITS[Math.floor(i/13)]}));
function shuffled(){const d=deck();for(let i=d.length-1;i>0;i--){const j=crypto.randomInt(i+1);[d[i],d[j]]=[d[j],d[i]];}return d;}
function compare(a,b){for(let i=0;i<Math.max(a.length,b.length);i++){const delta=(a[i]??0)-(b[i]??0);if(delta)return Math.sign(delta);}return 0;}
function rank(cards){
 const vals=cards.map(c=>c.rank).sort((a,b)=>b-a); const counts=new Map();vals.forEach(v=>counts.set(v,(counts.get(v)||0)+1));
 const groups=[...counts].sort((a,b)=>b[1]-a[1]||b[0]-a[0]); const g=groups.map(x=>x[0]);
 if(cards.length===3){if(groups[0][1]===3)return [3,...g];if(groups[0][1]===2)return [1,...g];return [0,...vals];}
 const flush=cards.every(c=>c.suit===cards[0].suit);const straight=counts.size===5&&(vals[0]-vals[4]===4?vals[0]:vals.join(',')==='14,5,4,3,2'?5:0);
 if(flush&&straight)return [8,straight];if(groups[0][1]===4)return [7,...g];if(groups[0][1]===3&&groups[1][1]===2)return [6,...g];if(flush)return [5,...vals];if(straight)return [4,straight];if(groups[0][1]===3)return [3,...g];if(groups[0][1]===2&&groups[1][1]===2)return [2,...g];if(groups[0][1]===2)return [1,...g];return [0,...vals];
}
const names=['Mậu thầu','Đôi','Thú','Sám','Sảnh','Thùng','Cù lũ','Tứ quý','Thùng phá sảnh'];
function validOrder(hands){const r=hands.map(rank);return compare(r[0],r[1])<=0&&compare(r[1],r[2])<=0;}
function score(players){const results=players.map(p=>({id:p.id,name:p.name,hands:p.arranged,types:p.arranged.map(h=>names[rank(h)[0]]),foul:!validOrder(p.arranged),delta:0,vs:[]}));
 for(let i=0;i<results.length;i++)for(let j=i+1;j<results.length;j++){let a=results[i],b=results[j],parts=[0,0,0],s=0;if(a.foul&&b.foul){}else if(a.foul||b.foul){s=a.foul?-6:6;parts.fill(a.foul?-1:1);}else{parts=a.hands.map((h,k)=>compare(rank(h),rank(b.hands[k])));s=parts.reduce((x,y)=>x+y,0);if(Math.abs(s)===3)s*=2;}a.delta+=s;b.delta-=s;a.vs.push({id:b.id,name:b.name,parts,points:s});b.vs.push({id:a.id,name:a.name,parts:parts.map(x=>-x),points:-s});}
 return results;}
function fail(message,status=400){throw Object.assign(new Error(message),{status});}
const cleanName=n=>String(n||'').trim().slice(0,24);
const token=()=>crypto.randomBytes(24).toString('hex');
function addPlayer(room,name){const p={id:crypto.randomUUID(),token:token(),name,score:0,hand:[],arranged:null};room.players.push(p);return p;}
function publicState(r,p){return {code:r.code,phase:r.phase,round:r.round,host:r.host,me:p.id,players:r.players.map(x=>({id:x.id,name:x.name,score:x.score,ready:!!x.arranged})),hand:p.hand,arranged:p.arranged,results:r.phase==='result'?r.results:null};}
function begin(r){const d=shuffled();r.round++;r.phase='playing';r.results=null;r.players.forEach((p,i)=>{p.hand=d.slice(i*13,i*13+13);p.arranged=null;});}
function complete(r){if(r.players.every(p=>p.arranged)){r.results=score(r.players);r.players.forEach(p=>p.score+=r.results.find(x=>x.id===p.id).delta);r.phase='result';}}
async function body(req){let str='';for await(const c of req){str+=c;if(str.length>16000)fail('Dữ liệu quá lớn',413);}try{return JSON.parse(str||'{}');}catch{fail('Dữ liệu không hợp lệ');}}
function json(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));}
async function handler(req,res){try{const url=new URL(req.url,'http://localhost');const route=url.pathname;
 if(route.startsWith('/api/')){let b=req.method==='POST'?await body(req):{};let r,p;
  if(route==='/api/create'&&req.method==='POST'){const name=cleanName(b.name);if(!name)fail('Nhập tên trước.');let code;do{code=crypto.randomBytes(4).toString('hex').slice(0,6).toUpperCase();}while(rooms.has(code));r={code,phase:'lobby',round:0,players:[],results:null,touched:Date.now()};p=addPlayer(r,name);r.host=p.id;rooms.set(code,r);return json(res,200,{token:p.token,state:publicState(r,p)});}
  if(route==='/api/join'&&req.method==='POST'){r=rooms.get(String(b.code||'').trim().toUpperCase());if(!r)fail('Không tìm thấy phòng.',404);if(r.phase!=='lobby'||r.players.length>=4)fail('Phòng đã đầy hoặc đang chơi.');const name=cleanName(b.name);if(!name)fail('Nhập tên trước.');p=addPlayer(r,name);r.touched=Date.now();return json(res,200,{token:p.token,state:publicState(r,p)});}
  r=rooms.get(String(url.searchParams.get('room')||b.code||'').toUpperCase());if(!r)fail('Phòng không còn tồn tại.',404);p=r.players.find(x=>x.token===req.headers.authorization);if(!p)fail('Phiên chơi không hợp lệ.',401);r.touched=Date.now();
  if(route==='/api/state'&&req.method==='GET')return json(res,200,publicState(r,p));
  if(req.method!=='POST')fail('Không hỗ trợ.',405);
  if(route==='/api/start'){if(r.host!==p.id)fail('Chỉ chủ phòng được chia bài.',403);if(r.players.length!==4||!['lobby','result'].includes(r.phase))fail('Cần đủ 4 người và kết thúc ván trước.');begin(r);}
  else if(route==='/api/submit'){if(r.phase!=='playing'||b.round!==r.round)fail('Ván này đã kết thúc hoặc thay đổi.');if(p.arranged)fail('Bạn đã chốt bài.');const h=b.hands;if(!Array.isArray(h)||h.length!==3||h.some((x,i)=>!Array.isArray(x)||x.length!==[3,5,5][i]))fail('Phải xếp đủ 3–5–5 lá.');const ids=h.flat();if(new Set(ids).size!==13||ids.some(id=>!p.hand.some(c=>c.id===id)))fail('Bài không hợp lệ.');p.arranged=h.map(g=>g.map(id=>p.hand.find(c=>c.id===id)));complete(r);}
  else if(route==='/api/leave'){if(r.phase!=='lobby')fail('Không thể rời phòng giữa phiên chơi.');r.players=r.players.filter(x=>x.id!==p.id);if(!r.players.length)rooms.delete(r.code);else if(r.host===p.id)r.host=r.players[0].id;return json(res,200,{ok:true});}
  else fail('Không tìm thấy.',404);return json(res,200,publicState(r,p));
 }
 if(req.method!=='GET')fail('Không hỗ trợ.',405);const files={'/':'index.html','/app.js':'app.js','/style.css':'style.css','/rules.js':'rules.js'};const file=files[route];if(!file)fail('Không tìm thấy.',404);res.writeHead(200,{'Content-Type':file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.css')?'text/css; charset=utf-8':'application/javascript; charset=utf-8'});res.end(fs.readFileSync(path.join(__dirname,'public',file)));
 }catch(e){json(res,e.status||500,{error:e.status?e.message:'Lỗi máy chủ.'});if(!e.status)console.error(e);}}
const server=http.createServer(handler);
if(require.main===module){const port=Number(process.env.PORT||3000);server.listen(port,'0.0.0.0',()=>console.log(`Mậu Binh: http://localhost:${port}`));setInterval(()=>{for(const [k,r] of rooms)if(Date.now()-r.touched>12*3600*1000)rooms.delete(k);},3600000).unref();}
module.exports={server,rank,compare,validOrder,score,deck};
