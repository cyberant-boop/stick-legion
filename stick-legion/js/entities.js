import {GAME,UNITS,SKINS} from "./config.js";
let nextId=1;
export class Unit{
  constructor(type,team,x,skin="Default",weaponLevel=0){const d=UNITS[type];
    Object.assign(this,{id:nextId++,type,team,x,y:GAME.GROUND,vx:0,range:d.range,rate:d.rate,cooldown:Math.random()*.5,pop:d.pop,role:d.role,name:d.name,skin,skinColor:null,weaponLevel,hpScale:1,undead:false,dead:false,stun:0,freeze:0,burn:0,burnDps:0,carry:0,mineTimer:0,attackFlash:0});
    this.applySkin();this.hp=this.maxHp}
  // Always recalculated from base stats, so bonuses never stack. Health percentage is kept.
  applySkin(){const d=UNITS[this.type],s=SKINS[this.skin]||SKINS.Default,ratio=this.maxHp?this.hp/this.maxHp:1;
    this.speed=d.speed*s.speed;this.damage=d.damage*s.damage+this.weaponLevel*GAME.WEAPON_BONUS;
    this.maxHp=d.hp*s.armor*this.hpScale;this.hp=this.maxHp*ratio}
  setWeaponLevel(level){this.weaponLevel=level;this.applySkin()}
  get cost(){return UNITS[this.type].cost}
  get teamIsPlayer(){return this.team==="blue"}
}
export class Projectile{constructor(x,y,target,damage,team,kind="arrow",skin="Default",ownerId=null){this.x=x;this.y=y;this.targetId=target.id;this.tx=target.x;this.ty=target.y-45;this.damage=damage;this.team=team;this.kind=kind;this.skin=skin;this.ownerId=ownerId;this.speed=kind==="magic"?360:440;this.dead=false}}
export function resetIds(){nextId=1}
