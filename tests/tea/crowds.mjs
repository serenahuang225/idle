// Plays many minutes of crowds in a few seconds each, and checks that the lift
// lines keep moving and nobody gets stuck or piles up. No server needed.
// node tests/tea/crowds.mjs [minutes] [house ...]
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html = JSON.parse(readFileSync("tea/room.js", "utf8").replace(/^export default |;\s*$/g, ""));
const [minutes = 6, ...only] = process.argv.slice(2).map(Number), houses = only.length ? only : [0, 1, 2, 3];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--ignore-gpu-blocklist"] });
const design = { stages: Array(10).fill(3), flow: 1.5, queue: 0.6, water: 0.5, leaf: 0.5, kinds: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 13, 14, 15, 16, 17], staff: [{ kind: 1, room: 1, rank: 5 }, { kind: 8, room: 3, rank: 5 }], pay: [], hour: 0, view: { room: 3, zoom: 1, command: 1 }, inset: { top: 0, bottom: 0 } };
const decorated=process.env.DECORATED==="1";
if(decorated)design.interiors=design.stages.map((_,i)=>i===3?
 {items:[1,2],poses:[{x:-2.9,z:-1,angle:0},{x:1.6,z:-1,angle:0}]}:i===4?
 {items:[1,106,2],poses:[{x:-2.9,z:-1,angle:0},{x:2.9,z:-1,angle:30},{x:0,z:-2,angle:45}]}:null);
await Promise.all(houses.map(async (house) => {
  const p = await b.newPage({ viewport: { width: 240, height: 300 } }), errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.route("**/*", (r) => r.fulfill({ contentType: "text/html", body: html }));
  await p.addInitScript((house) => {
    // Frames are kept back, so the test can run them as fast as it likes.
    const real = requestAnimationFrame.bind(window);
    Object.assign(window, { house, held: null, requestAnimationFrame: (f) => (held ? held.push(f) : real((t) => f((window.clock = t)))) });
  }, house);
  await p.goto("http://crowds.test/");
  await p.waitForFunction("window.pulse");
  await p.evaluate((d) => pulse(d), design);
  await p.waitForFunction("window.settled", null, { timeout: 40000 });
  await p.evaluate(() => {
    for (const k of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"]) WebGL2RenderingContext.prototype[k] = () => {};
    Object.assign(window, { held: [], since: new Map(), moved: {}, contacts: new Map(), transfersSeen:new Set(), boatOn:0,boatOff:0,exits:0 });
  });
  await p.waitForTimeout(100);
  let rides = 0, close = 0, ground = 0, longest=0;const visits=new Set();
  for (let m = 1; m <= minutes; m++) {
    const now = await p.evaluate(async () => {
      const out = { transport:0, transfers:[],ground:0, longest:0, interactions:[], rides: 0, line: 0, stuck: [], close: 0 };
      for (let i = 0; i < 1800; i++) {
        const list = held;
        held = [];
        clock += 33.4;
        for (const f of list) f(clock);
        // One gangway per berth, and one transfer at a time per lift landing.
        const doors=new Set();
        for(const a of tower.actors){
          if(a.gone)continue;
          if(a.crossing){
            if(doors.has("pier"))throw Error("Simultaneous ferry transfers");
            doors.add("pier");
            if(!transfersSeen.has(a)){
              transfersSeen.add(a);
              if(a.crossing==="on")boatOn++;else boatOff++;
            }
          } else transfersSeen.delete(a);
          if(!a.riding)continue;
          const trip=a.steps[0];
          if(!trip.out && trip.t>=trip.last+.2)continue;
          const floor=trip.out?trip.ride:a.floor;
          if(doors.has(floor))throw Error("Simultaneous lift transfers on "+floor);
          doors.add(floor);
          if(trip.out&&!trip.counted){trip.counted=true;exits++}
        }
        const conflicts=tower.transportContacts(.7);
        for(const pair of conflicts){
          out.transport++;
          if(out.transfers.length<4)out.transfers.push(pair.map(a=>[a.kind,a.crossing||(a.vessel?"boat":a.riding?(a.steps[0].out?"out":"cup"):a.fall?"whale":a.act||"walker"),a.x.toFixed(1),a.y.toFixed(1),a.z.toFixed(1)]));
        }
        const pairs=tower.groundContacts(.7);
          if(pairs.length&&!out.example){
            const ids=pairs[0].split(":").map(Number);
            out.example=tower.actors.filter(a=>ids.includes(a.seed)).map(a=>[a.kind,a.floor??a.crew,a.act||Object.keys(a.steps[0]||{})[0],a.seat?.x,a.x,a.z,a.was]);
          }
          out.ground+=pairs.length;
          const next=new Map();
          for(const key of pairs){
            const duration=1+(contacts.get(key)||0);
            next.set(key,duration);
            out.longest=Math.max(out.longest,duration);
          }
          window.contacts=next;
        if (i % 15 === 0) {
          const waiting = {};
          for (const a of tower.actors) {
            const s = a.steps?.[0];
            if(a.seat?.custom&&!a.gone){
              if(a.seat.by!==a)throw Error("Double booking");
              if(a.seat.chair&&a.now.sit>.8||!a.seat.chair&&a.now.work>.6){
                const event=(a.helper?"helper":"guest")+(a.seat.chair?" sits":" works");
                if(!out.interactions.includes(event))out.interactions.push(event);
              }
            }
            if (!a.guest || a.off || !s) continue;
            if (!since.has(s)) since.set(s, clock);
            if (s.cup && !s.told) { s.told = 1; out.rides++; moved[a.floor] = clock; }
            if (s.ride != null && !s.cup) waiting[a.floor] = (waiting[a.floor] || 0) + 1;
            // The front desk can be a long wait, but it has to end.
            if (s.rest == null && clock - since.get(s) > (s.line ? 120000 : 60000) && !s.told) { s.told = 1; out.stuck.push("floor " + a.floor + " " + Object.keys(s)[0]); }
          }
          for (let f = 1; f < 10; f++) {
            if (!(waiting[f] > 2)) moved[f] = clock;
            out.line = Math.max(out.line, (clock - moved[f]) / 1000);
          }
          const all=tower.crowded(0.7);
          out.close += all / 120;

        }
        if (i % 200 === 0) await new Promise((d) => setTimeout(d));
      }
      return out;
    });

    now.interactions.forEach(v=>visits.add(v));
    const where = "house " + house + ", minute " + m;
    assert.deepEqual(now.stuck, [], where);
    assert.ok(now.line < 45, where + ": a lift line stood still for " + now.line.toFixed(0) + "s");
    assert.ok(now.close < 2, where + ": " + now.close.toFixed(1) + " pairs overlap");
    assert.ok(now.longest<=1,where+": sustained ground overlap for "+now.longest+" frames");
    assert.ok(now.ground<=2,where+": "+now.ground+" ground contact frames");
    assert.ok(now.transport===0,where+": "+now.transport+" frames of lift or boat overlap "+JSON.stringify(now.transfers));
    if (m > 2) assert.ok(now.rides > 20, where + ": only " + now.rides + " rides");
    if(now.example)console.log(where,JSON.stringify(now.example));
    ground+=now.ground;longest=Math.max(longest,now.longest);
    rides += now.rides;
    close += now.close / minutes;
  }
  const counts=await p.evaluate(()=>({boarded:boatOn,disembarked:boatOff,liftExits:exits}));
  console.log("House",house,counts);
  if(minutes>=2)assert.ok(counts.disembarked>0&&counts.liftExits>0,"No transfers");
  if(minutes>=4)assert.ok(counts.boarded>0,"No return passengers");
  console.log("House", house, "ground contacts",ground,"longest consecutive samples",longest);
  assert.deepEqual(errors, []);
  if(decorated){
    console.log(house,[...visits]);
    for(const action of ["guest sits","helper sits","helper works"])assert.ok(visits.has(action),house+": "+action);
  }
  console.log("House " + house + ": " + Math.round(rides / minutes) + " rides a minute, " + close.toFixed(2) + " overlaps");
}));
await b.close();
console.log("Crowds keep moving");
