export class AIController{
  constructor(engine){this.engine=engine;this.think=0;this.trainClock=0;this.waveClock=0;this.waves=0;this.stance="attack"}
  update(dt){const e=this.engine;this.think-=dt;this.trainClock-=dt;this.waveClock-=dt;if(this.think>0)return;this.think=.45;
    const diff=e.difficultyConfig;
    if(e.mode==="endless"&&this.waveClock<=0){e.wave=++this.waves;this.waveClock=Math.max(5,17-e.wave*.6);const count=Math.min(5,1+Math.floor(e.wave/2));for(let i=0;i<count;i++)e.spawnEnemy(e.wave>4&&i===0?"giant":(Math.random()<.55?"sword":"spear"),true)}
    const mine=e.enemyUnits;
    if(this.trainClock<=0&&mine.length<Math.min(18,4+e.wave*2)){this.trainClock=5*diff.enemyRate;const pool=e.mode==="endless"?["sword","spear","giant"]:["sword","archer","spear","mage"];e.spawnEnemy(pool[Math.floor(Math.random()*pool.length)])}
    this.chooseStance(mine)
  }
  // Red decides for itself: fall back when clearly outnumbered, otherwise attack.
  chooseStance(mine){const e=this.engine,fighters=list=>list.filter(u=>u.role!=="worker").length;
    const outnumbered=fighters(e.playerUnits)-fighters(mine)>=2+Math.floor(e.wave/3);
    this.stance=e.mode!=="endless"&&outnumbered?"defend":"attack";e.enemyStance=this.stance}
}
