export class AIController{
  constructor(engine){this.engine=engine;this.think=0;this.trainClock=0;this.waveClock=0}
  update(dt){const e=this.engine;this.think-=dt;this.trainClock-=dt;this.waveClock-=dt;if(this.think>0)return;this.think=.45;
    const enemies=e.units.filter(u=>u.team==="blue"),mine=e.units.filter(u=>u.team==="red");
    const diff=e.difficultyConfig;
    if(e.mode==="endless"&&this.waveClock<=0){this.waveClock=Math.max(5,17-e.wave*.6);const count=Math.min(5,1+Math.floor(e.wave/2));for(let i=0;i<count;i++)e.spawnEnemy(e.wave>4&&i===0?"giant":(Math.random()<.55?"sword":"spear"),true)}
    if(this.trainClock<=0&&mine.length<Math.min(18,4+e.wave*2)){this.trainClock=5*diff.enemyRate;const pool=e.mode==="endless"?["sword","spear","giant"]:["sword","archer","spear","mage"];const type=pool[Math.floor(Math.random()*pool.length)];e.spawnEnemy(type)}
    for(const u of mine){if(u.role==="worker")continue;this.commandEnemy(u)}
  }
  commandEnemy(u){const e=this.engine;const target=e.units.filter(v=>v.team==="blue"&&v.hp>0).sort((a,b)=>Math.abs(a.x-u.x)-Math.abs(b.x-u.x))[0];
    if(target&&Math.abs(target.x-u.x)<=u.range+12){e.tryAttack(u,target)}else{const goal=e.stance==="attack"?e.playerStatue.x+60:e.playerStatue.x+190;u.x+=Math.sign(goal-u.x)*u.speed*.45*.45;u.vx=Math.sign(goal-u.x)*u.speed*.45}
  }
}
