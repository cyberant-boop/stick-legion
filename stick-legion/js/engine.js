import {GAME,UNITS,DIFFICULTY} from "./config.js";
import {Unit,Projectile,resetIds} from "./entities.js";
import {AIController} from "./ai.js";
export class GameEngine{
  constructor(renderer,audio,onChange=()=>{}){this.renderer=renderer;this.audio=audio;this.onChange=onChange;this.reset("campaign","normal")}
  reset(mode="campaign",difficulty="normal"){resetIds();this.mode=mode;this.difficulty=difficulty;this.difficultyConfig=DIFFICULTY[difficulty];this.gold=GAME.START_GOLD;this.gems=0;this.population=0;this.popCap=GAME.POP_CAP;this.stance="defend";this.units=[];this.projectiles=[];this.queue=[];this.veins=[{x:310,y:418,gold:999},{x:430,y:418,gold:999},{x:670,y:418,gold:999},{x:790,y:418,gold:999}];this.playerStatue={x:100,hp:GAME.STATUE_HP,max:GAME.STATUE_HP};this.enemyStatue={x:1000,hp:GAME.STATUE_HP,max:GAME.STATUE_HP};this.possessed=null;this.skin="Default";this.weaponLevel=0;this.time=0;this.wave=1;this.paused=false;this.speed=1;this.meteor=null;this.meteorTimer=0;this.ai=new AIController(this);this.miningTimer=0;this.spawn("miner","blue",205);this.spawn("miner","blue",235);this.spawnEnemy("sword");this.spawnEnemy("miner");this.notify()}
  notify(){this.population=this.units.filter(u=>u.team==="blue").reduce((n,u)=>n+u.pop,0);this.onChange(this)}
  spawn(type,team,x){const u=new Unit(type,team,x,team==="blue"?this.skin:"Default");this.units.push(u);return u}
  spawnEnemy(type,undead=false){const u=this.spawn(type,"red",undead?900:930);if(undead){u.name="Undead "+u.name;u.hp*=.85;u.maxHp=u.hp;u.skinColor="#b6c6a8"}return u}
  train(type){const d=UNITS[type];if(!d||this.gold<d.cost||this.population+this.queue.reduce((n,q)=>n+q.pop,0)+d.pop>this.popCap)return false;this.gold-=d.cost;this.queue.push({type,left:d.train,pop:d.pop});this.audio.play("train");this.notify();return true}
  update(dt){if(this.paused)return;dt=Math.min(GAME.MAX_DT,dt)*this.speed;this.time+=dt;
    for(const q of this.queue){q.left-=dt}while(this.queue.length&&this.queue[0].left<=0){const q=this.queue.shift();this.spawn(q.type,"blue",this.playerStatue.x+105+Math.random()*25)}
    this.ai.update(dt);this.updateMiners(dt);this.updateUnits(dt);this.updateProjectiles(dt);this.updateMeteor(dt);this.checkEnd();this.notify()}
  updateMiners(dt){for(const u of this.units){if(u.type!=="miner"||u.hp<=0)continue;const home=u.team==="blue"?this.playerStatue.x+85:this.enemyStatue.x-85;const vein=this.veins.filter(v=>v.gold>0).sort((a,b)=>Math.abs(a.x-u.x)-Math.abs(b.x-u.x))[0];if(!vein)continue;
      if(u.carry>=28||!vein.gold){const dir=Math.sign(home-u.x);u.x+=dir*u.speed*dt;if(Math.abs(home-u.x)<18){if(u.team==="blue"){this.gold+=u.carry;this.audio.play("gold")}u.carry=0}}
      else if(Math.abs(vein.x-u.x)>15){u.x+=Math.sign(vein.x-u.x)*u.speed*dt}else{u.mineTimer-=dt;if(u.mineTimer<=0){u.mineTimer=1.1;u.carry=Math.min(28,u.carry+7);vein.gold-=7;if(u.team==="blue")this.audio.play("gold")}}
    }}
  updateUnits(dt){for(const u of this.units){if(u.type==="miner"||u.hp<=0)continue;u.cooldown-=dt;u.stun=Math.max(0,u.stun-dt);u.freeze=Math.max(0,u.freeze-dt);u.attackFlash=Math.max(0,u.attackFlash-dt);if(u.stun||u.freeze)continue;
      if(this.possessed===u.id)continue;
      const enemyTeam=u.team==="blue"?"red":"blue";const foes=this.units.filter(v=>v.team===enemyTeam&&v.hp>0);
      let target=foes.sort((a,b)=>Math.abs(a.x-u.x)-Math.abs(b.x-u.x))[0];
      const direction=u.team==="blue"?1:-1;
      let goal=u.team==="blue"?(this.stance==="garrison"?this.playerStatue.x+90:this.stance==="defend"?this.playerStatue.x+340:this.enemyStatue.x-80):(this.playerStatue.x+75);
      if(target&&Math.abs(target.x-u.x)<=u.range+20){this.tryAttack(u,target)}
      else if(target&&Math.abs(target.x-u.x)<300&&this.stance!=="garrison"){u.x+=Math.sign(target.x-u.x)*u.speed*dt;u.vx=Math.sign(target.x-u.x)*u.speed}
      else if(this.stance!=="garrison"||u.team==="red"){u.x+=Math.sign(goal-u.x)*u.speed*dt;u.vx=Math.sign(goal-u.x)*u.speed}
      else{u.vx=0}
      u.x=Math.max(135,Math.min(965,u.x));
      if(!target&&Math.abs(u.x-(u.team==="blue"?this.enemyStatue.x:this.playerStatue.x))<=u.range+25)this.attackStatue(u,u.team==="blue"?this.enemyStatue:this.playerStatue);
    }}
  tryAttack(u,target){if(u.cooldown>0)return;u.cooldown=u.rate;u.attackFlash=.18;const mult=this.difficultyConfig.enemyDamage;if(u.team==="red")u.damage=UNITS[u.type].damage*mult;
    if(["archer","mage"].includes(u.type)){this.projectiles.push(new Projectile(u.x,u.y-65,target,u.damage,u.team,u.type==="mage"?"magic":"arrow",u.skin));this.audio.play(u.type==="mage"?"spell":"bow")}
    else{this.hit(u,target,u.damage);this.audio.play(u.type==="giant"?"impact":"steel")}
  }
  hit(attacker,target,damage){let amount=damage;if(attacker.skin==="Ice")target.freeze=Math.max(target.freeze,1.2);if(attacker.skin==="Lava"||attacker.skin==="Pyroblaze")target.burn=(target.burn||0)+1.8;if(attacker.skin==="Vamp")attacker.hp=Math.min(attacker.maxHp,attacker.hp+damage*.12);if(target.type==="spear"&&Math.random()<.25)amount*=.55;target.hp-=amount;if(target.hp<=0)this.kill(target,attacker)}
  kill(target,attacker){target.hp=0;if(attacker?.skin==="Salvage"&&attacker.team==="blue")this.gold+=20;if(attacker?.skin==="Undead"&&attacker.team==="blue"&&Math.random()<.18)this.spawn(target.type,"blue",Math.max(150,target.x-15));}
  attackStatue(u,s){if(u.cooldown>0)return;u.cooldown=u.rate;s.hp-=u.damage;u.attackFlash=.2;this.audio.play("impact")}
  updateProjectiles(dt){for(const p of this.projectiles){const target=this.units.find(u=>u.id===p.targetId&&u.hp>0);if(!target){p.dead=true;continue}const dx=target.x-p.x,dy=(target.y-48)-p.y,d=Math.hypot(dx,dy),step=p.speed*dt;if(d<step+8){this.hit({skin:p.skin,team:p.team},target,p.damage);if(p.kind==="magic"){for(const other of this.units)if(other.team!==p.team&&Math.abs(other.x-target.x)<65)this.hit({skin:p.skin,team:p.team},other,p.damage*.45)}p.dead=true}else{p.x+=dx/d*step;p.y+=dy/d*step}}this.projectiles=this.projectiles.filter(p=>!p.dead)}
  castMeteor(){if(this.gold<80)return false;this.gold-=80;this.meteor={x:820,y:245};this.meteorTimer=.65;this.audio.play("spell");return true}
  updateMeteor(dt){if(!this.meteor)return;this.meteor.y+=430*dt;this.meteorTimer-=dt;if(this.meteorTimer<=0){for(const u of this.units)if(u.team==="red"&&Math.abs(u.x-this.meteor.x)<125)this.hit({skin:this.skin,team:"blue"},u,145);this.enemyStatue.hp-=80;this.renderer.addParticle(this.meteor.x,430,"#ff8b45");this.meteor=null}}
  rally(){if(this.gold<60)return false;this.gold-=60;for(const u of this.units)if(u.team==="blue")u.hp=Math.min(u.maxHp,u.hp+55);this.audio.play("heal");return true}
  upgrade(){if(this.gold<120)return false;this.gold-=120;this.weaponLevel++;for(const u of this.units)if(u.team==="blue")u.damage+=5;return true}
  changeSkin(){const skins=["Default","Leaf","Ice","Savage","Lava","Undead","Voltaic","Vamp","Salvage","Pyroblaze"];this.skin=skins[(skins.indexOf(this.skin)+1)%skins.length];for(const u of this.units)if(u.team==="blue"){u.skin=this.skin;u.applySkin()}return this.skin}
  possessAt(x,y){const u=this.units.filter(v=>v.team==="blue"&&v.hp>0&&Math.abs(v.x-x)<25&&Math.abs(v.y-40-y)<95).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];if(u){this.possessed=u.id;return u}return null}
  release(){this.possessed=null}
  control(key){const u=this.units.find(v=>v.id===this.possessed);if(!u)return;if(key==="a"||key==="d"){u.x+=key==="a"?-u.speed*.32:u.speed*.32;u.x=Math.max(130,Math.min(960,u.x))}if(key===" "){const target=this.units.filter(v=>v.team==="red"&&v.hp>0).sort((a,b)=>Math.abs(a.x-u.x)-Math.abs(b.x-u.x))[0];if(target&&Math.abs(target.x-u.x)<u.range+35)this.tryAttack(u,target);else if(Math.abs(this.enemyStatue.x-u.x)<u.range+45)this.attackStatue(u,this.enemyStatue)}}
  checkEnd(){if(this.enemyStatue.hp<=0)this.finish(true);else if(this.playerStatue.hp<=0)this.finish(false)}
  finish(win){if(this.finished)return;this.finished=true;if(win){this.gems+=this.mode==="endless"?2:1;this.gold+=100;this.wave++}this.onChange(this,{finished:true,win})}
  get playerUnits(){return this.units.filter(u=>u.team==="blue"&&u.hp>0)}
  get enemyUnits(){return this.units.filter(u=>u.team==="red"&&u.hp>0)}
}
