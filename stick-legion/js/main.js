import {StickRenderer} from "./stickRenderer.js";
import {GameEngine} from "./engine.js";
import {GameUI} from "./ui.js";
import {AudioSystem} from "./audio.js";
import {CrazyGamesAdapter} from "./crazygamesAdapter.js";
import {GAME} from "./config.js";

const canvas=document.getElementById("battlefield"),audio=new AudioSystem(),renderer=new StickRenderer(canvas),portal=new CrazyGamesAdapter();
let ui,engine,last=performance.now(),saveTimer=0;
function loadSave(){try{return JSON.parse(localStorage.getItem(GAME.SAVE_KEY)||"{}")}catch{return {}}}
const saved=loadSave();
engine=new GameEngine(renderer,audio,(e,event)=>{ui?.render();if(event?.finished){ui?.showResult(event.win);event.win?portal.happytime():null;save() }});
engine.restore(saved);
ui=new GameUI(engine,audio);
ui.onNewGame=(mode,difficulty)=>{engine.reset(mode,difficulty);ui.syncControls();document.getElementById("modal").classList.add("hidden");ui.render();save()};
ui.render();
function save(){try{localStorage.setItem(GAME.SAVE_KEY,JSON.stringify({gems:engine.gems,bestWave:Math.max(engine.bestWave,engine.wave),skin:engine.skin,weaponLevel:engine.weaponLevel}))}catch{}}
let ready=false,playing=false;
function syncGameplay(){const active=ready&&!engine.paused&&!engine.finished;if(active===playing)return;playing=active;active?portal.gameplayStart():portal.gameplayStop()}
function loop(now){const dt=Math.min((now-last)/1000,.05);last=now;engine.update(dt);syncGameplay();renderer.draw(engine,dt);saveTimer+=dt;if(saveTimer>4){saveTimer=0;save()}requestAnimationFrame(loop)}
canvas.addEventListener("pointerdown",ev=>{const r=canvas.getBoundingClientRect(),x=(ev.clientX-r.left)*GAME.WIDTH/r.width,y=(ev.clientY-r.top)*GAME.HEIGHT/r.height;const u=engine.possessAt(x,y);if(u){audio.init();ui.flash("Possessing "+u.name+". Press Esc to release.");ui.render()}});
window.addEventListener("keydown",ev=>{const k=ev.key.toLowerCase();if([" ","arrowup","arrowdown","arrowleft","arrowright"].includes(k))ev.preventDefault();
  if(k==="escape"){engine.release();ui.render()}else if(["a","d"," "].includes(k)){engine.keys.add(k);audio.init();if(k===" "&&!ev.repeat)engine.control(k)}});
window.addEventListener("keyup",ev=>{const k=ev.key.toLowerCase();if(k===" ")ev.preventDefault();engine.keys.delete(k)});
window.addEventListener("blur",()=>{engine.release();ui.render()});
window.addEventListener("beforeunload",save);
portal.loadingStart();
portal.init().finally(()=>{portal.loadingStop();ready=true});
requestAnimationFrame(loop);
