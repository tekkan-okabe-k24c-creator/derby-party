const horses=[
{name:"サンダーボルト",style:"逃げ",speed:91,stamina:72,accel:88,form:84,color:"#e8bd69"},
{name:"ミッドナイト",style:"差し",speed:86,stamina:89,accel:92,form:78,color:"#8fb4d8"},
{name:"グリーンアロー",style:"先行",speed:84,stamina:86,accel:79,form:91,color:"#8bc49a"},
{name:"ラッキースター",style:"追込",speed:88,stamina:81,accel:95,form:67,color:"#d79ad5"},
{name:"アイアンキング",style:"先行",speed:90,stamina:78,accel:80,form:82,color:"#d98f75"},
{name:"スノーフレーク",style:"差し",speed:82,stamina:93,accel:85,form:88,color:"#b9dce5"},
{name:"ワイルドカード",style:"気分屋",speed:95,stamina:70,accel:90,form:52,color:"#e58caa"},
{name:"ブルーリッジ",style:"逃げ",speed:87,stamina:83,accel:86,form:80,color:"#8b9fe0"}
];
let coins=1000,raceNo=1,bets=[],running=false,selected=0,lastResults=[];
const $=id=>document.getElementById(id);
function odds(h){const scores=horses.map(x=>x.speed*.32+x.stamina*.18+x.accel*.2+x.form*.3);const total=scores.reduce((a,b)=>a+b,0);return Math.max(1.4,Math.round((total/(scores[h]*horses.length))*7*10)/10)}
function render(){
 $('coins').textContent=coins.toLocaleString();$('raceNo').textContent=String(raceNo).padStart(2,'0');
 $('horseList').innerHTML=horses.map((h,i)=>`<div class="horse-card ${i===selected?'selected':''}" data-i="${i}"><span class="silhouette">🐎</span><div><div class="horse-name">${h.name}</div><div class="horse-meta">${h.style} / 調子 ${h.form}</div></div><span class="rating">${h.speed}</span></div>`).join('');
 $('betHorse').innerHTML=horses.map((h,i)=>`<option value="${i}">${h.name}</option>`).join('');
 $('betHorse').value=selected;$('odds').textContent=odds(selected).toFixed(1)+'倍';
 $('lanes').innerHTML=horses.map((h,i)=>`<div class="lane"><span class="horse-runner" id="runner${i}">🐎</span><span class="lane-label">${i+1}</span></div>`).join('');
 document.querySelectorAll('.horse-card').forEach(el=>el.addEventListener('click',()=>{selected=Number(el.dataset.i);render()}));
}
function say(t){$('message').textContent=t}
$('betHorse').addEventListener('change',e=>{selected=Number(e.target.value);render()});
$('betType').addEventListener('change',()=>{$('odds').textContent=odds(selected).toFixed(1)+'倍'});
$('buyButton').addEventListener('click',()=>{
 if(running)return;const amount=Number($('betAmount').value);
 if(!Number.isInteger(amount)||amount<10||amount>coins){say('購入額は10コイン以上、所持コイン以下で入力してください。');return}
 coins-=amount;bets.push({horse:selected,type:$('betType').value,amount,odds:odds(selected)});render();say(`${horses[selected].name} に ${amount}コイン賭けました。`);
});
function raceScore(h){
 let styleBonus=(h.style==='逃げ'?Math.random()*8:h.style==='追込'?Math.random()*12:Math.random()*6);
 let variance=(Math.random()-.5)*22;
 let upset=h.style==='気分屋'?(Math.random()-.35)*25:0;
 return h.speed*.30+h.stamina*.18+h.accel*.18+h.form*.22+styleBonus+variance+upset;
}
$('startButton').addEventListener('click',async()=>{
 if(running)return;running=true;$('raceStatus').textContent='レース中';$('buyButton').disabled=true;$('startButton').disabled=true;say('ゲートが開きました！');
 const ranked=horses.map((h,i)=>({h,i,score:raceScore(h)})).sort((a,b)=>b.score-a.score);lastResults=ranked;
 for(let step=0;step<=100;step++){
  ranked.forEach((r,place)=>{let progress=Math.min(96,step*(.78+(r.score-ranked[7].score)/500)+Math.sin(step/9+r.i)*1.1);const el=$('runner'+r.i);if(el)el.style.left=progress+'%';});
  await new Promise(res=>setTimeout(res,35));
 }
 let won=0;bets.forEach(b=>{let place=ranked.findIndex(r=>r.i===b.horse);let success=b.type==='win'?place===0:place<3;if(success)won+=Math.floor(b.amount*b.odds*(b.type==='place'?.35:1));});
 coins+=won;$('coins').textContent=coins.toLocaleString();$('results').innerHTML=ranked.map((r,i)=>`<li>${i+1}着　${r.h.name} <span style="color:#d8b66d">（${r.h.style}）</span></li>`).join('');
 $('resultPanel').hidden=false;$('raceStatus').textContent='レース終了';say(won?`的中！ ${won}コインを獲得しました。`:'レース終了。次のレースでリベンジ！');
 $('startButton').disabled=true;$('buyButton').disabled=true;running=false;
});
$('nextButton').addEventListener('click',()=>{raceNo++;bets=[];$('resultPanel').hidden=true;$('raceStatus').textContent='出走受付中';$('buyButton').disabled=false;$('startButton').disabled=false;$('betAmount').value=100;horses.forEach((h)=>h.form=Math.max(50,Math.min(99,h.form+Math.floor(Math.random()*15)-7)));render();say('次のレースです。出走馬を選んでください。');});
render();
