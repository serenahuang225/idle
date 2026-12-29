# The first ten minutes

**The hook, in one line:** restore a ruined teahouse for spirits.

A new player should do something with their own hands in the first five seconds, see
what the whole game is about within thirty, and always know that something else is
coming. Nothing here is a wall of text, and no menu appears before it is useful.

| Minute | What happens | What it teaches | What the player wants next |
|---|---|---|---|
| 0:00 | Dark, fog, one unlit lantern. "Restore the teahouse." Tap the lantern. | You touch the world, not a menu. | To see what is out there. |
| 0:05 | The lantern catches. The camera climbs past ruined floors in the fog, then comes back down as the first boat arrives. | The goal: bring all ten floors back. | To start. |
| 0:25 | One button and one tip: upgrade the Lantern Dock. | Guests pay, coins repair. | Level 5. |
| 1:00 | The bell appears at dock level 3. | A burst of speed when you want it. | The first big repair. |
| 1:15 | **The first repair**, at level 5. Boards fly off, dust falls, lamps light one by one, guests cheer. A before-and-after picture can be kept. | Repairs change the place, not just a number. | To mend something else. |
| 2:45 | **The first rare guest**, Wick, who follows the first lantern anyone lights. The guest book opens on nine more silhouettes, each with a hint. | Some guests only come at the right moment. | The other nine. |
| 3:00 | Wick's thank-you gift pays for the Leaf Pantry. The Tea and Helpers menus open with it, and the first tea is mixed. | New floors open new things to do. | A tea and a helper of their own. |
| 4:00 | Room to wander: a small door in the wall and a wind chime both answer a tap. | The house keeps secrets. | To poke at everything. |
| 6:00 | **The first golden moment.** The interface clears and the sky puts on a show. | It is worth looking up. | To see the other two. |
| 8:00 | **The first rain.** Wood shines, lamps reflect, and the rain frog the guest book hinted at turns up. | The hints were true. | To come back at another hour. |
| 10:00 | Saving for the Grand Tea Hall, with a guest book to fill and a seasonal event to join. | There is always something next. | To see what came by while they were away. |

The times are for a player who taps steadily. They come from playing the rules with a
simulated newcomer, so check them again after changing early prices or the timers in
`restore` in `wonders.js`.

## Rules that keep it working

- Every menu waits until it has something to offer (`reveals` in `wonders.js`). Once a
  player owns the thing a menu is for, it never goes away again.
- The first rare guest, golden moment and rain are timed by minutes *played*, not by
  the clock, so everyone sees them. Later ones are spaced out and come by chance.
- One new thing at a time. Tips wait while something else is going on.
- The opening can be skipped, takes one tap, and never plays for anyone with an
  existing teahouse.
- With less motion on, the opening is still pictures instead of a moving camera. With a
  screen reader on, everything here is a button.
- Nothing is lost by leaving. A surprise that is missed comes again, and the yearly
  events keep their progress until next year.

## How to tell if it works

Watch somebody new play without helping, and write down when they first:

1. smile or say something out loud (hoped for: before 1:30),
2. tap something nobody told them to (before 5:00),
3. ask what is on a floor they have not opened (before 3:00),
4. open the guest book a second time (before 10:00).

If they stop to read, or ask "what do I do?", that minute has too much in it.
