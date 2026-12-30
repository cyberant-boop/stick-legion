// Safe local-host adapter. It loads no SDK script and makes no network request itself.
// If a portal build provides window.CrazyGames.SDK, calls are forwarded to it.
export class CrazyGamesAdapter{
  constructor(){this.sdk=globalThis.window?.CrazyGames?.SDK||null}
  async init(){try{await this.sdk?.init?.();return Boolean(this.sdk)}catch{return false}}
  call(name){try{const r=this.sdk?.game?.[name]?.();r?.catch?.(()=>{})}catch{}}
  loadingStart(){this.call("loadingStart")}
  loadingStop(){this.call("loadingStop")}
  gameplayStart(){this.call("gameplayStart")}
  gameplayStop(){this.call("gameplayStop")}
  happytime(){this.call("happytime")}
  showAd(){return Promise.resolve({shown:false,reason:"SDK not connected"})}
  get isAvailable(){return Boolean(this.sdk)}
}
