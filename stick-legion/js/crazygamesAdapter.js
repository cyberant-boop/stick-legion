// Safe local-host adapter. No SDK script is loaded and no network request is made.
// If CrazyGames SDK is present in a portal build, these methods can be wired to it.
export class CrazyGamesAdapter{
  constructor(){this.sdk=window.CrazyGames?.SDK||null}
  async init(){try{await this.sdk?.init?.();return Boolean(this.sdk)}catch{return false}}
  gameplayStart(){try{this.sdk?.game?. gameplayStart?.()}catch{}}
  gameplayStop(){try{this.sdk?.game?.gameplayStop?.()}catch{}}
  happytime(){try{this.sdk?.game?.happytime?.()}catch{}}
  showAd(){return Promise.resolve({shown:false,reason:"SDK not connected"})}
  get isAvailable(){return Boolean(this.sdk)}
}
