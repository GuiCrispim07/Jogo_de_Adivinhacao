"use strict";
const $=id=>document.getElementById(id);
const levels={easy:{limit:5,name:"Fácil"},medium:{limit:10,name:"Médio"},hard:{limit:20,name:"Difícil"}};
let difficulty="easy", selected=null, result=null, busy=false;
let stats={plays:0,wins:0,streak:0,recent:[]};
try {
  const saved=JSON.parse(localStorage.getItem("guess-stats")||"null");
  if(saved && Number.isSafeInteger(saved.plays) && Number.isSafeInteger(saved.wins) && Number.isSafeInteger(saved.streak) && saved.plays>=saved.wins && saved.wins>=saved.streak && saved.streak>=0 && Array.isArray(saved.recent)){
    stats={...saved,recent:saved.recent.filter(r=>r && Object.hasOwn(levels,r.difficulty)&&Number.isInteger(r.guess)&&Number.isInteger(r.answer)&&typeof r.won==="boolean").slice(0,5)};
  }
}catch {}
function save(){try{localStorage.setItem("guess-stats",JSON.stringify(stats));}catch{}}
function renderNumbers(){
  $("numbers").replaceChildren();
  for(let n=1;n<=levels[difficulty].limit;n++){
    const button=document.createElement("button");
    button.className="number";button.type="button";button.textContent=n;
    button.setAttribute("aria-label","Palpite "+n);button.setAttribute("aria-pressed",String(selected===n));
    button.dataset.number=n;button.disabled=busy||!!result;
    if(selected===n)button.classList.add("selected");
    if(result&&result.answer===n)button.classList.add("correct");
    if(result&&!result.won&&selected===n)button.classList.add("incorrect");
    button.onclick=()=>{
      selected=n;renderNumbers();$("submit").disabled=false;
      $("numbers").querySelector('[data-number="'+n+'"]').focus();
    };
    $("numbers").append(button);
  }
}
function renderStats(){
  $("plays").textContent=stats.plays;$("wins").textContent=stats.wins;
  const rate=stats.plays?Math.round(stats.wins/stats.plays*100):0;
  $("rate").textContent=rate+"%";$("progress").style.width=rate+"%";
  $("progress").parentElement.setAttribute("aria-valuenow",rate);
  $("streak").textContent="Sequência atual: "+stats.streak;
  $("recent").replaceChildren();
  if(!stats.recent.length){
    const empty=document.createElement("p");empty.className="recent-empty";empty.textContent="Nenhuma partida registrada."; $("recent").append(empty);
  }
  for(const entry of stats.recent){
    const row=document.createElement("div");row.className="recent-row";
    const level=document.createElement("span");level.textContent=levels[entry.difficulty].name;
    const guess=document.createElement("span");guess.textContent="Palpite "+entry.guess+" · Sorteado "+entry.answer;
    const outcome=document.createElement("strong");outcome.className=entry.won?"won":"lost";outcome.textContent=entry.won?"Acertou":"Errou";
    row.append(level,guess,outcome);$("recent").append(row);
  }
}
function update(){
  $("round").textContent="Rodada "+(result?stats.plays:stats.plays+1);
  $("range").textContent="1–"+levels[difficulty].limit;
  document.querySelectorAll(".level").forEach(b=>{
    const active=b.dataset.level===difficulty;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active));b.disabled=busy||!!result;
  });
  renderNumbers();
  $("submit").disabled=selected===null||busy||!!result;$("submit").hidden=!!result;
  $("submit").textContent=busy?"Sorteando…":"Confirmar palpite";$("next").hidden=!result;
  $("secret-number").textContent=result?result.answer:"?";
  $("secret").className="secret"+(result?(result.won?" win":" loss"):"");
  $("outcome").textContent=result?(result.won?"Você acertou!":"Não foi dessa vez."):"Será que você acerta?";
  $("message").textContent=result?(result.won?"Seu palpite foi exatamente o número sorteado.":"Você escolheu "+result.guess+" e o número sorteado foi "+result.answer+"."):"O número sorteado será revelado após seu palpite.";
  $("instruction").textContent=result?"Que tal desafiar a sorte mais uma vez?":"Você tem um palpite por rodada. Boa sorte!";
  $("reset-stats").disabled=busy;renderStats();
}
$("levels").addEventListener("click",event=>{
  const button=event.target.closest("[data-level]");if(!button||busy||result)return;
  difficulty=button.dataset.level;selected=null;$("error").textContent="";update();
});
$("submit").onclick=async()=>{
  if(busy||result||selected===null)return;
  busy=true;$("error").textContent="";update();
  try{
    const response=await fetch("/api/action",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({difficulty,guess:selected})});
    const data=await response.json();if(!response.ok)throw new Error(data.error||"Não foi possível sortear.");
    result=data;stats.plays++;if(result.won){stats.wins++;stats.streak++;}else{stats.streak=0;}
    stats.recent.unshift({...result,difficulty});stats.recent=stats.recent.slice(0,5);save();
  }catch(error){$("error").textContent=error instanceof TypeError?"Sem conexão com o servidor. Tente novamente.":error.message;}
  finally{busy=false;update();(result?$("next"):$("submit")).focus();}
};
$("next").onclick=()=>{selected=null;result=null;$("error").textContent="";update();document.querySelector(".level.active").focus();};
$("reset-stats").onclick=()=>{if(busy)return;if(stats.plays&&!window.confirm("Zerar todas as partidas e estatísticas?"))return;stats={plays:0,wins:0,streak:0,recent:[]};selected=null;result=null;save();update();};
update();
