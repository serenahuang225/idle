import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import rules from '../../mobile/idle.js'
const g={time:0,owned:[5,0,0,0,0,0],branch:0,prestige:0}
assert.deepEqual([1,2,3,4,5,6].map(rules.interval),[0,5,4,3,2,2])
assert.equal(rules.payout(g,5000,()=>1).amount,20)
assert.equal(rules.payout({...g,autoSeconds:4},1000,()=>1).flushes,1)
assert.equal(rules.payout(g,90000000,()=>1).flushes,5760)
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true})
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,200))})
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
await p.goto('http://localhost:8081')
p.setDefaultTimeout(14000)
await p.getByText('Auto-flush unlocks at Lv. 2').waitFor()
await p.evaluate(()=>localStorage.tycoon1=JSON.stringify({...JSON.parse(localStorage.tycoon1),cash:500,owned:[4,0,0,0,0,0],time:Date.now()}))
await p.reload()
await p.getByText('$120',{exact:true}).tap()
await p.getByText(/every 5s/).waitFor()
await p.getByText(/Auto.*\+\$16/).waitFor()
await p.waitForTimeout(170)
await p.screenshot({path:'screenshots/toilet/idle-preview.png'})
const save=()=>p.evaluate(()=>JSON.parse(localStorage.tycoon1))
assert.equal((await save()).taps,1)
await p.evaluate(()=>localStorage.tycoon1=JSON.stringify({...JSON.parse(localStorage.tycoon1),time:Date.now()-25000}))
await p.reload()
await p.getByText(/Welcome back/).waitFor()
const resumed=await save()
assert.ok(resumed.taps>=6 && resumed.album.includes(0))
assert.deepEqual(errors,[])
}finally{await b.close()}
