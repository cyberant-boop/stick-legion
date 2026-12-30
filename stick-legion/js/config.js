export const GAME = Object.freeze({
  WIDTH:1100, HEIGHT:540, GROUND:430, PLAYER_X:115, ENEMY_X:985,
  POP_CAP:30, START_GOLD:250, START_GEMS:0, SAVE_KEY:"stick-legion-save-v1",
  STATUE_HP:1200, BURN_DPS:8, BURN_DURATION:3, WEAPON_BONUS:5, GOLD_TICK:1, MAX_DT:0.05
});
export const UNITS = Object.freeze({
  miner:{name:"Miner",icon:"⛏",cost:75,train:4,pop:1,hp:75,speed:42,damage:5,range:34,rate:1.5,gold:28,role:"worker"},
  sword:{name:"Sword-Fighter",icon:"⚔",cost:100,train:5,pop:1,hp:145,speed:76,damage:24,range:38,rate:.85,role:"melee"},
  archer:{name:"Archer",icon:"➶",cost:125,train:6,pop:1,hp:85,speed:48,damage:19,range:250,rate:1.35,role:"ranged"},
  spear:{name:"Spearman",icon:"🛡",cost:175,train:8,pop:2,hp:280,speed:39,damage:31,range:65,rate:1.25,role:"tank"},
  mage:{name:"Mage",icon:"✨",cost:250,train:11,pop:2,hp:115,speed:34,damage:37,range:205,rate:2.3,role:"magic"},
  giant:{name:"Giant",icon:"🗿",cost:400,train:16,pop:5,hp:850,speed:23,damage:105,range:60,rate:2.8,role:"heavy"}
});
export const SKINS = Object.freeze({
  Default:{cost:0,speed:1,damage:1,armor:1,perk:"Balanced"},
  Leaf:{cost:0,speed:1.12,damage:1,armor:1,perk:"Faster movement"},
  Ice:{cost:0,speed:1,damage:1,armor:1,perk:"Attacks slow enemies"},
  Savage:{cost:0,speed:1,damage:1.08,armor:1.08,perk:"Resists stun; bonus vs undead"},
  Lava:{cost:0,speed:1,damage:1.12,armor:1,perk:"Burning hits"},
  Undead:{cost:0,speed:1,damage:1,armor:1,perk:"Chance to reanimate fallen units"},
  Voltaic:{cost:0,speed:1,damage:1.08,armor:1,perk:"Chain shock attacks"},
  Vamp:{cost:0,speed:1,damage:1,armor:1,perk:"Small lifesteal"},
  Salvage:{cost:0,speed:1,damage:1,armor:1.05,perk:"Bonus gold on kills"},
  Pyroblaze:{cost:0,speed:1,damage:1.16,armor:.95,perk:"Strong burn; lighter armor"}
});
export const DIFFICULTY={normal:{enemyGold:1,enemyDamage:1,enemyRate:1},hard:{enemyGold:1.25,enemyDamage:1.15,enemyRate:.85},insane:{enemyGold:1.55,enemyDamage:1.3,enemyRate:.7}};
