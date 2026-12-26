# Project Vanguard: full project document

Written 25 December 2026 from the current build. Mission data, numbers and dialogue were pulled from the game's own files, so they match what is in the game today. Most numbers are tuning values and may change.

## 0. For the AI reading this

You are being asked to help with the **story** of a game that already runs. Please read this first.

- The world order, missions and bosses in sections 5 to 7 exist and are playable. New story should fit them, or say clearly which mission it wants changed.
- Section 8 lists everything the story leaves unanswered. That is the best place to start.
- Section 5 has every story scene. Section 7 has every mission step by step with its on-screen objectives. Section 12 describes every cutscene shot by shot, and section 13 lists all radio lines.
- Section 9 gives the exact slots where text can go, and how long it can be.
- "Project Vanguard" is a placeholder name. It is a personal, non-commercial project.
- Things the creator has decided: the fleet hides in an asteroid belt at the edge of the system; the war goes from the outer planets inward; **Earth is retaken before Mars**; Mars is the finale, with the whole fleet; every planet and moon has a boss aircraft; other solar systems may come later.
- The creator wants more depth in the story. They dislike hand-holding, repetition and anything that feels generic.

## 1. The game in short

A third-person space-combat game for PC and phones, from one codebase that runs in a browser. You are a pilot aboard the carrier *Vanguard*. Mars has taken the solar system. From a hideout past Pluto you take it back one world at a time.

**Inspirations named by the creator:** Armored Core 6 (industrial look, staggering bosses, pressure), Ace Combat (dogfights, named aces, radio chatter), COD Infinite Warfare (solar-system map, subtitles), Modern Warships (menu, touch layout), Star Wars (enemy motherships), Race The Sun (endless run).

**The loop:** dock on the carrier → pick a world on the star map → pick a mission → light-speed jump → fight → loot is collected automatically → land on the carrier → spend it on ships, guns and upgrades → next world.

**Feel:** arcade flying that levels itself, constant pressure from reinforcements, high adrenaline when damaged.

## 2. How it plays

### Controls

- **PC:** mouse steers, left click fires, right click launches a missile after LOCK, E or wheel swaps guns, W/S boost and brake, A/D barrel roll, Q flips to face behind, R drops flares, hold C to look around, 1 to 4 call support.
- **Phone:** left thumb steers, buttons on the right for fire, missile, gun, boost, brake, roll, flip and flares. A second finger looks around. Every control can be moved and resized. Automatic fire is a setting, off by default.

### Combat rules

- Each ship carries two guns: one for aircraft, one for buildings. The aircraft gun barely hurts structures.
- Orange missiles can be dodged with a roll. Violet missiles can only be beaten with flares, which are an upgrade.
- Destroying a target yourself repairs a little hull. Each finished stage of a mission restores 25%.
- Crashing is punished heavily and is often fatal at speed. Altitude and map edges are limited.
- Turrets and enemies keep coming until the objective is done.
- **Aiming:** the ring marks where to shoot, following turns. Shots aimed close to it are pulled onto it. The ship itself is never steered for you.
- **Missiles** need 1.2 seconds between shots. **Boost** run empty has to recover to 40% before it works again.
- **Checkpoints:** every finished stage is one. If you die, go back in from there with full health and what you destroyed still destroyed. Each return costs one rank.
- **Colours:** red is what to destroy, blue what to protect, yellow where to go, violet is optional.
- **Tips** appear when something is not working, such as using the wrong cannon on a building. They can be turned off.
- **Difficulty:** Easy, Normal or Hard in Settings, changeable at any time. It sets the damage you take, enemy health, how often they attack and how many attack at once. Easy and Normal start gentle and get harder world by world.
- A one-use shield worth 60% of the hull can be bought before a mission. It gets dearer on later worlds (250 at Pluto, 2,600 at Mars).
- Leaving a lost mission: rescue drones pull you out and half the salvage is lost.

### Support (free, limited per mission)

| Support | Uses | Cooldown | What it does |
|---|---|---|---|
| Airstrike | 1 | 75 s | Hold the button and keep your nose on a ground target to paint it. A frigate jumps in: shells for anything standing still, homing missiles for anything moving. Locked until the first stage is done. |
| Backup | 1 | 70 s | Friendly fighters fly in from the horizon and stay about a minute. |
| Repair | 5 | 25 s | A drone clamps on and restores up to half the hull. |
| Rearm | 2 | 25 s | A drone reloads missiles. |

Some missions have **jammers**. Until they are destroyed, airstrike and backup are unavailable.

### Grades and pay

Every mission has four bonus goals: finish in time, end with half your hull, never crash, and one more (all depots, enough kills of your own, or keeping the carrier healthy). Grades run D, C, B, A, S and pay ×0.75, ×1, ×1.25, ×1.55, ×2. Replays pay half.

### Locks

A world opens when the worlds before it are free. Missions on a world open in order, and a locked one says what to clear. Three optional missions are open from the start and are far too hard early on. The game warns, but lets you try.

### Endless run

A separate mode: steer low through an industrial canyon at sunset. Three hits, one restored every 3,000 m, and two pickups: seven seconds of smashing through everything, or a climb over the city. Everything collected is kept.

## 3. Ships, guns and economy

### Player ships

| Ship | Role | Credits | Alloy | Cores | Hull | Speed | Turn | Missiles |
|---|---|---|---|---|---|---|---|---|
| Kestrel | All-rounder | 0 | 0 | 0 | 170 | 108 | 2.05 | 6 |
| Lynx | Duelist | 45,000 | 820 | 8 | 150 | 122 | 2.75 | 6 |
| Dart | Interceptor | 65,000 | 1,180 | 12 | 165 | 150 | 2.45 | 8 |
| Corsair | Missile carrier | 90,000 | 1,640 | 16 | 240 | 112 | 2.05 | 24 |
| Anvil | Heavy attacker | 120,000 | 2,180 | 22 | 390 | 100 | 1.8 | 16 |
| Wraith | Stealth | 170,000 | 3,090 | 32 | 240 | 130 | 2.4 | 12 |
| Valkyr | Air superiority | 240,000 | 4,360 | 45 | 310 | 140 | 2.5 | 18 |
| Sovereign | Flagship fighter | 450,000 | 8,180 | 80 | 420 | 148 | 2.6 | 22 |

### Guns

| Gun | For | Character | Credits |
|---|---|---|---|
| Rotary cannon | Aircraft | Steady fire | 0 |
| Pulse laser | Aircraft | Fast and light, nearly no lead | 9,000 |
| Rail lance | Aircraft | One heavy shot, goes through | 22,000 |
| Breaker cannon | Structures | Slow shells that crack buildings | 0 |
| Siege howitzer | Structures | Very slow, levels a block | 26,000 |

### Enemy bases

Bases come in four kinds, so two worlds do not play the same: **scattered outposts** on the open terrain at different heights (separate floating islands on gas giants), a tight walled **stronghold**, a **stronghold with outposts** around it, and a full **city**.

### Upgrades

Every level shows on the ship: barrels, missile racks, armour plates, engine rings and flare pods. Each ship has five tracks (cannons, missiles, armor, engines, flares) with five levels each. A track costs about 18,880 credits in full. The carrier has three:

- **Salvage drones:** +15% loot per mark
- **Orbital battery:** +25% airstrike damage per mark, extra strike every second mark
- **Command deck:** Support returns 8% faster per mark, extra backup every second mark

Upgrading a ship is meant to be cheaper than buying the next one. The three currencies are credits, alloy and reactor cores.

## 4. Enemies

### Aircraft

| Type | Health | Speed | Character |
|---|---|---|---|
| Swarm | 22 | 122 | Tiny drones in packs |
| Lancer | 95 | 92 | Sniper. A red line follows you, stops, then fires |
| Gunship | 330 | 74 | Slow, armoured, fires missile volleys |
| Bomber | 300 | 82 | Slow and heavy, drops bombs |
| Scout | 46 | 96 | Weak and early |
| Fighter | 74 | 108 | The standard opponent |
| Ace | 200 | 126 | Fast, evasive, uses violet missiles and flares |

### Ground and space targets

Turrets, SAM launchers, shield generators, supply depots, base cores, missile silos, supply trucks, jammers, freighters, gun platforms and mines. Capital ships add shield nodes, deck guns and a reactor.

### Boss aircraft

One per world. Each arrives alone while everything else pulls back, gets a title shot, and changes at half health. Hitting hard and fast staggers it. At half health it says one of: "Enough. No more games.", "Now I am awake.", "You should have run."

| World | Boss | Mission | Attacks | Arrives saying | Dies saying |
|---|---|---|---|---|---|
| Pluto | **Hollow** | Long Dark | three charges straight through you | You're a long way off the shipping lane. Turn round while I'm being polite. | Cold out here. |
| Triton | **Rime** | Ice Shelf | aimed rail shots; streams of missiles | I had your heat before you cleared the clouds. | I led you too far... |
| Neptune | **Undertow** | Storm Anchor | lightning strikes around you; lays mines in your path | I've flown this wind for ten years. You've had, what, a minute? | Losing lift. |
| Miranda | **Gravewing** | Gravewing | vanishes and reappears behind you; streams of missiles | I saw your carrier over Earth. I thought it burned. | Fair enough. |
| Uranus | **Pale Halo** | Glass Harbour | expanding rings of shots; a sweeping beam; lays mines in your path | This yard is closed. You're not on the list. | I have no control. I have no |
| Enceladus | **Splinter** | South Pole | streams of missiles; three charges straight through you | Low gravity makes people sloppy. Watch your drift. | Too fast. My mistake. |
| Titan | **Smog** | Methane Works | lays mines in your path; releases drones | You can't see me, can you? I can see you fine. | I can't see the deck. I can't see the... |
| Saturn | **Regent** | The Crown | expanding rings of shots; a sweeping beam | Three fleets eat because of this city. I'm not letting you have it. | Somebody tell Dray. |
| Io | **Cinder** | Sulfur Pit | a sweeping beam; slow heavy shells | Ash gets in the intakes. Give it five minutes, you'll hear it. | There goes the engine. |
| Europa | **Fracture** | Cold Storage | aimed rail shots; vanishes and reappears behind you | Those cores are keeping people warm. You can't have them. | It's all coming apart. |
| Jupiter | **Stormcaller** | Red Eye | lightning strikes around you; expanding rings of shots | You flew that into this? Who signs off on you? | It was only wind. I should've... |
| Mercury | **Corona** | Terminator Line | a sweeping beam; streams of missiles | Everyone puts the sun at their back. So that's where I look. | Too bright. I can't |
| Venus | **Vitriol** | Acid Test | slow heavy shells; releases drones; lightning strikes around you | That smell's your seals going. It starts with the smell. | I have a breach in the canopy. |
| Luna | **Tidebreaker** | Tranquility | a sweeping beam; aimed rail shots | You can see your coast from here. It's further than it looks. | You were late again. |
| Earth | **Usurper** | Occupied Coast | three charges straight through you; expanding rings of shots; streams of missiles | It took me months to get this city quiet. I'm not giving it back. | My thruster, it |
| Phobos | **Fear** | Reactor Deep | vanishes and reappears behind you; lays mines in your path | There were three of you a second ago. Weren't there? | You never looked. |
| Deimos | **Terror** | Quiet Rock | vanishes and reappears behind you; three charges straight through you; aimed rail shots | Phobos is gone, or it is about to be. He was my brother. | All right. All right. |
| Mars | **Warlord** | Hammer of Olympus | a sweeping beam; streams of missiles; expanding rings of shots; releases drones | There are nine thousand people behind this gate, and they're all I've got left to look after. | Then open it. Feed them. |

### Capital bosses

Large ships with shield nodes, then a reactor, plus deck guns, missile volleys and a main beam that warns before it fires.

- **Enemy mothership** (wedge-shaped): The Wall at Jupiter, Homecoming at Earth, Blockade at Mars (stronger, its shield comes back once).
- **Leviathan** (flying fortress): Jupiter, rises through the storm.
- **Jailer** (flying fortress): Earth, parked over the coastal city. The shield comes back once.
- **Tyrant** (flying fortress): Marshal Dray's flagship and the final boss. At half health the shield comes back and only Miller can end it.

## 5. The story as it plays today

### Characters

| Name | Who they are | What we know |
|---|---|---|
| The pilot | You, Scarlett Two | No name, voice, face or gender. Everyone says "Two" until Miller dies. Then Vale says "Lead". |
| Major Reyes | Scarlett One, squadron leader | Keeps old machines alive. Teaches you on the patrol, takes a hit meant for you over Earth, and dies drawing the beam away from a ship of cadets. |
| Sergeant Miller | Scarlett Three, your wingman | Flies beside you all campaign. Keeps saying you drift left. Flies into the hole in Tyrant to end the fight. |
| Commander Vale | Commands the *Vanguard* | Dry, tired, decent. Hides grief behind orders. No first name; gender never stated. |
| Bridge | Voice of the carrier | One unnamed officer. Reports, worries, jokes a little. |
| Captain Oduya | Captain of the frigate *Halberd* | Rams Tyrant so the fleet can escape. The hole that leaves is what lets Miller finish it. |
| Marshal Dray | Leader of the enemy | A former quartermaster who counted three thousand dead in a fourteen month embargo. Commands *Tyrant*. |
| Resolute | Sister carrier | Lost over Earth with eleven hundred people. |
| Frigate Sabre | A surviving warship | Thought lost, found alive at Uranus. |
| Transport Lark | Unarmed transport | Carries rescued people out in the escort missions. |
| Earth Control | A voice from the ground | Calls for help in the opening, answers again when Earth is free. |
| Eighteen aces | Enemy boss pilots | One line in, one line out. See section 4. |

### Opening

**Scene: day forty over Neptune, before anything has happened**

- **Bridge:** Day forty. Still Neptune. Nothing on the outer band, nothing on the inner band.
- **Sergeant Miller:** Who keeps taking the salt out of the galley?
- **Major Reyes:** There was salt yesterday.
- **Sergeant Miller:** Yeah. That was mine, sir. It had my name on it.
- **Major Reyes:** I thought Miller was the brand.
- *The camera cuts to the horizon.*
- **Commander Vale:** Major Reyes, your patrol was due off my deck four minutes ago.
- **Major Reyes:** Strapping in now, Commander. Two was looking out the window.
- **Commander Vale:** The window will be there when you get back. Go and check the buoys.

**Chapter 1: Morning patrol (Neptune)** (played)

An ordinary shift, and the tutorial. Every lesson waits until the player has done it.

*Fly beside Reyes, boost to a silent buoy, brake next to it.*


*Reyes fires harmless practice rounds. Roll away from two, then flip to face him.*

- **Sergeant Miller:** Ten credits on the paint.

*Target drones for the cannon and the missiles, then the heavy cannon on a drifting wreck.*


*Something blinks past the rocks and nobody can explain it. Fly home and land.*


**Scene: landed, and the call from Earth**

- **Major Reyes:** Somebody tell the deck crew I want that right thruster out tonight. It's making the noise again.
- **Sergeant Miller:** They had it out Tuesday, sir. They couldn't hear a noise.
- **Major Reyes:** Then they can have it out again and listen harder.
- *The camera cuts to the antenna.*
- **Bridge:** Sorry, can everybody just... hold on. I'm getting something on the civilian bands. It's all of them. It's every channel.
- **Earth Control:** Any ship, any ship on this band. This is Earth Control. The orbital grid is gone. It's Mars, there was no warning, they just
- *1.6 seconds of silence*
- **Bridge:** That was the coastal relay. It's not... there's nothing there now.
- **Commander Vale:** How fast can we be home?
- **Bridge:** Nine hours. Or if we run the core past the line, four minutes. We'd only get to do that once.
- **Commander Vale:** Do it. Major?
- **Major Reyes:** We're going. Miller, leave the tray.

**Chapter 2: Homebound (Earth orbit)** (played)

Two groups of fighters over a dark Earth. Then the squadron turns for the ground.


**Chapter 3: Skyfall (the coast)** (played)

The long battle over the city, in five parts with a checkpoint at each.

*Clear the fighters over the port.*


*Protect three evacuation ships as they climb away one at a time.*


*A mothership comes through the clouds and cuts the city. Two aces get behind you.*

- **Major Reyes:** Where?
- **Sergeant Miller:** Out of the smoke! Right on you!
- **Major Reyes:** Two, turn! Turn now!

*Cutscene. The aces have you. Reyes comes in between, takes the hits meant for you and loses his right engine. He smokes for the rest of the battle.*

- **Major Reyes:** Hold still.

*The fleet arrives. Hold the sky.*

- **Sergeant Miller:** One way.
- **Resolute:** Kestrel Bay, get your people off-

*The retreat is ordered, but one lifter of cadets is still on the pad. Reyes stays for it.*

- **Commander Vale:** Major.

*Cutscene. The mothership aims at the lifter. Reyes flies straight at the gun on one engine so that it fires at him. The music stops. The beam hits. Silence, then Miller on the radio. The player climbs out.*


**Scene: the empty spot on the deck**

- **Bridge:** Recovery's complete. Two aircraft. We can close the deck when you're ready, Commander.
- **Sergeant Miller:** Three. There's three of us.
- *1.6 seconds of silence*
- **Bridge:** Sergeant, I've got two.
- **Sergeant Miller:** His crew chief's still out there on spot one. He's got the ladder up. Can somebody go and get him, please?
- *The camera cuts to the wide.*
- **Commander Vale:** I'll send someone. Park, who else made orbit?
- **Bridge:** Resolute. Halberd and three more frigates. I'm still calling the others. I'll keep calling.
- *Red alarm light. Enemy fighters cross over the deck.*
- **Bridge:** Contacts! Coming up out of the atmosphere, they're following us up!
- **Commander Vale:** Sergeant, how many can you put out there?
- **Sergeant Miller:** Me and Two.
- **Commander Vale:** Go.

**Chapter 4: Exodus (leaving Earth)** (played)

Hold on while the jump drives cool.

*The Resolute is destroyed.*

- **Sergeant Miller:** I see it, I see it!
- **Commander Vale:** All ships, hard over!

*Marshal Dray arrives in his flagship.*


*Cutscene. The Halberd turns out of the line and rams Tyrant through the bow. The hole it leaves matters again in the last fight.*

- **Commander Vale:** Oduya.

*Land on the carrier. The fleet jumps.*

- **Bridge:** Fire on nine, fire on eleven-

**Scene: hiding in the Kuiper Belt**

- **Bridge:** We're clear. Nobody came after us past the rock line. Fuel's at six percent.
- **Commander Vale:** Who's here?
- **Bridge:** Us. Three frigates. Scarlett Two and Three.
- **Commander Vale:** And the others.
- **Bridge:** Resolute, eleven hundred and four. Halberd, sixty-one. Kestrel Bay, I don't have a number for Kestrel Bay. And Major Reyes.
- *1.4 seconds of silence*
- **Sergeant Miller:** Did that lifter get down?
- **Bridge:** The last one? Yeah. It's at the northern shelters. Four hundred and six, all cadets.
- **Sergeant Miller:** Okay. Good.
- *1 seconds of silence*
- **Commander Vale:** Mars will have us counted with the dead. I'd like to keep it that way for as long as we can. Get some sleep, all of you.
- **Sergeant Miller:** Is anybody actually going to sleep?
- **Commander Vale:** No. Go and lie down anyway.

**Scene: why Pluto**

- **Bridge:** So, the numbers. Six percent is one short jump, or nine days of heating. It isn't both.
- **Sergeant Miller:** Nine days and then what?
- **Bridge:** I stopped the sheet at nine days.
- *The camera cuts to the horizon.*
- **Commander Vale:** What's in range?
- **Bridge:** Pluto. There's a Martian fuel depot on it. Forty people, two old radars. It isn't on anybody's list.
- **Commander Vale:** It's on Dray's. He'll look at it on the first of the month.
- **Sergeant Miller:** You know him?
- **Commander Vale:** We worked together.
- *1 seconds of silence*
- **Sergeant Miller:** So we're robbing a petrol station.
- **Commander Vale:** Yes, Sergeant. We are.

*The star map opens on the first Pluto mission.*

### The campaign

After this the player is free on the star map. A short scene plays in orbit of every freed world, before the jump home. They are listed in campaign order.

**Pluto freed**

- **Bridge:** It's ours. The tanks are three-quarters full. I checked twice, I thought the gauge was broken.
- **Sergeant Miller:** They had a kitchen. A real one. There's hot food on C deck, and I'd go now, before the frigates dock.
- **Sergeant Miller:** I did a plate for... there's a spare plate. If anyone wants it.
- *1.2 seconds of silence*
- **Commander Vale:** That's fuel for three frigates and us. It's a start. Triton next, there's a listening post there and I'd like it to stop. Eat first.

**Triton freed**

- **Bridge:** The array's dark. That was the last thing out here that could hear us.
- **Sergeant Miller:** You're doing it again, Two. The drift. I was behind you the whole way down.
- *1 seconds of silence*
- **Sergeant Miller:** He used to do that bit. I don't know. Somebody should.
- **Commander Vale:** Neptune, before they send a repair crew.

**Neptune freed**

- **Bridge:** That's all of Neptune. And, um, I found our buoys. Both of them are still up.
- **Sergeant Miller:** Even the dead one?
- **Bridge:** Its light's on.
- *1.8 seconds of silence*
- **Commander Vale:** Miranda. Go over your plates before you launch. That canyon is narrow.

**Miranda freed**

- **Bridge:** Gravewing went into the canyon wall. We've got pictures, if anybody needs them.
- **Commander Vale:** He had his kills painted down the side. Nine of them were ours.
- **Sergeant Miller:** I went through them. The Major's not on there.
- **Commander Vale:** The Major wasn't shot down, Sergeant.
- **Sergeant Miller:** No, I know. I just looked.

**Uranus freed**

- **Frigate Sabre:** Vanguard, this is the frigate Sabre. If that's really you, say something only you would say.
- **Commander Vale:** You owe me a fuel report from last spring, Captain.
- **Frigate Sabre:** Oh, thank God.
- **Bridge:** They've been locked in that yard since Earth, both crews. They thought we burned.
- **Frigate Sabre:** Half our guns work. We'll have to find out which half. Where do you want us?
- **Commander Vale:** On our left. Stay close.
- **Bridge:** That's five frigates, Commander. I had to add a column.
- **Commander Vale:** And pilots without aircraft, and aircraft without pilots. Split them into two squadrons. Amber and Cobalt.
- **Sergeant Miller:** Who gets Amber?
- **Commander Vale:** Captain Sato. They've been in a cell for four months asking the guards for flight reports.

**Enceladus freed**

- **Bridge:** I got the freight records out of their system. I've been through them three times now.
- **Sergeant Miller:** Ammunition?
- **Bridge:** One page of ammunition. Nineteen pages of grain. Flour, seed stock, water filters. It's all going to Mars.
- **Sergeant Miller:** So they're hoarding it.
- **Bridge:** I thought that. But the dates start a year before the war.
- *1 seconds of silence*
- **Commander Vale:** Send me the file, Lieutenant. And keep it off the deck.
- **Sergeant Miller:** Why?
- **Commander Vale:** Because I asked you to.

**Titan freed**

- **Bridge:** The tankers have stopped. Amber got the north depot and Cobalt got the south one, so Saturn's got whatever is in its tanks, and that's it.
- **Sergeant Miller:** I'm going to sleep for a week.
- **Commander Vale:** You have six hours.
- **Sergeant Miller:** I'm going to sleep for six hours.

*Then an alarm: the carrier is attacked at its dock, and the player defends it.*

- **Bridge:** Does anybody know a five-letter word for frozen? I found a Martian puzzle book at the depot. Second letter's an O.
- **Sergeant Miller:** Polar.
- **Bridge:** Oh, that's... yes. Thank you.
- *1.2 seconds of silence*
- *Red alarm light. Enemy fighters cross over the deck.*
- **Bridge:** Contacts! They're right on top of us, they're inside the rocks! How did they get inside the rocks?
- **Commander Vale:** Launch everyone. Two, Sergeant, now!

**Saturn freed**

- **Bridge:** Commander, there's a hail. It's on an open channel, there's no code on it. It's for you. By name.
- **Marshal Dray (enemy):** Marta. Four months. I'd started to think you had frozen out there.
- **Commander Vale:** Marshal.
- **Marshal Dray (enemy):** Is it Marshal now? We shared an office for six years.
- **Marshal Dray (enemy):** You've been reading my manifests, so you know what's in them. Thirty-one hundred people on Tharsis, that first winter. The domes went one at a time, from the outside in. The list came to my desk.
- **Marshal Dray (enemy):** I wrote to Earth eleven times. I wrote to you.
- *1.4 seconds of silence*
- **Sergeant Miller:** What does he mean? Commander?
- **Commander Vale:** Cut the feed, Park.
- *1.2 seconds of silence*
- **Sergeant Miller:** Three thousand people. Is that true?
- **Commander Vale:** Yes.

**Io freed**

- **Bridge:** Sato's in the sickbay. They won't lie down. Six went out and five came back.
- **Commander Vale:** Who was it?
- **Bridge:** Amber Two. Dov. He was the one who fixed the coffee machine.
- *1.4 seconds of silence*
- **Commander Vale:** Put him on the list with the others.
- *1 seconds of silence*
- **Bridge:** The alloy's coming aboard. Nine hundred tonnes. The deck chief says that's two hulls, if somebody finds him reactors to put in them. It smells of eggs, though.
- **Sergeant Miller:** You should try my cockpit.
- *0.8 seconds of silence*
- **Sergeant Miller:** Commander, what he said at Saturn. About writing to you.
- **Commander Vale:** Europa has our reactor cores, Sergeant. Get that ship washed down.
- **Sergeant Miller:** Right.

**Europa freed**

- **Bridge:** These are ours. They've still got the numbers on, they're out of the Earth grid. Six of them.
- **Sergeant Miller:** What were they running off them?
- **Bridge:** Heating. Four housing domes.
- *1.2 seconds of silence*
- **Bridge:** They've got a backup. I looked. It's not a very good one.
- **Commander Vale:** How many do we need?
- **Bridge:** Six would be three new ships. With the hulls from Io.
- **Commander Vale:** Take five. Leave them one.
- **Bridge:** That's a ship and a half we don't build.
- **Commander Vale:** I can count, Lieutenant.

**Jupiter freed**

- **Bridge:** It's coming apart. It's going down into the storm in about four pieces.
- **Commander Vale:** That's the one that was over the harbour. It had a patch on its port side. I looked at that patch for an hour.
- **Sergeant Miller:** That one's for him, then.
- *1.6 seconds of silence*
- **Sergeant Miller:** I thought I'd feel better than this.
- **Commander Vale:** We can't get at Mars from this side. We'll go round behind the sun and come up through home.

**Mercury freed**

- **Bridge:** The yard's ours. It never actually stopped. There's a hull on the slip and the machines are just carrying on with it.
- **Commander Vale:** Let them finish. Change the paint.
- **Bridge:** With Io's alloy it can turn out a frigate every nine days. I ran it twice. We could actually have a fleet.
- **Sergeant Miller:** Who's going to fly them?
- **Commander Vale:** Everyone we've picked up since Uranus. They keep asking me for something to do.
- **Bridge:** And the big one? What name do I put on it?
- *1.4 seconds of silence*
- **Commander Vale:** Resolute.
- **Bridge:** Yes, Commander.

**Venus freed**

- **Sergeant Miller:** I counted us from the canopy on the way in. I ran out of fingers.
- *0.8 seconds of silence*
- **Bridge:** I can see Earth. I mean really see it, on the scope. There are lights on.
- **Sergeant Miller:** Where?
- **Bridge:** Along the coast. It's not many. They're in a straight line.
- **Commander Vale:** Those are landing lights.
- **Sergeant Miller:** Who's landing?
- **Bridge:** Nobody. There's nobody up there.
- *1.4 seconds of silence*
- **Commander Vale:** Luna first. Then we'll go and ask them.

*Then an alarm: the carrier is attacked at its dock, and the player defends it.*

- **Commander Vale:** You should be asleep, Lieutenant.
- **Bridge:** So should you, Commander.
- *1.6 seconds of silence*
- *Red alarm light. Enemy fighters cross over the deck.*
- **Bridge:** It's the same as last time! Same angle, same everything, they knew where we'd be before we stopped moving!
- **Commander Vale:** Then we'll find out how. After. Get them off my ship!

**Luna freed**

- **Bridge:** The guns are off. There's nothing aimed at the city any more.
- **Sergeant Miller:** You can see the harbour from here. If you follow the seawall round to the left, that's... it's about there.
- *1.8 seconds of silence*
- **Sergeant Miller:** He never did pay me back for that salt.
- **Commander Vale:** Take a minute, Sergeant.
- **Sergeant Miller:** No, it's fine. Let's go.

**Earth freed**

- **Earth Control:** Unknown ships, this is Earth Control, you're coming up as... that can't be right. You're coming up as Vanguard.
- **Commander Vale:** This is Vanguard.
- *1.6 seconds of silence*
- **Earth Control:** Sorry. I'm the only one on tonight, I don't really know what I'm meant to... Hello.
- **Commander Vale:** You left the landing lights on.
- **Earth Control:** People kept telling me to switch them off. It's a lot of power. I said somebody might want them.
- **Earth Control:** There's a cadet here, off the last lifter. She comes in most nights. She'd like to know which of you was flying the red one.
- *1.6 seconds of silence*
- **Sergeant Miller:** Tell her neither of us. Tell her... no. I'll come down and tell her.

**Phobos freed**

- **Bridge:** It's gone. The whole moon. There's just a sort of cloud.
- **Sergeant Miller:** How many people were on it?
- **Bridge:** They got two transports off. I don't know how many were left.
- **Commander Vale:** He'll know. He'll have the list.
- *1.6 seconds of silence*
- **Commander Vale:** He did write to me. I ran the grain line that year. I was the person you'd write to.
- **Sergeant Miller:** What did you do?
- **Commander Vale:** I sent it up. They gave me a reference number, so I sent it up again.
- *1.2 seconds of silence*
- **Commander Vale:** I've still got the number.

**Deimos freed**

- **Bridge:** So this is how they kept finding us. Our drive makes a sort of knock when it starts, and this rock's been sitting here listening for it.
- **Commander Vale:** Shut it down. What else have they got in there?
- **Bridge:** Repair requests for Tyrant. Forty of them. Halberd went in through the shield manifold and they never got the parts, so they just welded plate around the hole.
- **Sergeant Miller:** So shoot it in the hole.
- **Bridge:** It's too deep. There's a backup core, but it's round a bend, and a missile won't make the turn.
- **Sergeant Miller:** How wide is it?
- **Bridge:** Twelve metres, about. Why?
- *1.2 seconds of silence*
- **Sergeant Miller:** I'm eight. Wingtip to wingtip.
- **Commander Vale:** No.
- **Sergeant Miller:** I'm only saying what it is.
- **Commander Vale:** And I'm saying no. We'll find something else.
- *2.2 seconds of silence*
- **Sergeant Miller:** Sure.

**Mars freed**

- **Bridge:** Tyrant's down. It's all over the plain. Nobody's shooting any more. Nobody's saying anything.
- **Bridge:** There is one person. He's a clerk. He says he's the most senior officer he can find, and who does he surrender to?
- *1.6 seconds of silence*
- **Commander Vale:** Ask him how much food they have. In days.
- **Bridge:** Commander?
- **Commander Vale:** Ask him.
- *1.8 seconds of silence*
- **Bridge:** He says eleven.
- **Commander Vale:** Tell him the first ship will be there in nine.

**The end of the Tyrant fight**

At half health Tyrant's shield comes back through the hole in its bow. For about thirteen seconds nothing you fire works.

- **Bridge:** That's all the nodes! It's... no. No, the shield's coming back. It's feeding from somewhere in the bow!
- **Commander Vale:** The hole. Put everything you've got into that hole!
- **Bridge:** It's just hitting the edges! Nothing's getting in!

Then the camera leaves you and finds Miller. The music stops on "Oduya spent a whole ship", the sound goes dull just before impact, and Tyrant's shield dies for good. On a retry this scene is shorter.

- **Sergeant Miller:** Two. Hey.
- **Commander Vale:** Scarlett Three, get back in formation.
- **Sergeant Miller:** You stopped drifting, you know. Somewhere around Saturn. I kept saying it because he used to.
- **Commander Vale:** Miller. I said no.
- **Sergeant Miller:** I heard you, Commander.
- **Sergeant Miller:** I never went down to see that cadet. Go for me, would you?
- *3.2 seconds of silence*
- **Marshal Dray (enemy):** What was that? What did you just do?
- **Bridge:** The backup core's out. The shield isn't... it's not coming back.
- *1.6 seconds of silence*
- **Commander Vale:** The reactor's open, Lead.

Then you destroy the reactor yourself.

**Home**

After the Mars scene the fleet jumps to Earth and lands.

- **Earth Control:** Vanguard flight, we have you. You're a little bit left of the lights.
- *1.8 seconds of silence*
- **Bridge:** Lead, there was a tin in Miller's locker with your name on it. I haven't opened it. It sounds like salt.
- *1.4 seconds of silence*
- **Bridge:** Everyone's on the channel, Commander. The whole coast. What do you want to say to them?
- **Commander Vale:** Nothing. Read them the names. Start with Halberd.
- *2.2 seconds of silence*
- **Earth Control:** And that cadet's here again. I told her you'd come and talk to her.
- *1.2 seconds of silence*
- **Commander Vale:** Go on, Lead. Bring it in.

Black screen. One at a time: Captain Oduya and the sixty aboard Halberd; The eleven hundred and four aboard Resolute; The crew of Kestrel Bay; Major Reyes; Sergeant Miller. Then the title.

This is the ending. The game stays open afterwards for replays and optional missions.

Once Earth is free, the home base moves from the belt to **Bastion Station** in Earth orbit.

## 6. Campaign map

Worlds in one step can be done in any order.

| Step | Worlds | Missions | Difficulty level |
|---|---|---|---|
| 1 | Pluto | 3 | 0 |
| 2 | Triton | 3 | 0.4 |
| 3 | Neptune | 3 | 0.8 |
| 4 | Miranda | 3 | 1.1 |
| 5 | Uranus | 2 | 1.4 |
| 6 | Enceladus and Titan | 3 + 3 | 1.7 / 1.9 |
| 7 | Saturn | 2 | 2.2 |
| 8 | Io and Europa | 4 + 3 | 2.5 / 2.7 |
| 9 | Jupiter | 3 | 3.1 |
| 10 | Mercury | 3 | 3.4 |
| 11 | Venus | 4 | 3.7 |
| 12 | Luna | 3 | 4.1 |
| 13 | Earth | 3 | 4.6 |
| 14 | Phobos and Deimos | 3 + 2 | 5 / 5 |
| 15 | Mars | 4 | 5.6 |

18 worlds and 57 missions, three of them optional, plus the four opening chapters and the carrier defence.

### Mission stages

A mission is a chain of stages from this list:

- **Defend the frigate:** Keep Frigate Kite alive until she can jump.
- **Search:** Find the missing squadron.
- **Rescue:** Cover the transport while it picks up survivors.
- **Port guns:** Destroy the guns around the harbour.
- **Fighter waves:** Shoot down waves of fighters.
- **Ambush:** Enemies appear from every side.
- **Generators:** Find and destroy shield generators in the base.
- **Core:** Destroy the exposed base core.
- **Silos:** Destroy missile silos before they launch.
- **Convoy:** Seven trucks, gun trucks front and back, drive through the city and out along a lit road. Stop them before the tunnel.
- **Uplink:** Stay near a dropped uplink while it hacks the base.
- **Escort:** Protect Transport Lark as it climbs away.
- **Freighters:** Destroy freighters before they jump.
- **Platforms:** Destroy armoured gun platforms.
- **Capital ship:** Nodes, then reactor.
- **Boss aircraft:** Duel with the ace of that world.

## 7. Every world and mission

"Rating" is the ship power the game recommends. A new Kestrel is 100. "Pay" is the C-grade amount.

### Pluto

*Edge of the system. Dim sun, thin ice. Barely watched.*

- **Land:** broken ice plates. Skyline: giant ice shards and drill towers.
- **Air:** drifting ice glints.
- **Base style:** domes, round tanks.
- **Boss:** Hollow.

| Mission | Type | Stages | Briefing shown to the player | Rating | Target time | Pay |
|---|---|---|---|---|---|---|
| **Belt Runners** | Space battle | Fighter waves → Freighters; minefield | Smugglers feed Pluto through the rocks. Cut them off. | 100 | 2:30 | 840 |
| **White Vault** | Base strike | Generators → Core | A fuel depot under the ice. Forty people and two old radars. | 100 | 3:30 | 670 |
| **Long Dark** | Full raid | Fighter waves → Convoy → Boss aircraft | The airstrip their patrols fly from. Without it, nobody out here can report us. | 100 | 5:30 | 940 |

**Belt Runners, step by step**

1. **"Shoot down fighters: N left"**: 2 waves: 2 scouts / 1 scout, 3 drones.
2. **"Destroy the freighters: 0/3"**: countdown 2:00; lost if more than half escape.

Bonus goals: Finish in 2:30; End with half your hull; Never crash; Destroy 4 targets yourself.

**White Vault, step by step**

1. **"Destroy shield generators: 0/2"**: they stand in open squares between the buildings.
2. **"Destroy the core"**: the dome drops and a large group of reinforcements arrives five seconds later.

Bonus goals: Finish in 3:30; End with half your hull; Never crash; Destroy all 4 depots.

**Long Dark, step by step**

1. **"Shoot down fighters: N left"**: 2 waves: 2 scouts / 1 scout, 1 fighter.
2. **"Stop the convoy: 0/7"**: the clock shows how long until the trucks reach the tunnel; if more than two escape, extra fighters come.
3. **"Unknown contact", then "Shoot down Hollow"**: arrives saying "You're a long way off the shipping lane. Turn round while I'm being polite." and dies saying "Cold out here".

Bonus goals: Finish in 5:30; End with half your hull; Never crash; Destroy all 5 depots.

### Triton

*Moon of Neptune. Geysers throw ice kilometres high.*

- **Land:** cracked ice plains. Skyline: giant ice shards and domes.
- **Air:** geysers, aurora, snow.
- **Base style:** open steel frames, domes.
- **Boss:** Rime.

| Mission | Type | Stages | Briefing shown to the player | Rating | Target time | Pay |
|---|---|---|---|---|---|---|
| **Kite** | Space battle | Fighter waves → Defend the frigate | One of our frigates has lost its engines, right under Triton's guns. | 111 | 2:40 | 1,030 |
| **Blue Watch** | Dogfight | Fighter waves → Ambush | Scouts are sweeping the belt for us. Hit them first. | 111 | 2:50 | 700 |
| **Ice Shelf** | Full raid | Uplink → Core → Boss aircraft | The antenna field that listens to the outer system. | 111 | 5:00 | 1,160 |

**Kite, step by step**

1. **"Shoot down fighters: N left"**: 2 waves: 1 scout, 1 fighter / 2 fighters, 2 drones.
2. **"Defend Frigate Kite: 1:20"**: fighters come in waves at her engines.

Bonus goals: Finish in 2:40; End with half your hull; Never crash; Destroy 4 targets yourself.

**Blue Watch, step by step**

1. **"Shoot down fighters: N left"**: 3 waves: 2 scouts, 1 fighter / 1 scout, 2 fighters / 2 fighters, 2 drones.
2. **"Break the ambush: N left"**: enemies from every side: a scout and a fighter, then 3 drones.

Bonus goals: Finish in 2:50; End with half your hull; Never crash; Destroy 6 targets yourself.

**Ice Shelf, step by step**

1. **"Hold near the uplink: 0%"**: about 34 seconds inside the ring; progress drops if you leave.
2. **"Destroy the core"**: the dome drops and a large group of reinforcements arrives five seconds later.
3. **"Unknown contact", then "Shoot down Rime"**: arrives saying "I had your heat before you cleared the clouds." and dies saying "I led you too far..".

Bonus goals: Finish in 5:00; End with half your hull; Never crash; Destroy all 5 depots.

### Neptune

*Ice giant. Supersonic wind and no ground. Stay above the clouds.*

- **Land:** no ground, only a sea of cloud with a floating city. Skyline: domes and refineries.
- **Air:** aurora, lightning, racing wind streaks.
- **Base style:** round tanks, spires.
- **Boss:** Undertow.

| Mission | Type | Stages | Briefing shown to the player | Rating | Target time | Pay |
|---|---|---|---|---|---|---|
| **Picket Line** | Space battle | Platforms → Fighter waves; 1 jammer | Gun platforms stand between Triton and Neptune. | 122 | 3:10 | 1,330 |
| **Dark Spot** | Dogfight | Fighter waves → Ambush | Their patrols have pulled back into the storm. We're going in after them. | 122 | 3:00 | 900 |
| **Storm Anchor** | Full raid | Generators → Core → Boss aircraft; 1 jammer | A fuel city hanging over the storm. Take it and Neptune is ours. | 122 | 5:20 | 1,490 |

**Picket Line, step by step**

1. **"Destroy the platforms: 0/3"**: each carries three guns.
2. **"Shoot down fighters: N left"**: 3 waves: 2 fighters / 4 drones, 1 fighter / 2 fighters, 2 drones.

Side objective: "Find the jammer". Bonus goals: Finish in 3:10; End with half your hull; Never crash; Destroy 7 targets yourself.

**Dark Spot, step by step**

1. **"Shoot down fighters: N left"**: 3 waves: 1 scout, 2 fighters / 3 fighters / 2 fighters, 2 drones.
2. **"Break the ambush: N left"**: enemies from every side: a scout and a fighter, then 3 drones.

Bonus goals: Finish in 3:00; End with half your hull; Never crash; Destroy 6 targets yourself.

**Storm Anchor, step by step**

1. **"Destroy shield generators: 0/3"**: they stand in open squares between the buildings.
2. **"Destroy the core"**: the dome drops and a large group of reinforcements arrives five seconds later.
3. **"Unknown contact", then "Shoot down Undertow"**: arrives saying "I've flown this wind for ten years. You've had, what, a minute?" and dies saying "Losing lift".

Side objective: "Find the jammer". Bonus goals: Finish in 5:20; End with half your hull; Never crash; Destroy all 6 depots.

### Miranda

*Moon of Uranus. The tallest cliffs anywhere. Fly between them.*

- **Land:** enormous cliffs and canyons. Skyline: a rail launcher and giant ice shards.
- **Air:** airless and still.
- **Base style:** slab blocks, open steel frames.
- **Boss:** Gravewing.

| Mission | Type | Stages | Briefing shown to the player | Rating | Target time | Pay |
|---|---|---|---|---|---|---|
| **Shepherds** | Space battle | Fighter waves → Platforms; minefield | They herd rocks into our path. Some of the rocks shoot. | 130 | 3:20 | 1,590 |
| **Broken Cliffs** | Base strike | Silos → Core | Guns dug into the canyon walls, covering each other. | 130 | 4:00 | 1,270 |
| **Gravewing** | Boss | Fighter waves → Boss aircraft | The ace who hunted our pilots over Earth. He nests here. | 146 | 4:00 | 2,550 |

**Shepherds, step by step**

1. **"Shoot down fighters: N left"**: 3 waves: 1 scout, 2 fighters / 1 lancer, 1 fighter / 2 fighters, 2 drones.
2. **"Destroy the platforms: 0/3"**: each carries three guns.

Bonus goals: Finish in 3:20; End with half your hull; Never crash; Destroy 6 targets yourself.

**Broken Cliffs, step by step**

1. **"Destroy the silos: 0/3"**: countdown 4:45; if it runs out the mission is lost.
2. **"Destroy the core"**: the dome drops and a large group of reinforcements arrives five seconds later.

Bonus goals: Finish in 4:00; End with half your hull; Never crash; Destroy all 5 depots.

**Gravewing, step by step**

1. **"Shoot down fighters: N left"**: 2 waves: 1 scout, 1 fighter / 2 fighters.
2. **"Unknown contact", then "Shoot down Gravewing"**: arrives saying "I saw your carrier over Earth. I thought it burned." and dies saying "Fair enough".

Bonus goals: Finish in 4:00; End with half your hull; Never crash; Destroy 3 targets yourself.

### Uranus

*Ice giant. Pale, silent and very cold.*

- **Land:** no ground, only a sea of cloud with a floating city. Skyline: domes.
- **Air:** rings across the sky, snow.
- **Base style:** domes, spires.
- **Boss:** Pale Halo.

| Mission | Type | Stages | Briefing shown to the player | Rating | Target time | Pay |
|---|---|---|---|---|---|---|
| **Halo** | Space battle | Fighter waves → Platforms | Clear the rings so the carrier can come in close. | 138 | 3:20 | 1,880 |
| **Glass Harbour** | Full raid | Generators → Escort → Boss aircraft | A shipyard floating in the haze. Two of our own frigates are locked up inside. | 138 | 5:30 | 2,110 |

**Halo, step by step**

1. **"Shoot down fighters: N left"**: 3 waves: 3 fighters / 1 ace, 1 fighter / 2 fighters, 2 drones.
2. **"Destroy the platforms: 0/3"**: each carries three guns.

Bonus goals: Finish in 3:20; End with half your hull; Never crash; Destroy 6 targets yourself.

**Glass Harbour, step by step**

1. **"Destroy shield generators: 0/3"**: they stand in open squares between the buildings.
2. **"Protect the transport"**: countdown 1:12; the mission is lost if it is destroyed.
3. **"Unknown contact", then "Shoot down Pale Halo"**: arrives saying "This yard is closed. You're not on the list." and dies saying "I have no control. I have no".

Bonus goals: Finish in 5:30; End with half your hull; Never crash; Destroy all 6 depots.

### Enceladus

*Moon of Saturn. Low gravity over bright ice. You drift further in turns.*

- **Land:** cracked ice plains. Skyline: giant ice shards and drill towers.
- **Air:** geysers, snow.
- **Base style:** domes, open steel frames.
- **Boss:** Splinter.

| Mission | Type | Stages | Briefing shown to the player | Rating | Target time | Pay |
|---|---|---|---|---|---|---|
| **Plume Run** | Space battle | Ambush → Defend the frigate | Sabre's sister ship is stuck in the plumes with dead engines. They know it, too. | 146 | 2:50 | 2,190 |
| **Under Ice** | Base strike | Convoy → Generators → Core | A depot under the ice shelf. It keeps Saturn supplied. | 146 | 4:40 | 1,750 |
| **South Pole** | Full raid | Fighter waves → Core → Boss aircraft; 1 jammer | Their only fighter strip on Enceladus. Take it and Saturn stops hearing us. | 146 | 5:50 | 2,450 |

**Plume Run, step by step**

1. **"Break the ambush: N left"**: enemies from every side: 2 fighters, then a lancer and 2 drones.
2. **"Defend Frigate Kite: 1:20"**: fighters come in waves at her engines.

Bonus goals: Finish in 2:50; End with half your hull; Never crash; Destroy 3 targets yourself.

**Under Ice, step by step**

1. **"Stop the convoy: 0/7"**: the clock shows how long until the trucks reach the tunnel; if more than two escape, extra fighters come.
2. **"Destroy shield generators: 0/3"**: they stand in open squares between the buildings.
3. **"Destroy the core"**: the dome drops and a large group of reinforcements arrives five seconds later.

Bonus goals: Finish in 4:40; End with half your hull; Never crash; Destroy all 5 depots.

**South Pole, step by step**

1. **"Shoot down fighters: N left"**: 2 waves: 1 scout, 2 fighters / 2 fighters.
2. **"Destroy the core"**: the dome drops and a large group of reinforcements arrives five seconds later.
3. **"Unknown contact", then "Shoot down Splinter"**: arrives saying "Low gravity makes people sloppy. Watch your drift." and dies saying "Too fast. My mistake".

Side objective: "Find the jammer". Bonus goals: Finish in 5:50; End with half your hull; Never crash; Destroy all 5 depots.

### Titan

*Moon of Saturn. Heavy haze. Trust your radar.*

- **Land:** dunes. Skyline: refineries.
- **Air:** methane pools, methane rain.
- **Base style:** round tanks, open steel frames.
- **Boss:** Smog.

| Mission | Type | Stages | Briefing shown to the player | Rating | Target time | Pay |
|---|---|---|---|---|---|---|
| **Tanker Lane** | Space battle | Freighters → Fighter waves | Every one of those tankers is a week of war. | 151 | 3:20 | 2,410 |
| **Into the Haze** | Dogfight | Fighter waves → Ambush | Patrols own the upper haze. Take it from them. | 151 | 3:10 | 1,640 |
| **Methane Works** | Full raid | Generators → Silos → Boss aircraft; 1 jammer | Every enemy tanker past Jupiter fuels here. | 151 | 6:00 | 2,700 |
| **Four Aces** (optional) | Dogfight | Fighter waves | Four of their best pilots are training over the dunes. You don't have to do this one. | 221 | 2:00 | 4,260 |

**Tanker Lane, step by step**

1. **"Destroy the freighters: 0/4"**: countdown 2:00; lost if more than half escape.
2. **"Shoot down fighters: N left"**: 3 waves: 2 fighters, 1 lancer / 1 gunship, 1 fighter / 1 ace, 1 fighter, 1 lancer.

Bonus goals: Finish in 3:20; End with half your hull; Never crash; Destroy 5 targets yourself.

**Into the Haze, step by step**

1. **"Shoot down fighters: N left"**: 3 waves: 1 scout, 2 fighters / 3 fighters / 1 ace, 1 fighter, 1 lancer.
2. **"Break the ambush: N left"**: enemies from every side: 2 fighters, then a lancer and 2 drones.

Bonus goals: Finish in 3:10; End with half your hull; Never crash; Destroy 6 targets yourself.

**Methane Works, step by step**

1. **"Destroy shield generators: 0/3"**: they stand in open squares between the buildings.
2. **"Destroy the silos: 0/3"**: countdown 4:45; if it runs out the mission is lost.
3. **"Unknown contact", then "Shoot down Smog"**: arrives saying "You can't see me, can you? I can see you fine." and dies saying "I can't see the deck. I can't see the..".

Side objective: "Find the jammer". Bonus goals: Finish in 6:00; End with half your hull; Never crash; Destroy all 6 depots.

**Four Aces, step by step**

1. **"Shoot down fighters: N left"**: 2 waves: 2 aces / 2 aces.

Bonus goals: Finish in 2:00; End with half your hull; Never crash; Destroy 3 targets yourself.

### Saturn

*Gas giant. The rings fill half the sky.*

- **Land:** no ground, only a sea of cloud with a floating city. Skyline: refineries and ziggurats.
- **Air:** rings across the sky, blowing dust.
- **Base style:** spires, stepped blocks.
- **Boss:** Regent.

| Mission | Type | Stages | Briefing shown to the player | Rating | Target time | Pay |
|---|---|---|---|---|---|---|
| **Ring Fire** | Space battle | Fighter waves → Capital ship | A mothership is hiding in the rings. Take it apart before we drop. | 159 | 5:00 | 4,410 |
| **The Crown** | Full raid | Uplink → Generators → Core → Boss aircraft; 2 jammers | The largest cloud city they have. It feeds three fleets. | 159 | 6:50 | 3,080 |

**Ring Fire, step by step**

1. **"Shoot down fighters: N left"**: 3 waves: 2 fighters, 1 lancer / 1 gunship, 2 fighters / 1 ace, 1 fighter.
2. **"Destroy shield nodes: 0/4", then "Destroy the reactor"**: an enemy mothership.

Bonus goals: Finish in 5:00; End with half your hull; Never crash; Destroy 5 targets yourself.

**The Crown, step by step**

1. **"Hold near the uplink: 0%"**: about 34 seconds inside the ring; progress drops if you leave.
2. **"Destroy shield generators: 0/4"**: they stand in open squares between the buildings.
3. **"Destroy the core"**: the dome drops and a large group of reinforcements arrives five seconds later.
4. **"Unknown contact", then "Shoot down Regent"**: arrives saying "Three fleets eat because of this city. I'm not letting you have it." and dies saying "Somebody tell Dray".

Side objective: "Find the jammers: 2 left". Bonus goals: Finish in 6:50; End with half your hull; Never crash; Destroy all 8 depots.

### Io

*Moon of Jupiter. Volcanic. Ash and embers everywhere.*

- **Land:** volcanic rock with glowing veins. Skyline: refineries and drill towers.
- **Air:** lava pools, embers.
- **Base style:** round tanks, open steel frames, slab blocks.
- **Boss:** Cinder.

| Mission | Type | Stages | Briefing shown to the player | Rating | Target time | Pay |
|---|---|---|---|---|---|---|
| **Flux Tube** | Space battle | Fighter waves → Platforms → Ambush; 1 jammer | Jupiter’s field scrambles our radio. Theirs too, we hope. | 168 | 4:10 | 3,110 |
| **Furnace** | Base strike | Silos → Generators → Core | A smelter on a lava field. It makes the best hull alloy there is. | 168 | 4:50 | 2,490 |
| **Sulfur Pit** | Full raid | Fighter waves → Convoy → Core → Boss aircraft; 1 jammer | The garrison commander still flies every day. Expect to meet them. | 168 | 6:50 | 3,490 |
| **Amber** | Dogfight | Search → Rescue | Amber Squadron took the far side while you took the furnace. Nobody has heard from them since. | 168 | 2:20 | 2,120 |

**Flux Tube, step by step**

1. **"Shoot down fighters: N left"**: 3 waves: 2 fighters, 1 lancer / 1 gunship, 2 fighters / 1 ace, 1 fighter, 1 lancer.
2. **"Destroy the platforms: 0/3"**: each carries three guns.
3. **"Break the ambush: N left"**: enemies from every side: 2 fighters and a lancer, then a gunship and a fighter, then an ace.

Side objective: "Find the jammer". Bonus goals: Finish in 4:10; End with half your hull; Never crash; Destroy 6 targets yourself.

**Furnace, step by step**

1. **"Destroy the silos: 0/3"**: countdown 4:45; if it runs out the mission is lost.
2. **"Destroy shield generators: 0/3"**: they stand in open squares between the buildings.
3. **"Destroy the core"**: the dome drops and a large group of reinforcements arrives five seconds later.

Bonus goals: Finish in 4:50; End with half your hull; Never crash; Destroy all 6 depots.

**Sulfur Pit, step by step**

1. **"Shoot down fighters: N left"**: 2 waves: 2 fighters, 1 lancer / 1 ace, 1 gunship.
2. **"Stop the convoy: 0/7"**: the clock shows how long until the trucks reach the tunnel; if more than two escape, extra fighters come.
3. **"Destroy the core"**: the dome drops and a large group of reinforcements arrives five seconds later.
4. **"Unknown contact", then "Shoot down Cinder"**: arrives saying "Ash gets in the intakes. Give it five minutes, you'll hear it." and dies saying "There goes the engine".

Side objective: "Find the jammer". Bonus goals: Finish in 6:50; End with half your hull; Never crash; Destroy all 6 depots.

**Amber, step by step**

1. **"Find Amber squadron"**: fly to the marked wrecks.
2. **"Cover the transport"**: it lands, loads the survivors and climbs out.

Bonus goals: Finish in 2:20; End with half your hull; Never crash; Destroy 2 targets yourself.

### Europa

*Moon of Jupiter. Sharp ice ridges. Watch your altitude.*

- **Land:** cracked ice plains. Skyline: drill towers and giant ice shards.
- **Air:** geysers, aurora, snow.
- **Base style:** spires, slab blocks.
- **Boss:** Fracture.

| Mission | Type | Stages | Briefing shown to the player | Rating | Target time | Pay |
|---|---|---|---|---|---|---|
| **The Shallows** | Space battle | Platforms → Defend the frigate; minefield | Gun platforms over the ice, and one of our own frigates caught between them. | 173 | 3:10 | 3,360 |
| **Thin Ice** | Dogfight | Fighter waves → Ambush | Break the air wing that guards the cracks. | 173 | 3:20 | 2,290 |
| **Cold Storage** | Full raid | Generators → Uplink → Escort → Boss aircraft; 1 jammer | Stolen reactor cores, kept cold. We want them back. | 173 | 7:00 | 3,770 |
| **Deep Strike** (optional) | Base strike | Generators → Silos → Core; 3 jammers | The most heavily defended vault outside Mars. Worth a fortune, if you come back. | 243 | 5:20 | 6,990 |

**The Shallows, step by step**

1. **"Destroy the platforms: 0/3"**: each carries three guns.
2. **"Defend Frigate Kite: 1:20"**: fighters come in waves at her engines.

Bonus goals: Finish in 3:10; End with half your hull; Never crash; Destroy 4 targets yourself.

**Thin Ice, step by step**

1. **"Shoot down fighters: N left"**: 3 waves: 3 fighters / 1 ace, 2 fighters / 1 ace, 1 fighter, 1 lancer.
2. **"Break the ambush: N left"**: enemies from every side: 2 fighters and a lancer, then a gunship and a fighter, then an ace.

Bonus goals: Finish in 3:20; End with half your hull; Never crash; Destroy 6 targets yourself.

**Cold Storage, step by step**

1. **"Destroy shield generators: 0/4"**: they stand in open squares between the buildings.
2. **"Hold near the uplink: 0%"**: about 34 seconds inside the ring; progress drops if you leave.
3. **"Protect the transport"**: countdown 1:12; the mission is lost if it is destroyed.
4. **"Unknown contact", then "Shoot down Fracture"**: arrives saying "Those cores are keeping people warm. You can't have them." and dies saying "It's all coming apart".

Side objective: "Find the jammer". Bonus goals: Finish in 7:00; End with half your hull; Never crash; Destroy all 8 depots.

**Deep Strike, step by step**

1. **"Destroy shield generators: 0/5"**: they stand in open squares between the buildings.
2. **"Destroy the silos: 0/3"**: countdown 4:45; if it runs out the mission is lost.
3. **"Destroy the core"**: the dome drops and a large group of reinforcements arrives five seconds later.

Side objective: "Find the jammers: 3 left". Bonus goals: Finish in 5:20; End with half your hull; Never crash; Destroy all 12 depots.

### Jupiter

*Gas giant. A storm older than our maps of it.*

- **Land:** no ground, only a sea of cloud with a floating city. Skyline: refineries and domes.
- **Air:** lightning, blowing dust.
- **Base style:** stepped blocks, round tanks.
- **Boss:** Stormcaller.

| Mission | Type | Stages | Briefing shown to the player | Rating | Target time | Pay |
|---|---|---|---|---|---|---|
| **The Wall** | Space battle | Capital ship | One of the motherships from Earth holds this orbit. Now it is alone. | 184 | 3:40 | 6,210 |
| **Red Eye** | Full raid | Silos → Generators → Core → Boss aircraft; 2 jammers | A command city built on the edge of the great storm. | 184 | 7:10 | 4,350 |
| **Leviathan** | Boss | Fighter waves → Capital ship | A flying fortress is coming up through the storm to meet us. | 200 | 3:50 | 6,210 |

**The Wall, step by step**

1. **"Destroy shield nodes: 0/4", then "Destroy the reactor"**: an enemy mothership.

Bonus goals: Finish in 3:40; End with half your hull; Never crash; Destroy 2 targets yourself.

**Red Eye, step by step**

1. **"Destroy the silos: 0/4"**: countdown 5:10; if it runs out the mission is lost.
2. **"Destroy shield generators: 0/4"**: they stand in open squares between the buildings.
3. **"Destroy the core"**: the dome drops and a large group of reinforcements arrives five seconds later.
4. **"Unknown contact", then "Shoot down Stormcaller"**: arrives saying "You flew that into this? Who signs off on you?" and dies saying "It was only wind. I should've..".

Side objective: "Find the jammers: 2 left". Bonus goals: Finish in 7:10; End with half your hull; Never crash; Destroy all 8 depots.

**Leviathan, step by step**

1. **"Shoot down fighters: N left"**: 1 wave: 2 fighters.
2. **"Destroy shield nodes: 0/4", then "Destroy the reactor"**: Leviathan.

Bonus goals: Finish in 3:50; End with half your hull; Never crash; Destroy 2 targets yourself.

### Mercury

*Closest to the sun. Blinding light and burning rock.*

- **Land:** cratered ground. Skyline: a rail launcher and refineries.
- **Air:** embers.
- **Base style:** stepped blocks, slab blocks.
- **Boss:** Corona.

| Mission | Type | Stages | Briefing shown to the player | Rating | Target time | Pay |
|---|---|---|---|---|---|---|
| **Solar Shadow** | Space battle | Fighter waves → Ambush | We come in with the sun behind us. So do they. | 192 | 3:40 | 4,280 |
| **Sunforge** | Base strike | Generators → Core → Ambush; 1 jammer | A shipyard behind the sun. With Io's alloy, it can build us a real fleet. | 192 | 5:10 | 3,430 |
| **Terminator Line** | Full raid | Fighter waves → Convoy → Uplink → Boss aircraft | The garrison lives on the line between day and night. | 192 | 7:00 | 4,800 |

**Solar Shadow, step by step**

1. **"Shoot down fighters: N left"**: 3 waves: 2 fighters, 1 lancer / 1 bomber, 2 fighters / 2 aces, 1 fighter, 1 lancer.
2. **"Break the ambush: N left"**: enemies from every side: 2 fighters and a lancer, then a gunship and a fighter, then an ace.

Bonus goals: Finish in 3:40; End with half your hull; Never crash; Destroy 6 targets yourself.

**Sunforge, step by step**

1. **"Destroy shield generators: 0/4"**: they stand in open squares between the buildings.
2. **"Destroy the core"**: the dome drops and a large group of reinforcements arrives five seconds later.
3. **"Break the ambush: N left"**: enemies from every side: 2 fighters and a lancer, then a gunship and a fighter, then an ace.

Side objective: "Find the jammer". Bonus goals: Finish in 5:10; End with half your hull; Never crash; Destroy all 7 depots.

**Terminator Line, step by step**

1. **"Shoot down fighters: N left"**: 2 waves: 3 fighters / 1 ace, 1 fighter.
2. **"Stop the convoy: 0/7"**: the clock shows how long until the trucks reach the tunnel; if more than two escape, extra fighters come.
3. **"Hold near the uplink: 0%"**: about 34 seconds inside the ring; progress drops if you leave.
4. **"Unknown contact", then "Shoot down Corona"**: arrives saying "Everyone puts the sun at their back. So that's where I look." and dies saying "Too bright. I can't".

Bonus goals: Finish in 7:00; End with half your hull; Never crash; Destroy all 6 depots.

### Venus

*Inner system. Thick clouds and lightning.*

- **Land:** stepped rock terraces. Skyline: ziggurats and refineries.
- **Air:** lava pools, lightning, falling ash.
- **Base style:** round tanks, stepped blocks.
- **Boss:** Vitriol.

| Mission | Type | Stages | Briefing shown to the player | Rating | Target time | Pay |
|---|---|---|---|---|---|---|
| **Sunside** | Space battle | Fighter waves → Platforms | Escort the carrier into orbit. They will throw everything at it. | 200 | 3:50 | 4,700 |
| **Pressure Drop** | Base strike | Uplink → Silos → Core; 2 jammers | The cloud relay that watches every ship near Earth. | 200 | 5:10 | 3,760 |
| **Stormchasers** | Dogfight | Fighter waves → Ambush | Their pilots train inside the storm. You won't see far. | 200 | 4:00 | 3,200 |
| **Acid Test** | Full raid | Generators → Core → Boss aircraft; 2 jammers | Take the citadel and the road to Earth is open. | 200 | 6:30 | 5,260 |

**Sunside, step by step**

1. **"Shoot down fighters: N left"**: 3 waves: 3 fighters / 2 aces / 2 aces, 1 fighter, 1 lancer.
2. **"Destroy the platforms: 0/4"**: each carries three guns.

Also on screen: "Protect the carrier". Bonus goals: Finish in 3:50; End with half your hull; Never crash; Keep the carrier above 60%.

**Pressure Drop, step by step**

1. **"Hold near the uplink: 0%"**: about 34 seconds inside the ring; progress drops if you leave.
2. **"Destroy the silos: 0/4"**: countdown 5:10; if it runs out the mission is lost.
3. **"Destroy the core"**: the dome drops and a large group of reinforcements arrives five seconds later.

Side objective: "Find the jammers: 2 left". Bonus goals: Finish in 5:10; End with half your hull; Never crash; Destroy all 6 depots.

**Stormchasers, step by step**

1. **"Shoot down fighters: N left"**: 4 waves: 2 fighters, 1 lancer / 1 ace, 2 fighters / 1 ace, 1 gunship, 3 drones / 2 aces, 1 fighter, 1 lancer.
2. **"Break the ambush: N left"**: enemies from every side: 2 fighters and a lancer, then a gunship and a fighter, then an ace.

Bonus goals: Finish in 4:00; End with half your hull; Never crash; Destroy 9 targets yourself.

**Acid Test, step by step**

1. **"Destroy shield generators: 0/4"**: they stand in open squares between the buildings.
2. **"Destroy the core"**: the dome drops and a large group of reinforcements arrives five seconds later.
3. **"Unknown contact", then "Shoot down Vitriol"**: arrives saying "That smell's your seals going. It starts with the smell." and dies saying "I have a breach in the canopy".

Side objective: "Find the jammers: 2 left". Bonus goals: Finish in 6:30; End with half your hull; Never crash; Destroy all 7 depots.

### Luna

*Moon of Earth. No atmosphere. Home is hanging in the sky.*

- **Land:** cratered ground. Skyline: domes and a rail launcher.
- **Air:** airless and still.
- **Base style:** domes, slab blocks.
- **Boss:** Tidebreaker.

| Mission | Type | Stages | Briefing shown to the player | Rating | Target time | Pay |
|---|---|---|---|---|---|---|
| **High Orbit** | Space battle | Fighter waves → Platforms → Capital ship | A mothership and the ring of guns that used to be ours. | 211 | 5:30 | 8,440 |
| **Quiet Guns** | Base strike | Silos → Generators → Core; 2 jammers | These guns are aimed at Earth's cities. Take them out. | 211 | 5:20 | 4,220 |
| **Tranquility** | Full raid | Fighter waves → Uplink → Core → Boss aircraft; 1 jammer | The last base between us and Earth. | 211 | 7:20 | 5,910 |

**High Orbit, step by step**

1. **"Shoot down fighters: N left"**: 2 waves: 1 ace, 1 fighter, 1 lancer / 1 gunship, 3 fighters.
2. **"Destroy the platforms: 0/4"**: each carries three guns.
3. **"Destroy shield nodes: 0/4", then "Destroy the reactor"**: an enemy mothership.

Bonus goals: Finish in 5:30; End with half your hull; Never crash; Destroy 5 targets yourself.

**Quiet Guns, step by step**

1. **"Destroy the silos: 0/4"**: countdown 5:10; if it runs out the mission is lost.
2. **"Destroy shield generators: 0/4"**: they stand in open squares between the buildings.
3. **"Destroy the core"**: the dome drops and a large group of reinforcements arrives five seconds later.

Side objective: "Find the jammers: 2 left". Bonus goals: Finish in 5:20; End with half your hull; Never crash; Destroy all 6 depots.

**Tranquility, step by step**

1. **"Shoot down fighters: N left"**: 2 waves: 3 fighters / 2 aces, 1 fighter.
2. **"Hold near the uplink: 0%"**: about 34 seconds inside the ring; progress drops if you leave.
3. **"Destroy the core"**: the dome drops and a large group of reinforcements arrives five seconds later.
4. **"Unknown contact", then "Shoot down Tidebreaker"**: arrives saying "You can see your coast from here. It's further than it looks." and dies saying "You were late again".

Side objective: "Find the jammer". Bonus goals: Finish in 7:20; End with half your hull; Never crash; Destroy all 7 depots.

### Earth

*Home. Smoke over the cities. Hold on, we are coming.*

- **Land:** a coastline. Skyline: ruined city skyline.
- **Air:** water, falling ash.
- **Base style:** slab blocks, ruins, spires.
- **Boss:** Usurper.

| Mission | Type | Stages | Briefing shown to the player | Rating | Target time | Pay |
|---|---|---|---|---|---|---|
| **Homecoming** | Space battle | Fighter waves → Capital ship | The orbit we ran from. Clear it. | 224 | 5:30 | 9,630 |
| **Occupied Coast** | Full raid | Port guns → Generators → Escort → Core → Boss aircraft; 2 jammers | Free the coast and the ground crews can land. | 224 | 8:10 | 6,740 |
| **Last Light** | Boss | Fighter waves → Capital ship | The Jailer, their garrison ship, is parked over the city you tried to save. Bring it down. | 240 | 4:40 | 9,630 |

**Homecoming, step by step**

1. **"Shoot down fighters: N left"**: 3 waves: 3 fighters / 2 aces, 1 fighter / 3 aces.
2. **"Destroy shield nodes: 0/4", then "Destroy the reactor"**: an enemy mothership.

Bonus goals: Finish in 5:30; End with half your hull; Never crash; Destroy 6 targets yourself.

**Occupied Coast, step by step**

1. **"Destroy the port guns: 0/6"**: turrets, flak and one missile launcher.
2. **"Destroy shield generators: 0/5"**: they stand in open squares between the buildings.
3. **"Protect the transport"**: countdown 1:12; the mission is lost if it is destroyed.
4. **"Destroy the core"**: the dome drops and a large group of reinforcements arrives five seconds later.
5. **"Unknown contact", then "Shoot down Usurper"**: arrives saying "It took me months to get this city quiet. I'm not giving it back." and dies saying "My thruster, it".

Side objective: "Find the jammers: 2 left". Bonus goals: Finish in 8:10; End with half your hull; Never crash; Destroy all 8 depots.

**Last Light, step by step**

1. **"Shoot down fighters: N left"**: 2 waves: 1 ace, 2 fighters / 2 aces.
2. **"Destroy shield nodes: 0/6", then "Destroy the reactor"**: the Jailer; at half health the nodes come back once.

Bonus goals: Finish in 4:40; End with half your hull; Never crash; Destroy 3 targets yourself.

### Phobos

*Moon of Mars. Low gravity. The bases are dug into craters.*

- **Land:** cratered ground. Skyline: drill towers and a rail launcher.
- **Air:** airless and still.
- **Base style:** open steel frames, slab blocks.
- **Boss:** Fear.

| Mission | Type | Stages | Briefing shown to the player | Rating | Target time | Pay |
|---|---|---|---|---|---|---|
| **Ship Graveyard** | Space battle | Ambush → Platforms → Fighter waves; minefield | Everything Mars ever shot down drifts here. Some of it is still armed. | 235 | 4:40 | 6,640 |
| **Dug In** | Base strike | Silos → Convoy → Core; 1 jammer | The outer guns. They cover the way down to the reactor. | 235 | 5:20 | 5,310 |
| **Reactor Deep** | Full raid | Generators → Core → Boss aircraft; 2 jammers | They wired the moon’s core as a power plant. If it goes, all of Phobos goes. | 235 | 6:50 | 7,430 |

**Ship Graveyard, step by step**

1. **"Break the ambush: N left"**: enemies from every side: an ace and 2 fighters, then a gunship and a lancer, then an ace and a lancer.
2. **"Destroy the platforms: 0/4"**: each carries three guns.
3. **"Shoot down fighters: N left"**: 3 waves: 1 ace, 2 lancers / 2 gunships, 2 fighters / 2 aces, 1 fighter, 1 lancer.

Bonus goals: Finish in 4:40; End with half your hull; Never crash; Destroy 7 targets yourself.

**Dug In, step by step**

1. **"Destroy the silos: 0/4"**: countdown 5:10; if it runs out the mission is lost.
2. **"Stop the convoy: 0/7"**: the clock shows how long until the trucks reach the tunnel; if more than two escape, extra fighters come.
3. **"Destroy the core"**: the dome drops and a large group of reinforcements arrives five seconds later.

Side objective: "Find the jammer". Bonus goals: Finish in 5:20; End with half your hull; Never crash; Destroy all 6 depots.

**Reactor Deep, step by step**

1. **"Destroy shield generators: 0/4"**: they stand in open squares between the buildings.
2. **"Destroy the core"**: the dome drops and a large group of reinforcements arrives five seconds later.
3. **"Unknown contact", then "Shoot down Fear"**: arrives saying "There were three of you a second ago. Weren't there?" and dies saying "You never looked".

Side objective: "Find the jammers: 2 left". Bonus goals: Finish in 6:50; End with half your hull; Never crash; Destroy all 6 depots.

Winning Reactor Deep destroys the moon in a cutscene.

### Deimos

*Moon of Mars. Low gravity. Fighters launch from the crater floor.*

- **Land:** cratered ground. Skyline: domes and drill towers.
- **Air:** airless and still.
- **Base style:** domes, open steel frames.
- **Boss:** Terror.

| Mission | Type | Stages | Briefing shown to the player | Rating | Target time | Pay |
|---|---|---|---|---|---|---|
| **Quiet Rock** | Full raid | Uplink → Generators → Core → Boss aircraft; 1 jammer | The listening post that kept finding our fleet. | 235 | 7:20 | 7,430 |
| **Orbital Yard** | Space battle | Fighter waves → Platforms → Capital ship | A fight above the shipyard where they build motherships. | 235 | 6:10 | 10,620 |

**Quiet Rock, step by step**

1. **"Hold near the uplink: 0%"**: about 34 seconds inside the ring; progress drops if you leave.
2. **"Destroy shield generators: 0/3"**: they stand in open squares between the buildings.
3. **"Destroy the core"**: the dome drops and a large group of reinforcements arrives five seconds later.
4. **"Unknown contact", then "Shoot down Terror"**: arrives saying "Phobos is gone, or it is about to be. He was my brother." and dies saying "All right. All right".

Side objective: "Find the jammer". Bonus goals: Finish in 7:20; End with half your hull; Never crash; Destroy all 6 depots.

**Orbital Yard, step by step**

1. **"Shoot down fighters: N left"**: 3 waves: 3 fighters / 2 fighters, 1 ace / 2 aces.
2. **"Destroy the platforms: 0/4"**: each carries three guns.
3. **"Destroy shield nodes: 0/6", then "Destroy the reactor"**: an enemy mothership; at half health the nodes come back once.

Bonus goals: Finish in 6:10; End with half your hull; Never crash; Destroy 5 targets yourself.

### Mars

*Enemy headquarters. Dust storms push you around and cut visibility.*

- **Land:** mesas and canyons. Skyline: ziggurats and domes.
- **Air:** blowing dust.
- **Base style:** stepped blocks, slab blocks.
- **Boss:** Warlord.

| Mission | Type | Stages | Briefing shown to the player | Rating | Target time | Pay |
|---|---|---|---|---|---|---|
| **Blockade** | Space battle | Fighter waves → Capital ship | Everything we've built since Mercury, against everything they have left. | 251 | 4:40 | 12,150 |
| **Foundry Row** | Full raid | Convoy → Generators → Core; 3 jammers | The factories where they build their fighters. | 251 | 7:00 | 8,510 |
| **Hammer of Olympus** | Full raid | Silos → Generators → Core → Boss aircraft; 3 jammers | The last defences before the capital. | 251 | 7:50 | 8,510 |
| **Tyrant** | Boss | Fighter waves → Capital ship | Marshal Dray. The hole the Halberd left in his ship is still there. | 267 | 4:50 | 12,150 |
| **Black Squadron** (optional) | Dogfight | Fighter waves → Ambush | Their best seven pilots, all at once. | 321 | 3:30 | 13,430 |

**Blockade, step by step**

1. **"Shoot down fighters: N left"**: 1 wave: 3 fighters.
2. **"Destroy shield nodes: 0/6", then "Destroy the reactor"**: an enemy mothership; at half health the nodes come back once.

Bonus goals: Finish in 4:40; End with half your hull; Never crash; Destroy 2 targets yourself.

**Foundry Row, step by step**

1. **"Stop the convoy: 0/7"**: the clock shows how long until the trucks reach the tunnel; if more than two escape, extra fighters come.
2. **"Destroy shield generators: 0/4"**: they stand in open squares between the buildings.
3. **"Destroy the core"**: the dome drops and a large group of reinforcements arrives five seconds later.

Side objective: "Find the jammers: 3 left". Bonus goals: Finish in 7:00; End with half your hull; Never crash; Destroy all 8 depots.

**Hammer of Olympus, step by step**

1. **"Destroy the silos: 0/4"**: countdown 5:10; if it runs out the mission is lost.
2. **"Destroy shield generators: 0/5"**: they stand in open squares between the buildings.
3. **"Destroy the core"**: the dome drops and a large group of reinforcements arrives five seconds later.
4. **"Unknown contact", then "Shoot down Warlord"**: arrives saying "There are nine thousand people behind this gate, and they're all I've got left to look after." and dies saying "Then open it. Feed them".

Side objective: "Find the jammers: 3 left". Bonus goals: Finish in 7:50; End with half your hull; Never crash; Destroy all 7 depots.

**Tyrant, step by step**

1. **"Shoot down fighters: N left"**: 2 waves: 3 fighters / 2 aces.
2. **"Destroy shield nodes: 0/6", then "Destroy the reactor"**: Tyrant; at half health the shield returns until Miller flies into the bow.

Bonus goals: Finish in 4:50; End with half your hull; Never crash; Destroy 3 targets yourself.

**Black Squadron, step by step**

1. **"Shoot down fighters: N left"**: 2 waves: 3 aces / 4 aces.
2. **"Break the ambush: N left"**: enemies from every side: an ace and 2 fighters, then a gunship and a lancer, then an ace and a lancer.

Bonus goals: Finish in 3:30; End with half your hull; Never crash; Destroy 5 targets yourself.

Blockade and Tyrant are flown with the whole fleet, including a rebuilt carrier labelled *Resolute II*.

## 8. Open story questions

1. **The pilot** still has no past. That is deliberate so far.
2. **Vale and Dray** ran the same supply line before the war. Only a loading-screen note says so.
3. **Most aces** have only two or three lines each.
4. **Transport Lark** is rescued in three missions with the same lines.
5. **What Mars gets** in the peace is left at "start with food".

## 9. Where story text can go

| Slot | Now | Practical limit |
|---|---|---|
| Scene after a world is freed | 3 to 17 lines | Short lines, silences and camera cuts are possible, can be skipped |
| Mission briefing | 1 to 2 sentences | About 120 characters |
| Radio during a mission | 1 line at a time | About 90 characters. The player is fighting, so keep it short |
| Boss arrival and death | 1 line each | About 70 characters |
| World note on the map | 1 to 2 sentences | About 60 characters |
| Loading-screen tip | 1 sentence | About 100 characters. Could carry lore |
| Played chapter | Four at the start | Custom work: ships arriving, beams, wrecks, slow motion and dialogue are all possible |

Format for a scene, so it can be pasted in: `Speaker: line`, one per line, with "(enemy)" after enemy speakers. All dialogue is text; there is no voice acting.

**Not available today:** branching choices, walking around, faces or character models, and scenes set indoors. These would need new work.

**Tone so far:** short sentences, dry, understated. People do not make speeches.

## 10. Models, maps and presentation

Everything is low-poly geometry built in code. There are no downloaded models.

- **Friendly:** eight player fighters with moving flight surfaces and engines, the carrier (grows as it is upgraded), frigates, Bastion Station, transports, support drones.
- **Enemy:** seven regular aircraft, eighteen bosses built on eight airframes, the wedge mothership, the flying fortress, freighters and gun platforms.
- **Bases:** walled industrial districts with streets, trenches, rooftops, plazas and sky bridges around an inner citadel. There are five street layouts, and building shapes, height, colour and lights differ per world.
- **Worlds:** each has its own terrain, sky, weather, sun position and skyline. Half-buried mothership wrecks lie on Earth, Mars, Titan, Mercury, Triton and Luna.
- **Space:** asteroid fields, wrecks and the planet itself, arranged differently per world.
- **Menus:** the carrier is the main menu, with the fleet flying beside it. The star map is a 3D solar system. The fleet jumps to each world together.
- **Sound:** effects are generated in code and can be replaced with files in the `sounds` folder. Music comes from the player's own files in the `music` folder.

## 11. State of the build

- The whole campaign is in place, from the opening to the ending.
- An autopilot flew all 57 missions once each without script errors. It wins most of the early ones. Later missions, especially from Jupiter on, are mostly lost by it, so late difficulty still needs a human to judge.
- Tested in a desktop browser and at phone screen size, but not on a real phone.
- Not started: Android app, other solar systems.

### Loading-screen tips in the game

- Every kill patches your hull. Running away does not.
- When a boss locks its line, the line turns white. Move then, not before.
- Your first gun barely scratches concrete. Switch guns.
- Orange missiles lose you if you roll. Violet ones do not.
- Violet missiles chase heat. Flares are hotter than you are.
- Missiles cannot turn around a building. You can.
- Shells drop slowly. Fire them at things that cannot dodge.
- Braking tightens your turn. Boosting widens it.
- Hitting the ground at speed will probably kill you.
- Hold the airstrike button and keep your nose on a target until it locks. Then get out of the way.
- Depots are never required. They are always worth it.
- Backup stays for a minute. Call it when it is going badly, not when it is over.
- A shield bought before the sortie breaks once and is gone.
- Trenches hide you from most turrets.
- Aces carry flares too. Make them waste those first.
- Shield generators sit in the open squares between buildings.
- In orbit, fly to the yellow marker behind the carrier to land and refit.
- Upgrading the ship you know beats saving for one you do not.
- Optional missions pay more than double, and they mean it.
- A mothership’s guns cover its sides best. Try above.
- When the beam starts to glow, cross it. Do not run from it.
- Flip when someone is on your tail.
- Hit a boss hard and fast and it staggers. That is your moment.
- Find the jammer and your fleet can hear you again.
- A lancer’s red line follows you, then stops. Move when it stops.
- Reinforcements keep coming until the job is done. Do not wait for quiet.
- Mines go off when you get close. Shoot them from far away.

### Story notes shown on the loading screen

- Tharsis lost its outer domes one at a time that winter. The last call from Dome Nine was a request for blankets.
- Two hundred of the people aboard Resolute were cadets on their first rotation.
- Reyes flew the same airframe for nine years. By the end the only original part was the seat.
- Before the war Dray and Vale ran the grain line together. He handled Mars. She handled Earth.
- Oduya's crew were offered the boats. The boats were found later, still in their racks.
- Martian fighters fly without ejection seats. It saves forty kilos of steel per aircraft.
- Requisition 4471: plating, one shield manifold, Tyrant. Status: awaiting parts. Raised five times.
- Harbour Control, night log: lights on. Nothing to report. Lights stay on.
- Reference EG-20817, grain relief, Tharsis. Received. Forwarded. Received. Forwarded.
- Deck rule nine: nobody parks on spot one. It isn't written down anywhere.

## 12. Cutscenes, shot by shot

All of them run in the game engine with black bars and can be skipped. Subtitles sit in the lower middle, one line at a time, and stay for about 1 second plus 1 second per 20 characters.

### Every mission, in order

1. **Light-speed jump** (8.4 s). The carrier charges its engines and the stars stretch. Flash, then a coloured tunnel for about three seconds. At the target world the carrier arrives first, then the frigates one after another, each with a flash. Fighters streak past. The camera sits low in front of the bow, looking back along the fleet.
2. **Drop.** *Ground missions:* your ship hangs under the carrier, the clamps release with sparks, it falls, the engines light, and you dive at the planet until heat covers the screen (5.6 s). *Space missions:* a deck launch: engines ignite, and the ship is thrown off the deck (3.1 s).
3. **Blast doors** close over the screen with the world, the mission name and one tip.
4. **Play begins.** On the ground you come in high and fast above the base. In space you leave the carrier. The Bridge speaks after a second, and the first objective appears a few seconds in.
5. **Victory shot.** The banner reads AREA SECURE. *Ground:* you pass the camera low and fast, then climb to a frigate and leave together with your wingmen (7.8 s). *Space:* a victory roll and a jump out (5.4 s).
6. **Story scene** in orbit of the world, when the mission has freed it. Then the **jump home**, a shorter version of step 1.
7. **Deck landing** (4.4 s). You glide in, touch down in sparks and stop.
8. The camera angles change from one time to the next.
9. **Result screen:** a stamped grade, the bonus goals ticked one by one, then loot and pay.

### Special scenes

- **Opening:** a quiet scene over Neptune, the patrol, the call from Earth, two missions there, the empty spot on the deck, the escape, hiding in the belt, and the choice of Pluto. Every chapter has checkpoints. Leaving a chapter keeps your place; skipping the opening is a separate choice, and Settings can play it again.
- **After Exodus:** the jump to the Kuiper Belt, then the scene where they read the list of who made it, then the dock.
- **Boss aircraft arrival** (about 3 s, during play): "They are all pulling back. One frame, coming in fast." Other enemies flee, there is a sonic boom, the camera swings around the boss and its name fills the screen. Then it speaks. The music changes.
- **Boss aircraft death:** slow motion, its last line, a chain of explosions, one big blast. Banner: "NAME DOWN".
- **Capital ship death:** slow motion, its guns explode one after another, it rolls and sinks for five seconds, then a huge blast.
- **Phobos (Reactor Deep):** banner CORE BREACH and "The whole moon is going up! Get out of there!" You outrun explosions for six seconds. Then, seen from space, fire breaks out across Phobos, it blows apart into burning rock, and your ship flies clear.
- **Carrier under attack:** plays the next time you return to the dock after freeing Titan, and again after Venus. The alarm scene, a deck launch, then fighter waves and an ambush. Objectives: "Shoot down fighters" and "Protect the carrier". If the carrier is lost, so is the mission.
- **Landing during a space battle:** fly through the gate behind the carrier to repair and reload. "Deck is clear. Go!" as you launch again.
- **Death:** slow motion and an explosion, then a screen headed "Ship lost", "You flew into it", "The missiles launched", "The freighters escaped", "The transport was lost" or "The carrier was destroyed".
- **Finale:** Miller, the reactor, the wreck over Mars, home to Earth, the names, the title. All written out in section 5.

## 13. All radio lines during missions

Lines with several versions pick one at random.

| When | Speaker | Lines |
|---|---|---|
| Mission start, base | Bridge | Good drop. Their radar is lit. / You are in. The whole grid just woke up. / Good drop. Stay low between the towers. |
| Mission start, no base | Bridge | Contacts ahead. / Eyes open. This sky is not empty. / You are clear. They are not friendly. |
| Mission start, capital ship | Bridge | There it is. Watch the broadside. |
| Mission start, carrier defence | Bridge | They are on the hull. Keep them off us! |
| Wingmen join | Miller | On your wing, Two. Pick one. / Right behind you, Two. / On your left, Two. Somebody has to be. |
| Ambush | Bridge | Contacts on every bearing. They were waiting. / More of them, behind you. They let us in. / That was the bait. Look up! |
| Generators | Bridge | The core is shielded. The generators are in the open squares. |
| Generator destroyed | Bridge | Generator down. N left. |
| Core opens | Bridge | The core is open. Hit it with everything! |
| Core destroyed | Bridge | Core destroyed. The base is losing power! |
| Silos | Bridge | Silos are fuelling, and they are pointed at us. Stop that launch! / Silos opening in the city! If those fly, we are gone! |
| Convoy | Bridge | Seven trucks leaving the depot, guns front and back. They want that tunnel in the hills. / They felt that. The rest are speeding up. / They are clear of the city and on the open road. No cover now. |
| Convoy escapes | Bridge | (number) got through. Expect that cargo to come back at you. / At the end: Nothing reached the tunnel. Clean work. / Most of it is burning. That will do. |
| Uplink starts | Bridge | We dropped an uplink into the city. Stay close to it while we break their codes. |
| Uplink done | Bridge | We are in. Their whole network just opened up. |
| Escort starts | Transport Lark | Lark is airborne. Forty on board and no guns on this hull. Keep us clean. |
| Escort done | Transport Lark | Lark is clear. Thank you, Scarlett. |
| Freighters | Bridge | Freighters, spinning up to jump. Not all of them, please. |
| Some freighters escape | Bridge | N got away. We will meet that cargo again. |
| Platforms | Bridge | Gun platforms. Heavy armour, heavy guns. Your second cannon is made for this. |
| Boss aircraft coming | Bridge | They are all pulling back. One frame, coming in fast. |
| Boss at half health | The boss | Enough. Switching to manual. / Still flying. Fine. / Limiters are off. |
| Enemy mothership | Bridge | Enemy mothership! The shield has to fall before the reactor will. |
| Flying fortress | Bridge | It has a shield, a reactor and a very large gun. In that order. |
| Nodes destroyed | Bridge | Shield is gone. Put everything into that reactor! |
| Shield returns | Bridge | The nodes are back online. Hit them again! |
| Reinforcements | Bridge | More fighters, coming in fast. / They are not done with you. New contacts. / Another flight just launched. / Watch your back, more of them. |
| An ordinary ace appears | Enemy Ace | Clear the lane. I have this one. / Vanguard markings. I thought we got all of you. / Everyone else, back to the line. |
| An ordinary ace dies | Enemy Ace | I am going in. / No. No, not like this. |
| Enemy hit | Enemy Pilot | I'm hit, need cover! / He is on me! / Taking fire! |
| You destroy something | Bridge | Splash one. / Good kill. / Target down. / That one is down. |
| Airstrike unlocked | Bridge | Batteries are ready. Airstrike on your call. |
| Airstrike unlocked but jammed | Bridge | Batteries are ready, but they are jamming us. Find the source. |
| Last jammer destroyed | Commander Vale | I can hear you again. Support is yours. |
| Airstrike called | Commander Vale | Mark confirmed. Six rounds. Clear the block. / I have your mark. Do not be under it. |
| Backup called | Frigate Sabre | Coming over the ridge. Point us at something. |
| Repair called | Bridge | Repair drone is coming down to you. |
| Rearm called | Bridge | Rearm drone away. Hold on to something. |
| Low hull | Bridge | Your hull is redlining. Call a repair drone! / You have no armour left. Keep moving! |
| Wingman shot down | Miller, or Wingman | Miller: Thruster is cooked. Punching out. Come and get me after. / Others: I am hit, getting out! |
| Frigate lost | Bridge | We lost a frigate! |
| Carrier in danger | Bridge | We have fires on three decks out here! |
| Won on the ground | Bridge | It has gone quiet down there. Climb out, a frigate is waiting. / That is all of them. Come up. |
| Tyrant | Marshal Dray | Arrives: You could have stayed in the belt, Vale. Nobody was counting you. / Dies: Somebody still has to feed Tharsis, Vale. Remember that. |
| Won in space | Bridge | Orbit is clear. Bring it back to the deck. |

**Banners on screen:** ENEMY FIGHTERS, WAVE 2 OF 3, FINAL WAVE, AMBUSH, SHIELD DOWN, CORE DESTROYED, LAUNCH DETECTED, CONVOY MOVING, UPLINK, PROTECT THE TRANSPORT, FREIGHTERS, GUN PLATFORMS, JAMMER DOWN, STAGGERED, REACTOR EXPOSED, SHIELD RESTORED, AREA SECURE, CORE BREACH.
