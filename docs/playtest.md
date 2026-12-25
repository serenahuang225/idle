# Play-testing Bubble Bungalow

Five people is enough to find most problems. Pick people who don't know the game, and give each of them a phone.

## First session (15 minutes)

Start with a new game (Settings, Start over). Say only: "This is a game about looking after a spa. Play however you like, and say what you're thinking." Don't help, even when they're stuck.

Write down:

1. How long until they look after their first guest without help?
2. How long until they build the Cedar Sauna?
3. Did they read the story scenes, or skip them?
4. Which buttons did they tap by mistake or never notice? Could they find Helpers and Move, inside Build?
5. When did they smile, and when did they sigh?

Then ask:

- What is this game about? (Listen for Nana Plum and the lanterns.)
- What would you do next if you kept playing?
- What was confusing?
- Did anything feel like a chore?

## After a week

Ask them to play whenever they feel like it, and don't remind them.

- On which days did you open it, and why?
- Which guest is your favourite? What happened in their story?
- Which mini game did you play most? Which did you stop playing?
- Was there a day with nothing to do?
- What are you waiting to find out?

## What to look for

| Sign | Likely fix |
| --- | --- |
| Two people get stuck at the same place | Change that screen before anything else |
| Story scenes get skipped | Shorten the lines in `spa/story.js` |
| People finish a resort in one day | Raise `starGoals` in `spa/game.js` |
| People stop between days 3 and 7 | Move the second resort, or a guest's first tale, earlier |
| Nobody plays a mini game | Point to it from the next-step card |
