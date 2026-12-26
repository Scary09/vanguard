// What is said during a boss fight. WARN comes just before every attack, HIT every time one lands on you, TALK in between.
// Every list is a deck (see chatter.js): nothing returns until the rest has been used.
import { isTouch } from './input.js';
const B = 'Bridge', V = 'Commander Vale', M = 'mate', key = isTouch ? '' : ' A or D!', flipKey = isTouch ? '' : ' Q!';
export const WARN = {
  dash: [[B, "He's charging, roll!"], [M, "He's coming straight at you! Roll!"], [B, "Engines just spiked, he's going to charge!"], [M, "Here he comes! Roll on the white!"]],
  sniper: [[B, "He's aiming! Keep turning!"], [M, "He's got you lined up! Change direction!"], [B, "He's holding still, he's taking a shot!"], [M, "That line's on you! Turn!"]],
  barrage: [[B, "Missiles! Lots of missiles!"], [M, "He's emptying the racks! Roll when they're close!"], [B, "Full launch! Get ready to roll!"], [M, "Incoming! Wait for them, then roll!"]],
  beam: [[B, "He's charging a beam! Get to the side!"], [M, "Big gun! Go sideways!"], [B, "Beam's warming up! Cut across him!"], [M, "Don't sit in front of that! Move!"]],
  blink: [[B, "He's gone! Check behind you!"], [M, `He'll be on your tail, flip!${flipKey}`], [B, `Lost him! Flip round!${flipKey}`], [M, "Behind! He's behind you!"]],
  storm: [[B, "Lightning! Stay out of the rings!"], [M, "Rings! Don't fly straight!"], [B, "It's building up again! Change course!"], [M, "It's coming down on you! Turn!"]],
  shells: [[B, "Slow shells! Go between them!"], [M, "Heavy rounds coming! Fly across them!"], [B, "He's firing wide! Find a gap!"]],
  ring: [[B, "Ring of fire! Go through the middle!"], [M, "Aim for the hole!"], [B, "Another ring! Dead centre or well outside!"]],
  mines: [[B, "Mines! He's dropping mines!"], [M, "Don't follow him, he's leaving mines!"], [B, "Mines in your way! Go round them!"]],
  swarm: [[B, "He's letting drones out! Clear them first!"], [M, "Drones! Get the drones!"], [B, "Drones away! They're all heading for you!"]],
};
export const HIT = {
  dash: [[B, `You have to roll through it!${key}`], [M, "Too early! Wait for the white line, then roll!"], [V, "You won't outrun it. Roll."]],
  sniper: [[B, "He leads you! Turn after the line goes white!"], [M, "Don't fly straight!"], [V, "Change direction late. Not early."]],
  barrage: [[B, "Roll when they're almost on you, not before!"], [M, "You can't outrun those! Roll!"], [V, "Let them get close. Then roll."]],
  beam: [[B, "It turns slowly! Go across it, not away!"], [M, "Get out of the light! Sideways!"], [V, "Stop running from it. Cross in front."]],
  blink: [[B, `When he disappears, flip round!${flipKey}`], [M, "He always comes back behind you! Always!"], [V, "Expect him on your tail. Turn as he vanishes."]],
  storm: [[B, "The rings go where you're heading! Turn!"], [M, "Zigzag! Don't give it a straight line!"], [V, "You're too predictable. Keep turning."]],
  shells: [[B, "They can't follow you! Fly across them!"], [M, "You flew into that one! Go round!"], [V, "Find the gap first. Then commit."]],
  ring: [[B, "Right through the middle next time!"], [M, "You clipped the edge! Go for the hole!"], [V, "Commit to the centre, or stay well clear."]],
  mines: [[B, "They're where he's been! Stay off his path!"], [M, "Shoot them! You can shoot the mines!"], [V, "Don't chase through mines."]],
  swarm: [[B, "It's the drones doing that! Get rid of them!"], [M, "Small ones first!"], [V, "Drones, then him. In that order."]],
  any: [[B, "You're taking hits! Get out of his sights!"], [M, "Break off, he's on you!"], [V, "Move. Don't trade with him."], [B, "Get some distance!"]],
};
export const NOW = [[B, "Now!"], [M, "Roll!"], [B, "Roll, roll!"], [M, "Now, go!"], [B, "Go!"]];
export const OPEN = [[B, "He's cooling off! Get on him!"], [M, "He's empty! Shoot!"], [B, "He's flying straight, go!"], [M, "He can't turn! Hit him!"], [V, "He's open. Take it."]];
export const DOWN = [[B, "His guard's broken! Everything you've got!"], [M, "He's falling! Stay on him!"], [B, "He can't move! Hit him!"], [V, "He's helpless. Finish it."], [M, "That cracked him! Don't stop!"]];
// The friendly side of the conversation. guard: his guard is filling. near: he is nearly dead. calm: any time.
export const SIDE = {
  guard: [[[B, "His guard's nearly gone! Keep hitting him!"]], [[M, "He's struggling! Don't let him rest!"]], [[V, "Stay on him. If you back off, he recovers."]], [[B, "One more good burst and he'll crack!"]]],
  near: [[[B, "He's falling apart. Finish him."]], [[M, "He's leaking fuel all over the sky! Stay on him!"]], [[V, "He's nearly done. Don't get careless now."]]],
  calm: [[[B, "He always stops shooting before a big attack. Watch for it."]], [[M, "Hold the lock before you fire. He'll dodge a snap shot."]], [[V, "Keep the pressure on. His guard only drops while you're hitting him."]], [[M, "I can't get a clear shot from here!"], [B, "Then hold fire, you'll hit our own!"]], [[V, "Slow down and pick your shot."]], [[M, "If your racks are empty, call the rearm drone."]], [[B, "Stay out of his way for a few seconds and your shield comes back."]]],
};
// o: said when it is wide open. h: at half health. s: thrown at you during the fight.
export const TALK = {
  pluto: { o: ["Burners are out. Relighting.", "Come on, relight."], h: ["All right. Two charges, then."], s: ["They told us your carrier burned."] },
  triton: { o: ["Barrel's hot. Give me a moment.", "Reloading."], h: ["Now I know how you turn."], s: ["Your left engine runs rough. I've been listening to it for a week.", "You count to two before you break. Every time."] },
  neptune: { o: ["Coils are flat. I'm gliding.", "Wind's got me. Hold on."], h: ["Fine. I'll use the whole sky."], s: ["You're fighting the weather. I stopped doing that years ago."] },
  miranda: { o: ["Too close. I need room.", "Overshot."], h: ["You're better than the other nine."], s: ["You checked left. I was on the right."] },
  uranus: { o: ["Emitters cycling. Holding course.", "Reset in three."], h: ["Tightening pattern."], s: ["You are inside a restricted yard.", "Your registration was cancelled in the spring."] },
  enceladus: { o: ["Drifting, I'm drifting.", "Too much throttle."], h: ["Everything on the rails. Send it."], s: ["You're heavy on the stick. It'll kill you in this gravity."] },
  titan: { o: ["Bay doors are stuck.", "Somebody clear that hatch!"], h: ["Launch the rest of them."], s: ["Careful where you shoot. It's all fuel down here."] },
  saturn: { o: ["The dish has to cool.", "Hold. Not yet."], h: ["Open the second bank."], s: ["The Marshal asked me to give you one chance to leave. That was it."] },
  io: { o: ["Ash in the vents. I can't turn.", "Choking up. Clear, damn you."], h: ["Open the furnace all the way."], s: ["Fly low, then. See what the ground does."] },
  europa: { o: ["Lens has cracked. Wait.", "Realigning."], h: ["There. Now I have you."], s: [] },
  jupiter: { o: ["Charge is gone. Wait for the next front.", "Nothing left in the coils."], h: ["Here comes the front."], s: ["That's only the edge of it."] },
  mercury: { o: ["I'm blind on this side.", "Heat shield's gone soft."], h: ["Bring the shield round."], s: ["The yard keeps building whether you win or not.", "Your canopy's starting to go. I can see it from here."] },
  venus: { o: ["Tanks are dry. Refilling.", "Valve's jammed!"], h: ["Open every valve."], s: ["Check your seals. Go on, check them.", "It takes the paint first. Then the seals."] },
  luna: { o: ["The mount's locked. Turn, damn you!", "Traverse is stuck!"], h: ["Turn the mount. By hand if you have to."], s: ["You ran past these guns once already."] },
  earth: { o: ["Thruster's out again. One second.", "Not now, not now."], h: [], s: [] },
  phobos: { o: ["Where did you go?"], h: ["You're flying slower. You've noticed that."], s: ["Are you sure that's your wingman?", "This whole moon's a bomb. Did they mention that?", "Check behind you. No, further."] },
  deimos: { o: ["Still here. Give me a moment.", "Can't hold it."], h: [], s: [] },
  mars: { o: ["Cooling. Hold the gate. Hold it!", "Not yet!"], h: [], s: [] },
};
