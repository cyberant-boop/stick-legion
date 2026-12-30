import {GAME} from "./config.js";
const COLORS={blue:"#59a9ed",red:"#e76565"};
export class StickRenderer{
  constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext("2d");this.time=0;this.particles=[]}
  addParticle(x,y,color="#f5cf6a"){for(let i=0;i<8;i++)this.particles.push({x,y,vx:(Math.random()-.5)*100,vy:-Math.random()*90,life:.45,color})}
  draw(engine,dt){this.time+=dt;const c=this.ctx,w=GAME.WIDTH,h=GAME.HEIGHT;c.clearRect(0,0,w,h);this.background(c,w,h);
    this.statue(c,engine.playerStatue,"blue");this.statue(c,engine.enemyStatue,"red");
    for(const vein of engine.veins){c.fillStyle="#d5aa4e";c.beginPath();c.ellipse(vein.x,vein.y,25,10,0,0,Math.PI*2);c.fill();c.fillStyle="#fff0a3";c.fillRect(vein.x-8,vein.y-3,7,4)}
    for(const u of engine.units)this.unit(c,u,engine.possessed===u.id);
    this.effects(c,dt);this.drawSpell(c,engine);
  }
  background(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#78a9bd");g.addColorStop(.65,"#c7c49b");g.addColorStop(1,"#6b8052");c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle="#eff4f2";c.globalAlpha=.65;[[160,75],[190,68],[220,78],[760,95],[790,87],[820,98]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,19,0,Math.PI*2);c.fill()});c.globalAlpha=1;
    c.fillStyle="#6d8b75";c.beginPath();c.moveTo(0,340);c.lineTo(130,210);c.lineTo(265,340);c.lineTo(420,225);c.lineTo(580,345);c.lineTo(760,215);c.lineTo(930,340);c.lineTo(1100,235);c.lineTo(1100,450);c.lineTo(0,450);c.fill();
    c.fillStyle="#8b754f";c.fillRect(0,430,w,110);c.fillStyle="#6d934f";c.fillRect(0,425,w,12);
    c.fillStyle="#ad9367";c.fillRect(145,440,810,100);c.strokeStyle="#dfd1ac";c.setLineDash([9,10]);c.beginPath();c.moveTo(550,435);c.lineTo(550,540);c.stroke();c.setLineDash([]);
  }
  statue(c,s,team){const x=s.x,col=COLORS[team];c.fillStyle="#525e64";c.fillRect(x-48,315,96,125);c.fillStyle="#7e898c";c.fillRect(x-58,300,116,18);c.fillRect(x-38,275,76,25);c.fillStyle="#333f46";c.beginPath();c.arc(x,375,20,Math.PI,0);c.fill();c.fillRect(x-20,375,40,65);
    c.fillStyle=col;c.fillRect(x-3,235,6,48);c.beginPath();c.moveTo(x+3,238);c.lineTo(x+53,251);c.lineTo(x+3,270);c.fill();
    c.fillStyle="#18232d";c.fillRect(x-62,210,124,8);c.fillStyle=team==="blue"?"#65c887":"#e36a6a";c.fillRect(x-62,210,124*Math.max(0,s.hp/s.max),8);
  }
  unit(c,u,selected){const x=u.x,y=u.y,walk=Math.sin(this.time*7+u.id)*Math.min(1,Math.abs(u.vx||0)/35),bob=Math.sin(this.time*3+u.id)*1.5;
    const team=COLORS[u.team],dark=u.team==="blue"?"#204b6c":"#702e36",skin=u.skinColor||"#d5aa83";c.save();c.translate(x,y+bob);c.scale(u.team==="blue"?1:-1,1);
    c.fillStyle="#15202a55";c.beginPath();c.ellipse(0,3,u.type==="giant"?24:13,4,0,0,Math.PI*2);c.fill();
    const scale=u.type==="giant"?1.75:u.type==="spear"?1.12:1;
    c.scale(scale,scale);c.lineCap="round";
    const line=(x1,y1,x2,y2,width,color)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()};
    line(-4,-27,-7+walk*8,-3,5,"#20262b");line(4,-27,7-walk*8,-3,5,"#20262b");
    line(-7+walk*8,-3,-13+walk*8,0,6,dark);line(7-walk*8,-3,13-walk*8,0,6,dark);
    c.fillStyle=team;c.beginPath();c.moveTo(-9,-58);c.lineTo(9,-58);c.lineTo(12,-29);c.lineTo(-12,-29);c.fill();line(0,-58,0,-29,7,"#20262b");
    line(-8,-52,-14,-40,5,"#20262b");line(8,-52,15,-43,5,"#20262b");
    c.fillStyle=skin;c.beginPath();c.arc(0,-69,9,0,Math.PI*2);c.fill();c.fillStyle=dark;c.beginPath();c.arc(0,-72,9,Math.PI,Math.PI*2);c.fill();
    if(u.type==="sword"){line(14,-43,23,-62,4,"#20262b");line(23,-62,31,-91,3,"#d5dfe5");line(18,-64,29,-60,4,"#9b744b")}
    else if(u.type==="archer"){line(14,-43,22,-61,4,"#20262b");line(22,-61,38,-85,3,"#d6b18b");line(38,-92,48,-72,2,"#a16b3c");line(48,-72,38,-58,2,"#a16b3c");line(38,-92,38,-58,1,"#eee")}
    else if(u.type==="spear"){line(13,-44,21,-63,5,"#20262b");line(21,-63,29,-107,3,"#b9c6ce");line(24,-107,29,-119,4,"#d5dce0");c.fillStyle="#8e9ba4";c.beginPath();c.arc(-11,-48,10,0,Math.PI*2);c.fill()}
    else if(u.type==="mage"){line(13,-44,22,-62,4,"#20262b");line(22,-62,24,-103,4,"#805b3a");c.fillStyle="#9be5ff";c.beginPath();c.arc(24,-108,7,0,Math.PI*2);c.fill();c.fillStyle="#4a3c70";c.beginPath();c.moveTo(-12,-60);c.lineTo(0,-85);c.lineTo(12,-60);c.fill()}
    else if(u.type==="giant"){line(12,-45,25,-55,8,"#20262b");line(25,-55,39,-80,8,"#6e513c");c.fillStyle="#8b969b";c.fillRect(-15,-55,30,8)}
    else {line(13,-44,22,-62,4,"#20262b");line(22,-62,38,-91,4,"#795536");line(31,-86,47,-92,6,"#b4c0c7")}
    if(selected){c.strokeStyle="#fff2a6";c.lineWidth=2;c.beginPath();c.arc(0,-38,27,0,Math.PI*2);c.stroke()}
    c.restore();
    if(u.burn>0)for(let i=0;i<3;i++){const t=(this.time*1.6+i/3+u.id*.17)%1;c.globalAlpha=1-t;c.fillStyle=i%2?"#ffd45a":"#ff6a2a";c.beginPath();c.arc(x-9+i*9,y-25-t*50,3.5,0,Math.PI*2);c.fill()}c.globalAlpha=1;
    const bw=u.type==="giant"?45:30;c.fillStyle="#1b2228";c.fillRect(x-bw/2,y-102-(u.type==="giant"?30:0),bw,4);c.fillStyle=u.team==="blue"?"#69d18a":"#ef7474";c.fillRect(x-bw/2,y-102-(u.type==="giant"?30:0),bw*Math.max(0,u.hp/u.maxHp),4);
  }
  effects(c,dt){for(const p of this.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=150*dt;p.life-=dt;c.globalAlpha=Math.max(0,p.life/.45);c.fillStyle=p.color;c.fillRect(p.x,p.y,4,4)}c.globalAlpha=1;this.particles=this.particles.filter(p=>p.life>0)}
  drawSpell(c,e){if(e.meteor){c.fillStyle="#ffb04e";c.globalAlpha=.85;c.beginPath();c.arc(e.meteor.x,e.meteor.y,18+Math.sin(this.time*15)*3,0,Math.PI*2);c.fill();c.globalAlpha=1}}
}
