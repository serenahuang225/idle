import assert from "node:assert/strict";
import { apart, space, steer } from "../../scenes/tea/crowd.mjs";

const dt = 1 / 30;
function walker(x, seed, helper = false) {
  return {
    kind: "guest",
    x,
    y: 0,
    z: -3,
    floor: 3,
    seed,
    helper,
    guest: !helper,
    act: helper ? "helper" : null,
    steps: [{}],
    face: x < 0 ? Math.PI / 2 : -Math.PI / 2,
    want: { walk: 1 },
  };
}
// Opposing traffic passes without either body cutting across the other.
for (const reverse of [false, true]) {
  const guest = walker(-2, 0.2),
    staff = walker(2, 0.7, true);
  const list = reverse ? [staff, guest] : [guest, staff];
  for (let frame = 0; frame < 90; frame++) {
    for (const a of list) {
      const heading = steer(list, a, a === guest ? 3 : -3, -3, dt, () => true);
      a.face = heading;
      a.x += Math.sin(heading) * 1.55 * dt * a.throttle;
      a.z += Math.cos(heading) * 1.55 * dt * a.throttle;
    }
    space(list, dt);
    assert.ok(Math.hypot(guest.x - staff.x, guest.z - staff.z) >= apart(guest, staff) - 0.001);
  }
  assert.ok(guest.x > 1 && staff.x < -1);
}
// At a narrow doorway the lower-priority walker backs up. The other waits.
const a = walker(-0.45, 0.1),
  b = walker(0.45, 0.8, true),
  aisle = (_, z) => Math.abs(z + 3) < 0.1;
const facing = steer([a, b], a, 3, -3, dt, aisle);
steer([a, b], b, -3, -3, dt, aisle);
assert.ok(Math.sin(facing) < 0 && a.throttle > 0);
assert.equal(b.throttle, 0);
steer([b], b, -3, -3, dt, aisle);
assert.equal(b.throttle, 1);
// Following a slow walker should ease off rather than push from behind.
b.face = a.face;
steer([a, b], a, 3, -3, dt, aisle);
assert.ok(a.throttle < 0.5);
console.log("Head-on passing, doorway yielding and following distance hold");
