export class AudioSystem{
  constructor(){this.ctx=null;this.muted=false}
  init(){if(!this.ctx){const C=window.AudioContext||window.webkitAudioContext;if(C)this.ctx=new C()}if(this.ctx?.state==="suspended")this.ctx.resume()}
  toggle(){this.muted=!this.muted;return this.muted}
  tone(freq=440,duration=.08,type="sine",volume=.035,slide=0){
    if(this.muted)return;this.init();if(!this.ctx)return;
    const o=this.ctx.createOscillator(),g=this.ctx.createGain(),now=this.ctx.currentTime;
    o.type=type;o.frequency.setValueAtTime(freq,now);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),now+duration);
    g.gain.setValueAtTime(volume,now);g.gain.exponentialRampToValueAtTime(.001,now+duration);
    o.connect(g);g.connect(this.ctx.destination);o.start(now);o.stop(now+duration);
  }
  play(kind){const map={gold:[880,.09,"triangle",.04,-300],steel:[190,.12,"square",.025,90],bow:[520,.1,"triangle",.025,-280],impact:[85,.2,"sawtooth",.04,-45],spell:[660,.28,"sine",.04,600],train:[420,.13,"triangle",.03,180],heal:[740,.2,"sine",.035,240]};
    const p=map[kind]||map.impact;this.tone(...p)}
}
