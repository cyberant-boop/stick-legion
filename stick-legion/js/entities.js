import {UNITS,SKINS} from "./config.js";
let nextId=1;
export class Unit{
  constructor(type,team,x,skin="Default"){const d=UNITS[type];this.id=nextId++;this.type=type;this.team=team;this.x=x;this.y=430;this.vx=0;this.hp=d.hp;this.maxHp=d.hp;this.damage=d.damage;this.speed=d.speed;this.range=d.range;this.rate=d.rate;this.cooldown=Math.random()*.5;this.pop=d.pop;this.goldYield=d.gold||0;this.skin=skin;this.skinColor=null;this.stun=0;this.freeze=0;this.targetId=null;this.carry=0;this.mineTimer=0;this.dead=false;this.attackFlash=0;this.role=d.role;this.name=d.name;this.attackWindup=0;this.reviveChecked=false;this.applySkin()}
  applySkin(){const s=SKINS[this.skin]||SKINS.Default;this.speed*=s.speed;this.damage*=s.damage;this.maxHp*=s.armor;this.hp=this.maxHp}
  get cost(){return UNITS[this.type].cost}
  get teamIsPlayer(){return this.team==="blue"}
}
export class Projectile{constructor(x,y,target,damage,team,kind="arrow",skin="Default"){this.x=x;this.y=y;this.targetId=target.id;this.tx=target.x;this.ty=target.y-45;this.damage=damage;this.team=team;this.kind=kind;this.skin=skin;this.speed=kind==="magic"?360:440;this.dead=false}}
export function resetIds(){nextId=1}
