// The whole story. Each line is "Speaker: words", and `|` separates lines.
// Saves count how many scenes and tales were read, so append only.
const scenes = (s) => s.trim().split("\n").map((t) => t.trim().split("|"));

// Eight chapters, one at each resort. A chapter has four scenes: arriving, two
// along the way, and lighting its lantern.
const chapters = [
  ["The key under the mat", scenes(`
Pip: Oh! You came. I'm Pip. I fold the towels here.|Pip: Nana Plum ran this spa for fifty years. Last winter she left, and nobody knows why.|Pip: She left you a key, a kettle, and this note.|Nana: "Dear one. The water has gone cool. Look after them for me. Start with the orange tub. Love, Nana."
Pip: Look, steam! The spring hasn't been this warm in months.|Mochi: I smelled warm water and simply had to nap near it. I'm Mochi. I can also work.|Pip: Mochi used to help Nana. When she isn't asleep.|Mochi: Nana said the water knows when it's loved. I thought she meant me.
Pip: I found something behind the towels. It's the key to Nana's own bungalow!|Pip: It's dusty, and the roof sings when it rains. She'd want someone to live in it.|Pip: There's a map on the wall, too. Eight spas. Eight lanterns. All of them dark.
Pip: The lantern! It lit all by itself!|Mochi: It isn't magic. Well, it's a little bit magic.|Nana: "If you're reading this, Bamboo is glowing. I knew you could. Now try the island. Bring a hat."|Pip: She planned this. She wants us to follow her.`)],
  ["The island that forgot to rest", scenes(`
Pip: So this is Tropical Island! Why does everyone look so tired?|Basil: Because the boats never stop. Tour after tour after tour. Hello. I'm Basil. I do pools.|Basil: Nana promised she'd be back by mango season. That was three mango seasons ago.
Basil: Did you see that? The captain sat down. He hasn't sat down since spring.|Pip: Nana used to say rest isn't the end of the work. It's part of it.|Basil: She said that? She never sat down once.
Basil: I found her coconut cup in the reeds. There's a drawing inside.|Pip: It's a mountain, and a tiny otter, carrying something that glows.|Basil: She was already carrying it when she passed through here. She told me it was soup.
Pip: Second lantern! You can see it from the sea.|Nana: "Did Basil tell you it was soup? It wasn't soup. The mountain next. Wear two scarves."|Basil: I knew it wasn't soup.`)],
  ["What the mountain kept warm", scenes(`
Maple: Mind the step, it's all ice. I'm Maple. I kept one fire going. Just the one.|Pip: All by yourself, all winter?|Maple: Nana asked me to. She said, "Someone will come up the hill." And here you are.
Maple: Folk are coming up from the valley again. I had to find more cups.|Maple: Nana stood right there, at the window, the night she came. Her paws were shaking.|Pip: From the cold?|Maple: I don't think it was the cold.
Pip: There's writing in the frost. It only shows when the room is warm enough.|Nana: "The First Spring is fading. It feeds all eight. I took its last ember, to keep it alive."|Maple: So that's what she was carrying. Oh, Nana. You could have told us.
Maple: There goes the lantern. They'll see that three valleys over.|Pip: She isn't running away. She's trying to save the water. On her own.|Maple: On her own is how she does everything. Go on, the gardens are next. Take a scone.`)],
  ["Tea for someone missing", scenes(`
Wally: Welcome. To. Kyoto. I'm. Wally.|Pip: Did Nana Plum come this way?|Wally: Yes. She had. Tea. She set out. Two cups. She only. Drank one.
Wally: I have been. Thinking.|Wally: Every guest. Asks me. "How is Nana?"|Wally: Nobody. Ever asked. Nana.
Pip: The second cup was still here, under the cherry tree. There's a note folded in the saucer.|Nana: "This one is for whoever comes to look for me. I hoped someone might."|Pip: She hoped. She didn't think anyone really would.
Wally: Lantern. Four. Very. Pretty.|Nana: "Halfway, dear one. The desert is dry, so carry water. And carry each other."|Pip: Wally, you're crying.|Wally: Slowly.`)],
  ["The well at the end of the sand", scenes(`
Pip: The oasis is nearly empty. Even the camels are whispering.|Basil: Pools with no water. This is my nightmare.|Pip: Every drop counts here. Let's make them count kindly.
Inspector: I inspected this well in Nana's first year. I failed it. Eleven faults.|Inspector: She fixed all eleven, then brought me lemonade. Nobody brings an inspector lemonade.|Inspector: Tell her... tell her it would pass now.
Pip: Look, the well is a mirror at night. You can see eight little lights in it. Four are glowing.|Mochi: And one that isn't on the map. Way down, under the sea, something orange.|Pip: That's the ember! She's still carrying it.
Pip: Five! The water's rising, Basil, look!|Basil: I'm not looking, I'm already in it.|Nana: "I've been so tired, dear one. But today the ember burned a bit brighter. Was that you?"`)],
  ["Letters in bottles", scenes(`
Pip: An underwater spa! I'm holding my breath. I don't need to, but I am.|Maple: There are bottles all along the reef. Every one has a letter in it.|Maple: They're from Nana, and none of them were ever sent.
Nana: "Day 40. I nearly turned back to ask for help. But they all have so much to do."|Pip: We'd have dropped everything. All of us. Why didn't she ask?|Mochi: Some people think love is a thing you only give away.
Duchess: I was dreadful to her once. I sent back a bath four times.|Duchess: She ran it a fifth time and sat with me until I'd said what was really wrong.|Duchess: I never asked what was wrong with her. I should like to.
Pip: Number six. The whole reef is singing.|Nana: "Last bottle. If I can't fix the Spring, don't be sad. It was a very good fifty years."|Pip: No. No, no. We're not leaving it there. Everyone, pack a bag. We're all going.`)],
  ["Everyone packs a bag", scenes(`
Pip: Clouds! Is everybody here?|Coco: Here! I brought oranges.|Flo: Here. I brought eleven cousins.|Ledger: Present. I closed the shop. I've never closed the shop.
Dozer: I had a dream about her. She was sitting very far up, holding something small in both hands.|Dozer: She'd fallen asleep sitting up. That's no way to sleep. I'm bringing a pillow.
Pip: I figured it out. The First Spring isn't fed by an ember at all.|Pip: Every time we looked after someone, it got warmer. It was never the fire. It was the caring.|Wally: And Nana. Cared for. Everyone. Except.|Pip: Except Nana.
Pip: Seven lanterns. You can see all of them from here, like a little road.|Goldie: I can fly ahead and tell her you're coming. Shall I?|Pip: Yes. Tell her to put the kettle on. No, wait. Tell her we'll do it.`)],
  ["Who looks after Nana", scenes(`
Zuzu: BIP. Visitor from below. You are looking for the small one who holds the light?|Pip: Yes! Is she all right?|Zuzu: She does not rest. We offered her the float. She said, "After everyone else."
Zuzu: The small one looked up today. She saw your lanterns. She counted them twice.|Pip: Did she say anything?|Zuzu: She said, "Oh." Then her eyes leaked. Is she broken?|Pip: No. I think she's a bit less broken.
Pip: She's just past that door. I don't know what to say.|Maple: Don't say anything. Run her a bath.|Pip: Orange, and not too hot. The way she taught us.
Pip: Nana?|Nana: You came. You all came. Look at you, so far from home.|Nana: I'm sorry. I thought if I let go for one minute, it would all go cold.|Pip: It's warm, Nana. Feel. It's been warm for ages. Your turn now.|Nana: Well. Perhaps just five minutes. Is that orange?|Pip: Welcome back, Nana Plum.`)],
];

// Five tales for each guest, in the order of `guests`. One can be read each day.
const tales = [
  scenes(`
Coco: Hello! I'm Coco. I come every day. Is that too much? It's every day.|Coco: The orange tub is my favorite place in the world. I've been to four places.
Coco: I'm scared of deep water. Don't tell the flamingos.|Coco: Nana put a little stool in the tub for me, so I could stand. She never said why it was there.
Coco: I've been practising. Yesterday I put my chin under. Just my chin!|Coco: My heart went like a drum. Then it went like a slower drum.
Coco: There's a pond behind my house. My brothers swim in it. I hold the towels.|Coco: Maybe this summer I'll hold one fewer towel.
Coco: I DID IT! I swam! The whole pond! Well, across the narrow bit!|Coco: You can have the stool back now. Somebody else might need it.`),
  scenes(`
Goldie: Oh, you saw me! Most people only see the sparkle.|Goldie: I'm Goldie. I bring good luck. It's a family business.
Goldie: Everyone's happy when I arrive. Then they look at the coins, not at me.|Goldie: You said hello first. I noticed.
Goldie: Can I tell you a secret? I don't know how the luck works. I just show up and hope.|Goldie: Nana told me that's how everybody does it.
Goldie: I tried a day off. No sparkles, no coins. I sat on a bench and ate a pear.|Goldie: Three people said good morning. To me! Just me!
Goldie: I've decided luck is mostly turning up for people.|Goldie: So I'll keep turning up. And you keep saying hello first. Deal?`),
  scenes(`
Pipkin: Brr. Good brr. I'm Pipkin. Do you have anything colder?|Pipkin: Back home, the ice sings at night. Here it only drips.
Pipkin: I left home on a very small iceberg. It was bigger when I left.|Pipkin: By the time I got here I was mostly just swimming.
Pipkin: I write to my mother every week. I tell her about the plunge pool.|Pipkin: I don't tell her I miss the singing. She'd only worry.
Pipkin: A letter came! She says the ice sang my name on my birthday.|Pipkin: She says she never told me she missed me, because I'd only worry.
Pipkin: She's coming to visit! On a bigger iceberg! I've measured the pool four times.|Pipkin: Is it cold enough? Is it homey enough? I think it might be both.`),
  scenes(`
Flo: Darling, I'm Flo. These are my cousins. No, there are more behind them.|Flo: We do everything together. Everything. All the time.
Flo: I have never been in a room by myself. Isn't that funny? I think it's funny.|Flo: What's it like?
Flo: I hid in the petal bath for ten minutes. Nobody found me.|Flo: I hummed a song. It was a different song from the one we all hum.
Flo: I told my cousins I'd like Thursdays to myself. I thought they'd cry.|Flo: Four of them asked if they could have a day too.
Flo: On Fridays now, we all come back and tell each other what we did alone.|Flo: It's the noisiest day of the week, darling. I wouldn't miss it.`),
  scenes(`
Dozer: Mm? Oh. Dozer. That's me. I wasn't asleep, I was resting my face.|Dozer: Take your time. I always do.
Dozer: I used to be a racing sloth. Fastest in my tree. I had a little cap.|Dozer: I won everything. I don't remember any of it.
Dozer: One day I stopped to look at a moth. It was a very good moth.|Dozer: The race finished without me. The moth and I watched the sun go down.
Dozer: My old coach came by. He asked when I'm coming back.|Dozer: I showed him a cloud. He stayed until dinner.
Dozer: I gave my racing cap to a snail. She looks marvellous.|Dozer: She asked how to win. I said, "Have you seen this moth?"`),
  scenes(`
Duchess: You may call me Duchess. Everybody does. It's not a title, it's what's on my bowl.|Duchess: This towel is adequate.
Duchess: I had a very grand house, once. Forty rooms. I could hear the clock in every one.|Duchess: Yours is much noisier. I haven't complained about it. Do write that down.
Duchess: I am told I'm "difficult". I simply find that if one complains, someone comes to talk.|Duchess: ...That sounded better before I said it aloud.
Duchess: Coco shared an orange with me today. Without being asked. It was sticky.|Duchess: I have kept the peel. Don't look at me like that.
Duchess: I've sold the grand house. I've taken two rooms near the river, next door to the hamster.|Duchess: The walls are thin and I can hear everybody. It's perfect.`),
  scenes(`
Ledger: Ledger's the name. Time is money. How long is this bath?|Ledger: Eleven minutes? I can do it in six.
Ledger: I've worked out that I'm worth four coins a minute.|Ledger: So this conversation has cost me nine. I'm having it anyway. Curious.
Ledger: My daughter drew me. She drew me from behind, walking out of a door.|Ledger: It's a very good likeness. That's what bothers me.
Ledger: I brought her here on Sunday. We were in the bubbles for two hours.|Ledger: I tried to work out what it cost. I couldn't find the right column.
Ledger: She drew me again. I'm in a tub, with foam on my head. I'm facing the front.|Ledger: I had it framed. It cost me one afternoon. Best price I ever paid.`),
  scenes(`
Inspector: Inspector. I inspect. Your towels are folded in thirds. Acceptable.|Inspector: I'll be back.
Inspector: People go quiet when I walk in. They straighten things.|Inspector: I would quite like to walk in somewhere and have nothing straightened.
Inspector: I was a very careful owlet. I counted the stars every night, in case one went missing.|Inspector: If one had, I'd have known. Somebody ought to know.
Inspector: I found a fault in your garden. One lantern hangs crooked.|Inspector: I have decided to leave it. I look at it every visit. It's my favorite.
Inspector: I've written your final report. It's one word. It says "Home".|Inspector: That isn't an official category. I've added it.`),
  scenes(`
Zuzu: BIP. I am Zuzu. I came to study the hot soup you sit in.|Zuzu: You do not eat it? Fascinating.
Zuzu: On my moon, everyone floats. Nobody can hug. We bounce off.|Zuzu: Yesterday the bear hugged me and I stayed hugged. I have written nine pages.
Zuzu: I tried to send a hug home by radio. They received "SQUEEZE" and evacuated the building.|Zuzu: More research is needed.
Zuzu: I have built a small blanket with weights in it. It holds you down, softly.|Zuzu: My grandmother is testing it. She has asked for it to never be removed.
Zuzu: My moon is opening a spa! With weighted blankets and orange soup!|Zuzu: I have named the first tub after you. The name does not fit on the tub.`),
  scenes(`
Marlo: Evening. I'm Marlo. I follow the seasons around the world, so I'm always just arriving.|Marlo: Or just leaving. Depends which way you're facing.
Marlo: I bring something from every month. A leaf, a bell, a bit of snow in a jar.|Marlo: The snow never lasts. I keep the jar.
Marlo: Nana Plum gave me this trunk. "For the things you want to keep," she said.|Marlo: It was empty for years. I didn't know what to put in it.
Marlo: I came back early this month. I don't usually come back to places.|Marlo: The path knew my feet. That's a strange feeling. Good strange.
Marlo: I've put your spa in my trunk. A pebble from the path, so I'll always know the way.|Marlo: A traveller's allowed one home. I looked it up.`),
];
// What each chapter is for, and what it turned out to mean, in a sentence.
const aims = [
  "Open Nana's old spa again and light its lantern.",
  "Help the island rest, and find out what Nana was carrying.",
  "Warm the mountain with Maple, and ask what she saw.",
  "Follow Nana to Wally's tea garden.",
  "Fill the dry well, and look for a sign of Nana.",
  "Find the letters Nana never sent.",
  "Bring everyone along, and work out what warms the water.",
  "Reach Nana, and look after her for once.",
];
const recaps = [
  "We warmed Nana's spa, and her lantern lit itself. Her note said to try the island next.",
  "Nana passed through with something glowing. She told Basil it was soup. It wasn't.",
  "The First Spring feeds all eight spas, and it's fading. Nana took its last ember to keep it alive.",
  "Nana poured two cups of tea. The second was for anyone who came to look for her.",
  "The well showed us the ember, deep under the sea. It burns brighter when we care for people.",
  "Nana was worn out, and never asked for help. Now everyone is coming with us.",
  "It was never the ember. Caring for each other is what keeps the water warm.",
  "Nana came home. Now people look after her, too.",
];
const STEPS = [0, 0.25, 0.6, 1];
const line = (text) => {
  const at = text.indexOf(": ");
  return { who: text.slice(0, at), says: text.slice(at + 2) };
};
module.exports = { aims, chapters, recaps, tales, STEPS, line };
