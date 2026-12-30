import {GAME,UNITS,SKINS,DIFFICULTY} from "./config.js";
import {Unit,Projectile,resetIds} from "./entities.js";
import {AIController} from "./ai.js";
const nearest=(list,x)=>list.reduce((best,v)=>!best||Math.abs(v.x-x)<Math.abs(best.x-x)?v:best,null);
const clamp=x=>Math.max(135,Math.min(965,x));
export class GameEngine{
  constructor(renderer,audio,onChange=()=>{}){this.renderer=renderer;this.audio=audio;this.onChange=onChange;this.gems=GAME.START_GEMS;this.skin="Default";this.weaponLevel=0;this.bestWave=1;this.keys=new Set();this.reset("campaign","normal")}
  // gems, skin, weaponLevel and bestWave are progression, so reset() keeps them.
  reset(mode="campaign",difficulty="normal"){resetIds();this.keys.clear();Object.assign(this,{mode,difficulty,difficultyConfig:DIFFICULTY[difficulty],gold:GAME.START_GOLD,population:0,popCap:GAME.POP_CAP,stance:"defend",enemyStance:"attack",units:[],projectiles:[],queue:[],veins:[310,430,670,790].map(x=>({x,y:418,gold:999})),playerStatue:{x:100,hp:GAME.STATUE_HP,max:GAME.STATUE_HP},enemyStatue:{x:1000,hp:GAME.STATUE_HP,max:GAME.STATUE_HP},possessed:null,time:0,wave:1,paused:false,finished:false,speed:1,meteor:null,meteorTimer:0});
    this.ai=new AIController(this);this.spawn("miner","blue",205);this.spawn("miner","blue",235);this.spawnEnemy("sword");this.spawnEnemy("miner");this.notify()}
  restore(data={}){const num=(v,min)=>Number.isFinite(v)&&v>min?Math.floor(v):min;
    this.gems=num(data.gems,0);this.weaponLevel=num(data.weaponLevel,0);this.bestWave=num(data.bestWave,1);this.skin=Object.hasOwn(SKINS,data.skin)?data.skin:"Default";
    for(const u of this.playerUnits){u.skin=this.skin;u.setWeaponLevel(this.weaponLevel)}this.notify()}
  notify(){this.population=this.playerUnits.reduce((n,u)=>n+u.pop,0);this.onChange(this)}
  spawn(type,team,x){const blue=team==="blue",u=new Unit(type,team,x,blue?this.skin:"Default",blue?this.weaponLevel:0);this.units.push(u);return u}
  spawnEnemy(type,undead=false){const u=this.spawn(type,"red",undead?900:930);if(undead){u.undead=true;u.name="Undead "+u.name;u.hpScale=.85;u.applySkin();u.skinColor="#b6c6a8"}return u}
  queuedPop(){return this.queue.reduce((n,q)=>n+q.pop,0)}
  train(type){const d=UNITS[type];if(this.finished||!d||this.gold<d.cost||this.population+this.queuedPop()+d.pop>this.popCap)return false;this.gold-=d.cost;this.queue.push({type,left:d.train,pop:d.pop});this.audio.play("train");this.notify();return true}
  update(dt){if(this.paused||this.finished)return;dt=Math.min(GAME.MAX_DT,dt)*this.speed;this.time+=dt;
    const q=this.queue[0];if(q){q.left-=dt;if(q.left<=0){this.queue.shift();this.spawn(q.type,"blue",this.playerStatue.x+105+Math.random()*25);this.population+=q.pop}}
    this.ai.update(dt);this.updateStatus(dt);this.updateMiners(dt);this.updatePossessed(dt);this.updateUnits(dt);this.updateProjectiles(dt);this.updateMeteor(dt);
    this.units=this.units.filter(u=>u.hp>0);if(!this.units.some(u=>u.id===this.possessed))this.possessed=null;
    this.checkEnd();this.notify()}
  updateStatus(dt){for(const u of this.units){if(u.hp<=0)continue;u.cooldown-=u.freeze?dt*.6:dt;u.stun=Math.max(0,u.stun-dt);u.freeze=Math.max(0,u.freeze-dt);u.attackFlash=Math.max(0,u.attackFlash-dt);
    if(u.burn>0){const t=Math.min(dt,u.burn);u.burn-=t;u.hp-=u.burnDps*t;if(u.burn<=0)u.burnDps=0;if(u.hp<=0)this.kill(u,null)}}}
  moveSpeed(u){return u.freeze?u.speed*.45:u.speed}
  walk(u,goal,dt){const gap=goal-u.x,speed=this.moveSpeed(u),step=Math.min(Math.abs(gap),speed*dt);u.x+=Math.sign(gap)*step;u.vx=Math.abs(gap)>1?Math.sign(gap)*speed:0}
  updateMiners(dt){for(const u of this.units){if(u.type!=="miner"||u.hp<=0||u.stun||u.id===this.possessed)continue;const blue=u.team==="blue",home=blue?this.playerStatue.x+85:this.enemyStatue.x-85,vein=nearest(this.veins.filter(v=>v.gold>0),u.x);
      if(u.carry>=28||(!vein&&u.carry>0)){this.walk(u,home,dt);if(Math.abs(home-u.x)<18){if(blue){this.gold+=u.carry;this.audio.play("gold")}u.carry=0}}
      else if(!vein)u.vx=0;
      else if(Math.abs(vein.x-u.x)>15)this.walk(u,vein.x,dt);
      else{u.vx=0;u.mineTimer-=dt;if(u.mineTimer<=0){u.mineTimer=1.1;const amount=Math.min(7,vein.gold,28-u.carry);u.carry+=amount;vein.gold-=amount;if(blue)this.audio.play("gold")}}}}
  updatePossessed(dt){const u=this.units.find(v=>v.id===this.possessed&&v.hp>0);if(!u||u.stun)return;
    const dir=(this.keys.has("d")?1:0)-(this.keys.has("a")?1:0),speed=this.moveSpeed(u)*1.4;u.x=clamp(u.x+dir*speed*dt);u.vx=dir*speed;
    if(this.keys.has(" "))this.act(u)}
  updateUnits(dt){for(const u of this.units){if(u.type==="miner"||u.hp<=0||u.stun||u.id===this.possessed)continue;
      const blue=u.team==="blue",stance=blue?this.stance:this.enemyStance,own=blue?this.playerStatue:this.enemyStatue,other=blue?this.enemyStatue:this.playerStatue,dir=blue?1:-1;
      const target=nearest(this.units.filter(v=>v.team!==u.team&&v.hp>0),u.x),gap=target?Math.abs(target.x-u.x):Infinity;
      if(gap<=u.range+20){u.vx=0;this.tryAttack(u,target)}
      else if(Math.abs(other.x-u.x)<=u.range+25){u.vx=0;this.attackStatue(u,other)}
      else if(gap<300&&stance!=="garrison")this.walk(u,target.x,dt);
      else{const goal=stance==="garrison"?own.x+dir*90:stance==="defend"?own.x+dir*(blue?340:300):other.x-dir*Math.max(35,Math.min(u.range,200));this.walk(u,clamp(goal),dt)}
      u.x=clamp(u.x)}}
  damageOf(u){return u.damage*(u.team==="red"?this.difficultyConfig.enemyDamage:1)}
  tryAttack(u,target){if(u.cooldown>0||u.hp<=0)return;u.cooldown=u.rate;u.attackFlash=.18;const damage=this.damageOf(u);
    if(u.type==="archer"||u.type==="mage"){this.projectiles.push(new Projectile(u.x,u.y-65,target,damage,u.team,u.type==="mage"?"magic":"arrow",u.skin,u.id));this.audio.play(u.type==="mage"?"spell":"bow")}
    else{this.hit(u,target,damage);this.audio.play(u.type==="giant"?"impact":"steel")}}
  hit(attacker,target,damage){if(target.dead||target.hp<=0)return;const skin=attacker.skin;let amount=damage;
    if(skin==="Ice")target.freeze=Math.max(target.freeze,1.2);
    if(skin==="Lava"||skin==="Pyroblaze"){target.burn=GAME.BURN_DURATION;target.burnDps=Math.max(target.burnDps,GAME.BURN_DPS*(skin==="Pyroblaze"?1.5:1))}
    if(skin==="Savage"&&target.undead)amount*=1.2;
    if(target.type==="spear"&&Math.random()<.25)amount*=.55;
    if(skin==="Vamp"&&attacker.hp>0)attacker.hp=Math.min(attacker.maxHp,attacker.hp+Math.min(amount,target.hp)*.12);
    target.hp-=amount;if(target.hp<=0)this.kill(target,attacker)}
  kill(target,attacker){if(target.dead)return;target.dead=true;target.hp=0;if(attacker?.team!=="blue")return;
    if(attacker.skin==="Salvage")this.gold+=20;
    if(attacker.skin==="Undead"&&Math.random()<.18&&this.playerUnits.reduce((n,u)=>n+u.pop,0)+this.queuedPop()+target.pop<=this.popCap)this.spawn(target.type,"blue",clamp(target.x-15))}
  attackStatue(u,s){if(u.cooldown>0)return;u.cooldown=u.rate;s.hp-=this.damageOf(u);u.attackFlash=.2;this.audio.play("impact")}
  updateProjectiles(dt){for(const p of this.projectiles){const target=this.units.find(u=>u.id===p.targetId&&u.hp>0);if(!target){p.dead=true;continue}const dx=target.x-p.x,dy=(target.y-48)-p.y,d=Math.hypot(dx,dy),step=p.speed*dt;
      if(d<step+8){const owner=this.units.find(u=>u.id===p.ownerId),attacker=owner&&owner.skin===p.skin?owner:{skin:p.skin,team:p.team};this.hit(attacker,target,p.damage);
        if(p.kind==="magic")for(const other of this.units)if(other!==target&&other.team!==p.team&&Math.abs(other.x-target.x)<65)this.hit(attacker,other,p.damage*.45);p.dead=true}
      else{p.x+=dx/d*step;p.y+=dy/d*step}}
    this.projectiles=this.projectiles.filter(p=>!p.dead)}
  castMeteor(){if(this.finished||this.meteor||this.gold<80)return false;this.gold-=80;this.meteor={x:820,y:245};this.meteorTimer=.65;this.audio.play("spell");return true}
  updateMeteor(dt){if(!this.meteor)return;this.meteor.y+=430*dt;this.meteorTimer-=dt;if(this.meteorTimer<=0){for(const u of this.units)if(u.team==="red"&&Math.abs(u.x-this.meteor.x)<125)this.hit({skin:this.skin,team:"blue"},u,145);this.enemyStatue.hp-=80;this.renderer.addParticle(this.meteor.x,430,"#ff8b45");this.meteor=null}}
  rally(){if(this.finished||this.gold<60)return false;this.gold-=60;for(const u of this.playerUnits)u.hp=Math.min(u.maxHp,u.hp+55);this.audio.play("heal");return true}
  upgrade(){if(this.finished||this.gold<120)return false;this.gold-=120;this.weaponLevel++;for(const u of this.playerUnits)u.setWeaponLevel(this.weaponLevel);return true}
  changeSkin(){const skins=Object.keys(SKINS);this.skin=skins[(skins.indexOf(this.skin)+1)%skins.length];for(const u of this.playerUnits){u.skin=this.skin;u.applySkin()}return this.skin}
  possessAt(x,y){const hits=this.playerUnits.filter(u=>{const big=u.type==="giant";return Math.abs(u.x-x)<=(big?48:34)&&y>=u.y-(big?195:125)&&y<=u.y+25}),u=nearest(hits,x);if(u){this.possessed=u.id;u.vx=0;return u}return null}
  release(){this.possessed=null;this.keys.clear()}
  act(u){const target=nearest(this.enemyUnits,u.x);if(target&&Math.abs(target.x-u.x)<u.range+35)this.tryAttack(u,target);else if(Math.abs(this.enemyStatue.x-u.x)<u.range+45)this.attackStatue(u,this.enemyStatue)}
  control(key){const u=this.units.find(v=>v.id===this.possessed&&v.hp>0);if(!u||this.paused||this.finished||u.stun)return;if(key==="a"||key==="d")u.x=clamp(u.x+(key==="a"?-1:1)*this.moveSpeed(u)*.1);if(key===" ")this.act(u)}
  checkEnd(){if(this.enemyStatue.hp<=0)this.finish(true);else if(this.playerStatue.hp<=0)this.finish(false)}
  finish(win){if(this.finished)return;this.finished=true;this.release();if(win){this.gems+=this.mode==="endless"?2:1;this.gold+=100;this.wave++}this.bestWave=Math.max(this.bestWave,this.wave);this.onChange(this,{finished:true,win})}
  get playerUnits(){return this.units.filter(u=>u.team==="blue"&&u.hp>0)}
  get enemyUnits(){return this.units.filter(u=>u.team==="red"&&u.hp>0)}
}
