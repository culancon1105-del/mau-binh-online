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
