# Voices

The whole spoken script is 1238 lines, 52,810 characters. One character costs one credit on Eleven v4 at full price. The story, training flight and rescues come to about 20,300, and the boss fights add about 10,700. The rest is talk during ordinary missions, which only fits in 30,000 credits if the half-price offer applies. The tool records in that order.

A line without a recording is just a subtitle, so you can record one scene, play it, and stop there.

## 1. The parts

| Part | Who they are | Listen for | Characters (first version) |
|---|---|---|---|
| park | Lieutenant Park, the bridge. Young, exact, talks more when frightened | Young, quick, slightly nervous. Not cute | 7,679 |
| miller | Sergeant Miller, your wingmate. Complains about small things, never the big one | Dry, ordinary, a bit rough | 4,462 |
| vale | Commander Vale, she/her. Answers personal questions with orders | Low, level, older. Quiet authority | 3,871 |
| reyes | Major Reyes, your lead in the opening | Warm, fifties, unhurried, amused | 1,131 |
| control | Earth Control. One tired person on a night shift | Soft, unsure, human | 868 |
| dray | Marshal Dray. A quartermaster who counts people | Polite, tired, close. Never a villain | 540 |
| sabre | Captain of the frigate Sabre | Worn out, relieved | 199 |
| ace-cold | Rime, Gravewing, Pale Halo, Corona, Fear | Flat, precise, no hurry | 1,638 |
| ace-weary | Hollow, Undertow, Stormcaller, Tidebreaker, Warlord | Older, tired, decent | 1,859 |
| ace-young | Splinter, Fracture, Terror, Vitriol | Young, sharp, close to losing it | 1,260 |
| ace-hard | Smog, Regent, Cinder, Usurper | Heavy, proud, a working accent | 1,439 |

Four actors cover eighteen enemy pilots. The game shifts each one slightly so they do not sound like the same person.

## 2. Put your key in the terminal

Create an API key in your ElevenLabs account and allow Text to Speech, Voices (read) and User (read). Open a terminal in the game folder and type this with your own key. It lasts until you close that terminal and is not saved in the game.

```powershell
$env:ELEVENLABS_API_KEY = "paste your key here"
```

Never send the key to anybody, including in a chat.

## 3. Check the cast (free)

A voice is already chosen for everyone. This confirms your account can use them and prints a link to hear each one:

```powershell
node tools/voices.mjs cast
```

| Part | Voice |
|---|---|
| park | Elara, Crisp Pro Narrator |
| vale | Florence, Atmospheric Storyteller |
| miller | Baxter, Dry Calm Aussie |
| reyes | Darian, Warm Grounded Storyteller |
| dray | Eldrin, Crisp British Baritone |
| control | Talia, Warm Soft Guide |
| sabre | Sawyer, Midnight Storyteller |
| ace-cold | Finley, Articulate Anchor |
| ace-weary | Wyatt, Seasoned Mentor |
| ace-young | Callum, Husky Trickster |
| ace-hard | Kaelen, Amateur Warrior |
| oduya | Caleb, Trusted Guide |
| sato | Warren, Effortless and Cool |
| resolute | Alicia, Polished Global Anchor |
| wingman | Eddie, Natural and Helpful |
| amber-five | Maisie, Friendly Casual Neighbor |
| lark | Jade, Upbeat and Natural |
| cobalt | Lawrence, Bright and Informative |

They were chosen from their names and descriptions, not by ear. To swap one, find a voice on elevenlabs.io, add it to My Voices, copy its id with `node tools/voices.mjs voices`, and put it in `tools/casting.json`.

ElevenLabs' older standard voices (George, Brian, Sarah and so on) stop working on 31 December 2026. None are used here.

## 4. Record one scene first

The first scene of the game costs 424 characters:

```powershell
node tools/voices.mjs scene routine --max 500
```

Start a new game to hear it. If a voice is wrong, change its id, delete that person's files in the `voices` folder (they start with the name, like `park-`), and run the command again. When you are happy, the opening battle is `scene intro` and `scene prologue`.

## 5. Record the rest

```powershell
node tools/voices.mjs all --max 30000
```

It goes in order of importance, so if credits run out the story is already done. It never spends more than the number after `--max`, never records a line twice, and picks up where it stopped.

## Other commands

See what is recorded and what is left (free):

```powershell
node tools/voices.mjs
```

Record one line again. The file name is in the `voices` folder:

```powershell
node tools/voices.mjs retake park-abc123 --max 200
```

Changing the words of a line in the script means recording that line again.
