---
layout: post
title: "AI players, take two: running the party on my own Mac"
description: "solo-dm, my experiment in AI players for a human Dungeon Master, has been rebuilt around a local model, a small engine that keeps every number, and a party that can whisper behind my back."
category: posts
tags: ["ttrpg", "ai", "tools", "game-mastering", "dungeons-and-dragons", "the-auction"]
image:
  feature:
  credit:
  creditlink:
comments: false
share: true
---

Back in May I wrote [AI Dungeon Masters — But What About AI Players?]({% post_url 2026-05-14-ai-dungeon-masters-but-what-about-ai-players %}),
which turned the usual question on its head. Everyone was building AI Game
Masters; I wanted to stay behind the screen and let the machines play the
party. The project was [solo-dm](https://github.com/abuxton/solo-dm), and
the post ended with an honest list of where it fell short and an even longer
list of what should come next.

That list has been sitting on my desk looking at me ever since. Mostly the
bit where I admitted the whole thing needed a cloud subscription and could
not keep track of its own spell slots.

So I took it apart and built it again. This is the workbench report: what
changed, why, and what happened the first few times the new party sat down at
the table. It is a proof of concept, not a product, so please read every
result below with the caveat that it is early, it is mine and it has been
tested on exactly one kitchen-table-sized Mac.

---

**What I said was wrong with it**

The May post listed three problems, and it seems only fair to start there.

1. **The agents were consistent but not surprising.** A party of polite
   response optimisers is a party nobody wants to run a game for.
2. **The mechanics needed babysitting.** Keeping the agents rolling dice,
   tracking spell slots and respecting initiative took a lot of prompt
   engineering, and I still had to check their arithmetic.
3. **It needed OpenAI and GitHub Copilot.** That meant running costs and my
   campaign notes leaving the house, which is not ideal for anyone with
   privacy worries or a half-written adventure they would rather keep to
   themselves.

Take two goes after all three, though with very different levels of success.

---

**Nothing leaves the house**

The biggest change is the simplest to describe. The AI players now run on a
local model through [Ollama](https://ollama.com), on a 32 GB Mac. No API key,
no subscription, no campaign notes wandering off to somebody else's server.
The OpenAI and Copilot dependency has gone entirely.

The cost of that is speed and size. A model that fits in 32 GB of memory is a
lot smaller than the ones behind the commercial chat services, and it thinks
noticeably slower. That made "which model?" a real question rather than a
matter of picking the newest name on a list, so I built a small bake-off: run
the same scripted scene through each candidate model and compare how they
play, as well as how long they take.

My first test model was a coding model, `qwen3-coder:30b`, chosen mostly
because it was already on the machine. It managed about 5.5 seconds per
player reply, and a four-player scene of around ten Dungeon Master inputs took
about four and a half minutes. Not exactly the pace of a lively table, but not
the pace of a play-by-mail game either.

The winner of the bake-off was `qwen3:30b-a3b` with its "thinking" mode
switched off. It came in at about 7 seconds per player reply, against 25 to 43
seconds for the dense 24–27 billion parameter models I tried, and, more
importantly, it had the liveliest table. Those slower models were not
noticeably better players for all the extra waiting. I would treat that as one
person's result on one machine rather than a recommendation, but it was
clearer than I expected.

---

**The machine does the maths**

The May version had an Orchestrator Agent, a set of Player Agents and a Rules
Agent, wired together with prompts. It worked, mostly, in the way a group of
very confident people work when nobody has written anything down.

This time I wrote my own small engine instead of reaching for a multi-agent
framework, and gave it one firm rule: **the model never supplies a number**.
Every hit point, spell slot, condition, initiative count, roll and total comes
from code. The model decides what its character wants to do and what it says;
the engine works out what that means.

The dice come from [Avrae's `d20` library](https://github.com/avrae/d20), the
open-source dice engine behind the Avrae Discord bot, so expressions look like
`1d20+5` or `2d20kh1+5` for advantage. Rules content comes from the
[D&D System Reference Document 5.2.1](https://dnd.wizards.com/resources/systems-reference-document), released
by Wizards of the Coast under Creative Commons Attribution 4.0 (CC-BY 4.0).

The rolling rule took some thought. Attacks and spells roll as soon as a
player declares them, because waiting for permission to swing a sword is
nobody's idea of fun. Everything else, searching a room, persuading a guard,
sneaking past the cook, comes to me as a request, and I decide whether it
needs a roll and which skill applies. That keeps the [Dungeon Master]({{ '/glossary/' | relative_url }})
in charge of the parts of the game that are actually judgement calls, which is
rather the point of having one.

The Rules Agent is gone. It turns out the best rules arbiter for a language
model is not another language model. It is dull, reliable, tested
code.

---

**Players who whisper**

This is the bit I am most excited about, and the bit I am least sure of.

The May post's biggest caveat was surprise. My bet this time is that
surprise at a real table often comes from people knowing different things.
One player saw the stranger palm a coin, another is quietly planning to
pocket something, and the rogue has not told anyone about her deal with the
fence. So the AI players now talk on separate channels:

- **Table talk** that everyone hears.
- **Whispers** between two characters.
- **Private notes** to me, the Dungeon Master.
- **Private thoughts** that only that character (and I) can see.

Each player only ever sees what their character could know. That is enforced
in the engine, by building each player's view from the events their character
witnessed, rather than by asking the model nicely not to peek. Asking a
language model nicely not to peek is about as effective as asking a cat
nicely not to sit on the character sheets.

As the Dungeon Master I can play two ways. With secrets **masked**, I see that
a whisper happened (`Vex whispered to Pip`) but not what was said, so I find
out at the same moment as the table. With secrets **visible**, I see
everything and can plan around it. I can switch mid-session and reveal masked
secrets later, and the session log keeps the full record either way.

Whether this actually makes AI players more interesting is still an open
question. It needs a proper session with a human behind the screen, and that
has not happened yet.

---

**Rules for an open table**

The other design influence is the Alexandrian's
[Open Table Manifesto](https://thealexandrian.net/wordpress/38643/roleplaying-games/open-table-manifesto).
It is written for human groups with changing line-ups, but its principles turn
out to suit a party of AI players rather well. Characters are pregenerated.
Every scenario has a default goal and a default action, so a player who does
not know what to do has something sensible to fall back on. Sessions are
self-contained and end back at home base.

Each character is still one of the five archetypes from the May post
(Guardian, Seeker, Shadow, Heart and Wildcard), now layered on a 2024-style
D&D character sheet. The Wildcard remains my favourite, for broadly the same
reasons you would expect.

---

**The first live run**

The first real test used a small scene of my own, a night watch over a
granary. The results were, let us say, educational.

The AI players did two things I had not planned for. First, they started
inventing clues. One of them confidently reported "a pile of grain by the
fence", which was news to me, since I was the one supposedly running the
world. Second, they repeated themselves, cheerfully restating the same line or
action as if hoping I had not been listening the first time.

The invented clues were fixed with a single rule in the player instructions:
*only the DM describes the world*. The difference was immediate. The players
stopped narrating the scenery and started talking to each other instead
("Keep your eyes on it, Vex"), which is exactly what I wanted from them in the
first place.

Later I softened that rule a little. Players can now add small details to the
world, the kind of colour a human player adds without thinking, and I can
accept them or correct them. A human table works the same way, really. The
difference is that I do not usually have to issue a formal ruling on whether
the barmaid has a limp.

The repetition was a tougher nut, and I will come back to it.

---

**The AI party goes to the auction**

The real test scenario is *The Dwarven Auction*, the one-page adventure that
started the whole [Auction series]({% post_url 2026-09-30-the-auction-layer-cake-collected %}).
It was written and illustrated by **Nimrod Cortés** and published by
**[OR15 Publishing](https://www.or15.com/)**, and it remains their property. I
used the guard version, where the party are temporary security staff trying
to keep a sale of remarkable weapons from going wrong. If you want to know
what I think of the module itself, [the original review]({% post_url 2026-09-02-the-dwarven-auction-one-page-review %})
has the details. As with the rest of the series, nothing here reproduces its
text, art or map, and my copy stays out of the solo-dm repository.

To get the module into the engine, solo-dm has a scenario importer. It reads a
PDF, Word document or Markdown file and drafts the scenario format, including
a **player primer**: what the characters know at the start of the evening,
kept separate from what only the Dungeon Master knows. If that sounds
familiar, it is a close cousin of the [Auction player primer]({% post_url 2026-11-15-the-auction-player-primer %})
I have been wrestling with for humans.

The importer got the important things right: the structure of the evening,
the main threat and the people involved. It also invented two extra segments
that do not exist, borrowed its starting point from a different version of the
scenario, and quietly lost the auction lots, which is a bold choice for an
auction. That is exactly why it drafts and then waits for me to review, rather
than going straight to the table. A slightly confused assistant with a good
filing system is useful. A slightly confused assistant with publishing rights
is not.

(For the record: the PDF from the store is AES-encrypted, so importing it took
one extra library. A small, dull detail, but the sort that eats an evening.)

A scripted run of the auction took about three minutes, and it was the first
time the party felt like a party. Brannoc, our Guardian, stepped between Vex
and a whip-wielding gnome. Seren, the Heart, tried to talk the gnome down
("Please, let me help you. What's wrong?"). Vex, being a Shadow, slipped into
cover to watch the whole thing play out. Three characters, three instincts,
none of them told what to do. That is a small thing, but it is the small thing
I was hoping for.

---

**The repetition problem**

Now for the rough edge. In the original turn structure, after I narrated,
every player answered in turn, then the round continued for a few follow-up
passes so the players could react to each other. On those follow-up passes,
they repeated themselves. Seren offered the same welcome word for word twice.
Vex declared the same Perception check again. Every model in the bake-off did
it, which suggests the problem is in how I ask, not who I am asking. It is
written up as [solo-dm issue #26](https://github.com/abuxton/solo-dm/issues/26)
with a handful of possible fixes.

My most recent change takes a different angle. Instead of letting the whole
party chatter in a loop, solo-dm now uses what I have been calling step
pacing: the players take their turns one at a time, and each turn waits for
me. I can accept it with a keypress, reply to it, correct it or reject it
outright, in which case it never happened, and the engine refunds any spell
slot it spent and voids its rolls. I can also stop or skip a player who is
still thinking.

That feels much more like running a real table, where the Dungeon Master
responds to each player rather than sitting back while the party talks
itself in circles. Whether it actually cures the repetition, or just gives me
a quicker way to sweep it up, I will find out in play. Speculation, clearly
marked.

---

**Against the May caveats**

So, how does take two stack up against my own complaints?

- **Cost and privacy:** sorted. It runs locally, costs nothing beyond
  electricity, and nothing leaves the machine.
- **Mechanics:** much better. The engine owns every number, so there is no
  arithmetic to check and no spell slots to quietly reappear.
- **Surprise:** promising, unproven. The party has moments of genuinely
  distinct behaviour, and the whisper channels give them room for secrets.
  They also repeat themselves and need firm rules to stop them narrating the
  world. A human table is still better. Full stop, still.

---

**What comes next**

The immediate next step is the first proper human-in-the-loop playtest of
*The Dwarven Auction*, with me behind the screen and the AI party in front of
it. I want transcript highlights, moments where the party surprised me and
moments where it fell flat, and I want to know how it feels to run the same
scene with secrets masked versus visible. Expect a write-up.

Beyond that, the list looks a lot like the one from May, only shorter:

- **Discord and Avrae** as the front end, replacing the terminal.
- **The other Auction variants** from the series, starting with the heist.
- **Persistent player memory** across sessions.
- **Pathfinder**, and other systems after that.

The code is at <https://github.com/abuxton/solo-dm>. The proof-of-concept work
is on the `poc/local-ai-party` branch for now, with the design and plan in the
repository's docs. It is public, contributions are welcome, and if you have
tried AI players on your own hardware I would genuinely like to hear how your
table behaved.

The circle is still red. It just has a slightly warmer laptop in the middle of
it now.
