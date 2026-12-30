import {UNITS} from "./config.js";
export class GameUI{
  constructor(engine,audio){this.engine=engine;this.audio=audio;this.el=id=>document.getElementById(id);this.buildUnits();this.bind()}
  buildUnits(){const box=this.el("unitButtons");box.innerHTML="";for(const [type,d] of Object.entries(UNITS)){const b=document.createElement("button");b.className="unit-btn";b.innerHTML=`<span class="unit-icon">${d.icon}</span><span><b>${d.name}</b><small>${d.cost} gold · ${d.train}s</small></span>`;b.addEventListener("click",()=>{if(!this.engine.train(type))this.flash("Not enough gold or population space.")});box.append(b)}}
  bind(){this.el("muteBtn").onclick=()=>{const muted=this.audio.toggle();this.el("muteBtn").textContent=muted?"🔇":"🔊"};
    this.el("pauseBtn").onclick=()=>{this.engine.paused=!this.engine.paused;this.el("pauseBtn").textContent=this.engine.paused?"▶ Resume":"Ⅱ Pause"};
    this.el("speedBtn").onclick=()=>{this.engine.speed=this.engine.speed===1?2:this.engine.speed===2?3:1;this.el("speedBtn").textContent=this.engine.speed+"× Speed"};
    this.el("spellBtn").onclick=()=>{if(!this.engine.castMeteor())this.flash("Need 80 gold.")};
    this.el("healBtn").onclick=()=>{if(!this.engine.rally())this.flash("Need 60 gold.")};
    this.el("upgradeBtn").onclick=()=>{if(!this.engine.upgrade())this.flash("Need 120 gold.");else this.flash("Weapon damage upgraded.")};
    this.el("skinBtn").onclick=()=>{this.engine.changeSkin();this.render()};
    this.el("newGameBtn").onclick=()=>this.onNewGame?.(this.el("modeSelect").value,this.el("difficultySelect").value);
    this.el("modalClose").onclick=()=>this.el("modal").classList.add("hidden");
    document.querySelectorAll(".stance").forEach(b=>b.onclick=()=>{this.engine.stance=b.dataset.stance;document.querySelectorAll(".stance").forEach(x=>x.classList.toggle("active",x===b))});
  }
  syncControls(){const e=this.engine;this.el("pauseBtn").textContent=e.paused?"▶ Resume":"Ⅱ Pause";this.el("speedBtn").textContent=e.speed+"× Speed";document.querySelectorAll(".stance").forEach(b=>b.classList.toggle("active",b.dataset.stance===e.stance))}
  flash(msg){this.el("statusText").textContent=msg;clearTimeout(this.flashTimer);this.flashTimer=setTimeout(()=>this.el("statusText").textContent="Your legion is ready.",1800)}
  render(){const e=this.engine;this.el("goldValue").textContent=Math.floor(e.gold);this.el("popValue").textContent=e.population+" / "+e.popCap;this.el("gemValue").textContent=e.gems;this.el("skinName").textContent=e.skin;this.el("possessLabel").textContent=e.possessed?"Possessing unit #"+e.possessed:"AI controlled";this.el("waveLabel").textContent=e.mode==="endless"?"Endless · Wave "+e.wave:e.mode==="tournament"?"Tournament · Round "+e.wave:"Campaign · Stage "+e.wave;this.el("modeLabel").textContent=e.difficulty[0].toUpperCase()+e.difficulty.slice(1);
    const q=this.el("queueList");q.innerHTML=e.queue.length?e.queue.map(x=>`<div class="queue-item"><span>${UNITS[x.type].name}</span><b>${Math.max(0,x.left).toFixed(1)}s</b></div>`).join(""):"Training queue is empty.";
    const bp=Math.max(0,e.playerStatue.hp/e.playerStatue.max*100),rp=Math.max(0,e.enemyStatue.hp/e.enemyStatue.max*100);this.el("blueHpText").textContent=Math.ceil(bp)+"%";this.el("redHpText").textContent=Math.ceil(rp)+"%";this.el("blueHpBar").style.width=bp+"%";this.el("redHpBar").style.width=rp+"%";
    this.el("timerText").textContent=new Date(e.time*1000).toISOString().slice(14,19);this.el("missionText").textContent=e.mode==="endless"?"Survive the undead waves and protect your statue.":"Destroy the red statue. Protect your own statue.";
  }
  showResult(win){this.el("modalTitle").textContent=win?"Victory!":"Defeat";this.el("modalMessage").textContent=win?"The enemy statue has fallen. You earned rewards.":"Your statue was destroyed. Try a different army composition.";this.el("modal").classList.remove("hidden")}
}
