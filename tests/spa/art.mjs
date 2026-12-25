import assert from 'node:assert/strict'
import {art} from '../../scenes/spa/art.mjs'
import milestones from '../../spa/transformations.js'
let draws=[]
const kit=Object.fromEntries(['put','box','ball','ring','cyl','tree','flower'].map(type=>[type,(...args)=>{
 assert.ok(args.every(Number.isFinite),type+' '+args)
 draws.push([type,...args])
}]))
const decor=art(kit)
for(let i=0;i<26;i++){
 const track=milestones.upgrades(Math.min(i,18),Math.max(0,i-18))
 let last='[]'
 assert.equal(track.length,7)
 for(let t=1;t<=7;t++){
 draws=[]
 decor.build(i,t);decor.animate(i,t,1580)
 const current=JSON.stringify(draws)
 assert.notEqual(current,last,track[t-1])
 last=current
 }
}
console.log('All 182 milestones change the scene.')
