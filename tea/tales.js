// What guests share as you get to know them. Everything is by guest index, so
// append, never reorder. Each story comes in three parts, at 1, 3 and 5 hearts.
const tales = [
  ["He used to be a hill with a bench on it. Two people sat there every evening.", "One evening only one of them came. He got up to look for the other, and has been walking since.", "He never found them. But your cushions are always in pairs, he says, and that is close enough."],
  ["Glim hung outside a ferry house for sixty years, to show the last boat home.", "The ferry stopped. Nobody told the lantern, so it kept burning.", "Here somebody trims the wick and says goodnight. That was all it ever wanted."],
  ["Lady Drizzle was left on a train on the first sunny day of spring.", "She waited at the lost property desk until the desk was gone too.", "Her owner had stood in the rain holding her over a friend. She thinks about the friend's dry shoulders."],
  ["Woolly rained on a wedding once, by accident.", "The couple danced in it. Woolly has gone back to that field each year to say sorry.", "This year the field had an old pair of dancers in it, looking up."],
  ["Brother Cap keeps silent from dawn to noon. He says it began as a promise.", "His teacher asked him to listen for a bell. The teacher died before saying which bell.", "He thinks it might be yours. He is in no hurry to be sure."],
  ["Each stone in Stack was set there by somebody passing.", "The smallest one, on top, was put there by a child who had to be lifted up.", "The river moved years ago. Stack walks so that the child, grown now, might pass again."],
  ["Lord Ripple was won at a fair and carried home in a bag of water.", "The girl who won him outgrew the bowl before he did, and let him go in a pond.", "He became a lord there. He would give it up to hear her tap on the glass."],
  ["Conifer was picked up on a walk and kept in a coat pocket.", "The coat went to a grandson, who found the pinecone and planted it.", "It did not grow. It went walking instead, to thank him."],
  ["Chessa rolled into a ball in autumn when her brothers were small.", "When she unrolled they were taller than she was, and shy with her.", "She practices hugs here, by appointment, for when she goes home."],
  ["Somebody hung Tomorrow in a window and asked for one sunny day.", "It rained. Tomorrow has never forgiven itself.", "The child had wanted an outing with a father who was leaving. They stayed in and played cards. It was a good day, but nobody told Tomorrow."],
  ["The Night Stag walks ahead of lost people, always just far enough to follow.", "He may not speak to them. It is the only rule he was given.", "Some wave when they reach their door. He writes each one down in lamps."],
  ["Lady Halfmoon grinds rice alone, but the mortar was made for two.", "Her sister went to see snow and never wrote.", "She still sets out the second mallet. It is not sadness, she says. It is manners."],
  ["Drift does not remember the sea, only being told about it.", "The one who told it stories stayed behind in warmer water.", "It repeats them here, changing the ends a little so there is always more to tell."],
  ["The Traveling Inn has one room, and it has been booked for eleven years.", "The guest said they would be back by supper.", "Supper is kept warm. The lamp is on. That is what an inn is, it says."],
  ["Professor Hoo wrote a book with one mistake in it.", "A student found it and was too kind to say. He heard about it at the student's funeral.", "Now he asks everyone why, and listens to the whole answer."],
  ["Calla and her sister grew on one vine.", "One became a water flask for a pilgrim. One became a drum for a fair.", "They met again here. The flask had seen forty temples. The drum had seen children dance. Neither would swap."],
  ["Crease was a letter before it was a crane.", "Whoever wrote it folded it instead of posting it.", "It knows the words by heart. They are 'I should have come sooner.' It is still deciding who to tell."],
  ["First Snow comes once a year and stays a minute.", "People stop talking when it falls. It thinks it has done something wrong.", "You told it that they stop because it is beautiful. It stayed for two minutes that night."],
  ["Under the snow, Old Pinewhite is a fir who stood guard over a village.", "The village moved down the valley. He could not carry the snow and follow them.", "Every winter he walks a little way after them. He is nearly in sight of the roofs."],
  ["Yubo found the hot spring by falling into it.", "His whole troop followed him in that winter, and nobody froze.", "He is old now and goes in last, to be sure he has counted everyone."],
  ["Ren carries letters that have no address.", "Most are thank-you notes, written too late.", "Ren reads each one aloud at the right grave, then bows, then goes to the next."],
  ["Mado is a snow hut that children built for one night.", "They lit a lamp in it and poured sweet rice drink for whoever came by. Then the thaw began.", "It got up and left before it could melt in front of them."],
  ["Captain Moss-Back has carried sailors home on her shell.", "She could only ever carry one. She remembers the others by name.", "She says the names to the tide each evening. The tide says them back."],
  ["Roof-Cub's parents sit on a gate, one with its mouth open and one with it closed.", "Open keeps the good in and scares the bad off. Closed never lets go of what it has. Roof-Cub has not learned which it is.", "The house it was made for blew down in a storm. It guards your door now, mouth a little open."],
  ["Banyan Elder let down one root for each child who climbed her.", "The children grew up and moved over the water for work.", "She kept every root. That is how a tree learns to walk."],
  ["Swift-Fin leaps to see over the horizon.", "Her mother told her there was an island there where nobody is ever sent away.", "She has seen it now. She says the tea is good and the stairs are steep."],
];
// Name, how it helps while it is on display, and which picture it uses.
const keepsakes = [
  ["Half a bench", 0, 0], ["A ferry ticket", 1, 1], ["A dry handkerchief", 2, 2], ["A jar of soft rain", 3, 3], ["A bell with no clapper", 3, 4], ["The smallest stone", 0, 5],
  ["A paper fish scoop", 1, 1], ["A coat button", 2, 2], ["A chestnut shell", 0, 5], ["A deck of cards", 3, 1], ["A road lamp", 1, 3], ["A rice mallet", 0, 0],
  ["A bottled current", 2, 3], ["A brass room key", 1, 4], ["A corrected page", 0, 1], ["A pilgrim's flask", 2, 3], ["An unposted letter", 3, 1], ["A snowflake that stays", 2, 3],
  ["A fir cone", 0, 5], ["A folded bath towel", 2, 2], ["A postman's bell", 1, 4], ["A sweet rice cup", 0, 3], ["A sailor's whistle", 1, 4], ["A red roof tile", 0, 5], ["A swing rope", 3, 0], ["A blue scale", 3, 5],
];
// How keepsakes help, by kind: a bonus for each one on display.
const gifts = [
  [0.1, (n) => `Prices are ${n}% higher`],
  [0.08, (n) => `Guests are served ${n}% faster`],
  [0.15, (n) => `Earn ${n}% more while you are away`],
  [0.25, (n) => `Honored guests, events and whale tips pay ${n}% more`],
];
// What a guest asks for before the fourth heart: pouring their favorite tea,
// a floor at a level, or a side room at a level. Both count in the first tower.
const wishes = [
  ["floor", 6, 15], ["floor", 1, 30], ["tea"], ["tea"], ["side", 2, 2], ["floor", 3, 30], ["side", 5, 2], ["tea"], ["side", 6, 2], ["tea"], ["floor", 6, 30], ["tea"], ["floor", 7, 15],
  ["side", 0, 3], ["side", 10, 2], ["floor", 8, 15], ["side", 15, 2], ["tea"], ["tea"], ["floor", 7, 30], ["side", 0, 4], ["tea"], ["tea"], ["floor", 9, 15], ["tea"], ["tea"],
];
module.exports = { tales, keepsakes, gifts, wishes };
