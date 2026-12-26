// All tuning lives here: ships, guns, upgrades, worlds, missions, support, story.
import { LOOKS } from './looks.js';
export const GAME_NAME = 'VANGUARD';

// A new ship costs far more than fully upgrading the one you have.
export const SHIPS = {
  kestrel: { name: 'Kestrel', role: 'All-rounder', cost: 0, alloy: 0, cores: 0, hull: 170, speed: 108, turn: 2.05, gun: 5, rate: 10, missiles: 6, stealth: 0 },
  lynx: { name: 'Lynx', role: 'Duelist', cost: 45000, alloy: 820, cores: 8, hull: 150, speed: 122, turn: 2.75, gun: 6.5, rate: 11, missiles: 6, stealth: 0 },
  dart: { name: 'Dart', role: 'Interceptor', cost: 65000, alloy: 1180, cores: 12, hull: 165, speed: 150, turn: 2.45, gun: 6.5, rate: 12, missiles: 8, stealth: 0 },
  corsair: { name: 'Corsair', role: 'Missile carrier', cost: 90000, alloy: 1640, cores: 16, hull: 240, speed: 112, turn: 2.05, gun: 6.5, rate: 10, missiles: 24, stealth: 0 },
  anvil: { name: 'Anvil', role: 'Heavy attacker', cost: 120000, alloy: 2180, cores: 22, hull: 390, speed: 100, turn: 1.8, gun: 9.5, rate: 9, missiles: 16, stealth: 0 },
  wraith: { name: 'Wraith', role: 'Stealth', cost: 170000, alloy: 3090, cores: 32, hull: 240, speed: 130, turn: 2.4, gun: 10, rate: 10, missiles: 12, stealth: 0.55 },
  valkyr: { name: 'Valkyr', role: 'Air superiority', cost: 240000, alloy: 4360, cores: 45, hull: 310, speed: 140, turn: 2.5, gun: 12, rate: 11, missiles: 18, stealth: 0 },
  sovereign: { name: 'Sovereign', role: 'Flagship fighter', cost: 450000, alloy: 8180, cores: 80, hull: 420, speed: 148, turn: 2.6, gun: 15, rate: 11, missiles: 22, stealth: 0.25 },
};
// Every ship flies with two guns: one for fighters, one for structures. Numbers multiply the ship's own gun and rate.
export const GUNS = {
  rotary: { slot: 'air', name: 'Rotary cannon', use: 'Steady fire', rate: 1, dmg: 1, speed: 860, air: 1, ground: 0.1, color: '#ffc46a', size: [1, 1], cost: { credits: 0 } },
  pulse: { slot: 'air', name: 'Pulse laser', use: 'Fast and light, nearly no lead', rate: 2, dmg: 0.56, speed: 1700, air: 1.1, ground: 0.06, color: '#5fe0ff', size: [0.8, 1.5], cost: { credits: 9000, alloy: 160, cores: 2 } },
  rail: { slot: 'air', name: 'Rail lance', use: 'One heavy shot, goes through', rate: 0.13, dmg: 9.4, speed: 2600, air: 1.1, ground: 0.2, pierce: true, color: '#bcd6ff', size: [1.7, 4.5], cost: { credits: 22000, alloy: 400, cores: 6 } },
  breaker: { slot: 'ground', name: 'Breaker cannon', use: 'Slow shells that crack buildings', rate: 0.13, dmg: 15, speed: 430, air: 0.4, ground: 1, splash: 44, shell: 1, color: '#ff9a3c', size: [2.6, 0.55], cost: { credits: 0 } },
  siege: { slot: 'ground', name: 'Siege howitzer', use: 'Very slow, one heavy blast', rate: 0.05, dmg: 40, speed: 360, air: 0.2, ground: 1, splash: 62, shell: 1.7, color: '#ff6a2c', size: [4.2, 0.6], cost: { credits: 26000, alloy: 470, cores: 7 } },
};
export const UPGRADES = { gun: { name: 'Cannons' }, missile: { name: 'Missiles' }, hull: { name: 'Armor' }, engine: { name: 'Engines' }, flare: { name: 'Flares' } };
export const MAX_LEVEL = 5;
export const upgradeCost = l => ({ credits: Math.round(450 * Math.pow(l + 1, 1.8) / 10) * 10, alloy: [9, 28, 60, 100, 150][l] ?? 150, cores: l >= 2 ? l - 1 : 0 });
export const MOTHER = { drones: { name: 'Salvage drones', desc: '+15% loot per mark' }, battery: { name: 'Orbital battery', desc: '+25% airstrike damage per mark, a second strike at mark 4' }, command: { name: 'Command deck', desc: 'Support returns 8% faster per mark, extra backup every second mark' } };
export const motherCost = l => ({ credits: 1400 * (l + 1), alloy: 30 * (l + 1), cores: l + 1 });
// uses per mission and seconds between uses
export const SUPPORT = { strike: { name: 'Airstrike', uses: 1, cd: 75, key: '1' }, wing: { name: 'Backup', uses: 1, cd: 70, key: '2' }, repair: { name: 'Repair', uses: 5, cd: 25, key: '3' }, rearm: { name: 'Rearm', uses: 2, cd: 25, key: '4' } };
// A shield is bought before a sortie, soaks up this share of the hull, and is gone once it breaks.
export const SHIELD = .6, shieldCost = p => Math.round((250 + 420 * (p.level ?? 1)) / 50) * 50;

export function shipStats(id, up = {}) {
  const b = SHIPS[id], u = k => up[k] || 0, hull = Math.round(b.hull * (1 + 0.14 * u('hull')));
  return { hull, shield: Math.round(hull * SHIELD), speed: b.speed * (1 + 0.04 * u('engine')), turn: b.turn * (1 + 0.04 * u('engine')), missiles: b.missiles + u('missile'), missileDmg: 95 * (1 + 0.12 * u('missile')), flares: u('flare') ? 1 + u('flare') : 0, stealth: b.stealth };
}
export const gunStats = (id, up = {}, key = 'rotary') => ({ gun: SHIPS[id].gun * GUNS[key].dmg * (1 + 0.12 * (up.gun || 0)), rate: SHIPS[id].rate * GUNS[key].rate });
// How much of a target one hit from your guns may take. The gun you are expected to have grows with the world; well past it, hits get heavier until one is enough.
export const hitCap = (id, up, level) => { const over = SHIPS[id].gun * (1 + .12 * (up?.gun || 0)) / (5.5 + 2.4 * level); return over < 1.6 ? .52 : Math.min(1.2, .52 + (over - 1.6) * .8); };
export const rating = (id, up = {}, mother = {}) => Math.round(100 + Object.values(up).reduce((a, b) => a + b, 0) * 10 + SHIPS[id].cost / 1500 + Object.values(mother).reduce((a, b) => a + b, 0) * 4);

/* ---------- campaign ---------- */
const S = 'scout', F = 'fighter', A = 'ace', D = 'swarm', L = 'lancer', G = 'gunship', B = 'bomber', W = (id, x) => ({ ...LOOKS[id], ...x });
const base = (gens, turrets, sams, depots) => ({ gens, turrets, sams, depots });
// Mission kinds: strike (base only), raid (base + fighters), dogfight, space (carrier nearby, can land), boss. at = [latitude, longitude] of the site marker.
export const PLANETS = [
  W('pluto', { sub: 'Edge of the system', level: 0, note: 'Dim sun, thin ice. Barely watched.', missions: [
    { name: 'White Vault', kind: 'strike', at: [20, -26], base: base(2, 4, 0, 4), brief: "A fuel depot under the ice. Forty people and two old radars." },
    { name: 'Long Dark', kind: 'raid', at: [-24, 24], waves: [[S, S], [S, F]], base: base(2, 4, 1, 5), brief: "The airstrip their patrols fly from. Without it, nobody out here can report us." } ] }),
  W('triton', { sub: 'Moon of Neptune', level: .4, moon: { host: 'neptune', off: [5.4, .8, 1.2] }, note: 'Geysers throw ice kilometres high.', missions: [
    { name: 'Blue Watch', kind: 'dogfight', at: [28, 16], waves: [[S, S, F], [S, F, F]], brief: 'Scouts are sweeping the belt for us. Shoot them down, then follow their courier home.' },
    { name: 'Ice Shelf', kind: 'raid', at: [-18, -28], waves: [[S, F, F]], base: base(2, 5, 1, 5), brief: 'The antenna field that listens to the outer system.' } ] }),
  W('neptune', { sub: 'Ice giant', level: .8, note: 'Supersonic wind and no ground. Stay above the clouds.', missions: [
    { name: 'Dark Spot', kind: 'dogfight', at: [26, -20], waves: [[S, F, F], [F, F, F]], brief: "Their patrols have pulled back into the storm. One ship in there runs the lot. Find it." },
    { name: 'Storm Anchor', kind: 'raid', at: [-14, 26], waves: [[F, F]], base: base(3, 6, 1, 6), brief: 'A fuel city hanging over the storm. They are building something in it. Take that first, then the city.' } ] }),
  W('miranda', { sub: 'Moon of Uranus', level: 1.1, moon: { host: 'uranus', off: [5.2, 1, 1.6] }, note: 'The tallest cliffs anywhere. Fly between them.', missions: [
    { name: 'Broken Cliffs', kind: 'strike', at: [22, 24], base: base(3, 6, 1, 5), brief: "Guns dug into the canyon walls, covering each other." },
    { name: 'Gravewing', kind: 'boss', at: [-24, -18], waves: [[S, F], [F, F]], brief: 'The ace who hunted our pilots over Earth. He nests here.' } ] }),
  W('uranus', { sub: 'Ice giant', level: 1.4, note: 'Pale, silent and very cold.', missions: [
    { name: 'Halo', kind: 'space', at: [38, 10], waves: [[F, F, F], [A, F]], brief: 'A supply ship is hiding in the rings. Clear its escort and take it whole.' },
    { name: 'Glass Harbour', kind: 'raid', at: [-16, -24], waves: [[F, F, S]], base: base(3, 6, 2, 6), brief: 'A shipyard floating in the haze. Two of our own frigates are locked up inside.' } ] }),
  W('enceladus', { sub: 'Moon of Saturn', level: 1.7, moon: { host: 'saturn', off: [6.6, 2.2, 3.4] }, note: 'Low gravity over bright ice. You drift further in turns.', missions: [
    { name: 'Under Ice', kind: 'strike', at: [22, -30], base: base(3, 6, 1, 5), brief: 'A depot under the ice shelf. It keeps Saturn supplied.' },
    { name: 'South Pole', kind: 'raid', at: [-24, 28], waves: [[S, F, F], [F, F]], base: base(2, 5, 2, 5), brief: 'Their only fighter strip on Enceladus. Take it and Saturn stops hearing us.' } ] }),
  W('titan', { sub: 'Moon of Saturn', level: 1.9, moon: { host: 'saturn', off: [-6.4, .4, 5.6] }, note: 'Heavy haze. Trust your radar.', missions: [
    { name: 'Into the Haze', kind: 'dogfight', at: [30, 12], waves: [[F, F, F]], brief: 'Patrols own the upper haze. Go in underneath it and stay off their screens.' },
    { name: 'Methane Works', kind: 'raid', at: [-12, -36], waves: [[F, F]], base: base(3, 6, 2, 6), brief: 'Every enemy tanker past Jupiter fuels here. So does the new engine they are testing. We want it.' },
    { name: 'Four Aces', kind: 'dogfight', side: true, at: [6, 52], waves: [[A, A], [A, A]], brief: "Four of their best pilots are training over the dunes. You don't have to do this one." } ] }),
  W('saturn', { sub: 'Gas giant', level: 2.2, note: 'The rings fill half the sky.', missions: [
    { name: 'Ring Fire', kind: 'space', at: [40, -20], boss: 'dread', tier: 1, waves: [[F, F, F], [A, F, F]], brief: 'A mothership is hiding in the rings. Take it apart before we drop.' },
    { name: 'The Crown', kind: 'raid', at: [-10, 22], waves: [[F, F, F], [A, F]], base: base(4, 7, 2, 8), brief: 'The largest cloud city they have. It feeds three fleets.' } ] }),
  W('io', { sub: 'Moon of Jupiter', level: 2.5, moon: { host: 'jupiter', off: [-6.8, .8, 3.4] }, note: 'Volcanic. Ash and embers everywhere.', missions: [
    { name: 'Furnace', kind: 'strike', at: [18, 20], base: base(3, 7, 2, 6), brief: "A smelter on a lava field. It makes the best hull alloy there is." },
    { name: 'Sulfur Pit', kind: 'raid', at: [-26, -22], waves: [[F, F, S], [A, F]], base: base(3, 6, 2, 6), brief: "The garrison commander still flies every day. Expect to meet them." },
    { name: 'Amber', kind: 'dogfight', at: [6, 44], brief: "Amber Squadron took the far side while you took the furnace. Nobody has heard from them since." } ] }),
  W('europa', { sub: 'Moon of Jupiter', level: 2.7, moon: { host: 'jupiter', off: [7, -.4, 3.6] }, note: 'Sharp ice ridges. Watch your altitude.', missions: [
    { name: 'Thin Ice', kind: 'dogfight', at: [34, -18], waves: [[F, F, F], [A, F, F]], brief: 'Break the air wing that guards the cracks. Their commander will run for it.' },
    { name: 'Cold Storage', kind: 'raid', at: [2, 36], waves: [[F, F, F]], base: base(4, 7, 2, 8), brief: 'Stolen reactor cores, kept cold. We want them back.' },
    { name: 'Deep Strike', kind: 'strike', side: true, at: [-8, -50], base: base(5, 12, 5, 12), brief: "The most heavily defended vault outside Mars. Worth a fortune, if you come back." } ] }),
  W('jupiter', { sub: 'Gas giant', level: 3.1, note: 'A storm older than our maps of it.', missions: [
    { name: 'The Wall', kind: 'space', at: [40, 24], boss: 'dread', tier: 1, waves: [[F, F]], brief: 'One of the motherships from Earth holds this orbit. Now it is alone.' },
    { name: 'Red Eye', kind: 'raid', at: [-22, 14], waves: [[F, F, F], [A, F, F]], base: base(4, 8, 2, 8), brief: 'A command city built on the edge of the great storm. Cut its power and its guns go with it.' },
    { name: 'Leviathan', kind: 'boss', at: [4, -34], boss: 'fortress', tier: 1, waves: [[F, F]], brief: 'A flying fortress is coming up through the storm to meet us.' } ] }),
  W('mercury', { sub: 'Closest to the sun', level: 3.4, note: 'Blinding light and burning rock.', missions: [
    { name: 'Sunforge', kind: 'strike', at: [20, -20], base: base(4, 8, 2, 7), brief: "A shipyard behind the sun. With Io's alloy, it can build us a real fleet." },
    { name: 'Terminator Line', kind: 'raid', at: [-22, 22], waves: [[F, F, F], [A, F]], base: base(3, 7, 2, 6), brief: 'The garrison lives on the line between day and night.' } ] }),
  W('venus', { sub: 'Inner system', level: 3.7, note: 'Thick clouds and lightning.', missions: [
    { name: 'Sunside', kind: 'space', at: [42, -8], waves: [[F, F, F], [A, A]], brief: 'Escort the carrier into orbit. They will throw everything at it.', defend: true },
    { name: 'Pressure Drop', kind: 'strike', at: [24, 26], base: base(3, 8, 3, 6), brief: 'The cloud relay that watches every ship near Earth.' },
    { name: 'Stormchasers', kind: 'dogfight', at: [-4, -30], waves: [[F, F, F], [A, F, F], [A, A]], brief: "Their pilots train inside the storm. The one who trains them never comes out." },
    { name: 'Acid Test', kind: 'raid', at: [-32, 20], waves: [[F, F, F], [A, F, F]], base: base(4, 8, 3, 7), brief: 'Put the citadel in the dark, take it, and the road to Earth is open.' } ] }),
  W('luna', { sub: 'Moon of Earth', level: 4.1, moon: { host: 'earth', off: [4.6, .8, 1.4] }, note: 'No atmosphere. Home is hanging in the sky.', missions: [
    { name: 'Quiet Guns', kind: 'strike', at: [22, 18], base: base(4, 10, 3, 6), brief: "These guns are aimed at Earth's cities. Cut their power, then take them out." },
    { name: 'Tranquility', kind: 'raid', at: [-20, -24], waves: [[F, F, F], [A, A, F]], base: base(4, 9, 3, 7), brief: "The last base between us and Earth. Its commander will try to leave." } ] }),
  W('earth', { sub: 'Home', level: 4.6, note: 'Smoke over the cities. Hold on, we are coming.', missions: [
    { name: 'Homecoming', kind: 'space', boss: 'dread', tier: 1, with: ['ward'], at: [36, 10], waves: [[F, F, F], [A, A, F], [A, A, A]], brief: "The orbit we ran from. Clear it." },
    { name: 'Occupied Coast', kind: 'raid', at: [4, -32], waves: [[A, F, F], [A, A, F]], base: base(5, 10, 4, 8), brief: 'Free the coast. Five transports will leave with whoever is still in the city. You cannot cover all of them.' },
    { name: 'Last Light', kind: 'boss', at: [-28, 26], boss: 'fortress', tier: 2, waves: [[A, F, F], [A, A]], brief: 'The Jailer, their garrison ship, is parked over the city you tried to save. Bring it down.' } ] }),
  W('phobos', { sub: 'Moon of Mars', level: 5, moon: { host: 'mars', off: [3.3, .9, 1.6] }, note: 'Low gravity. The bases are dug into craters.', missions: [
    { name: 'Dug In', kind: 'strike', at: [26, -20], base: base(3, 8, 3, 6), brief: 'The outer guns cover the way down to the reactor. A courier knows the way past them.' },
    { name: 'Reactor Deep', kind: 'raid', at: [-18, 24], collapse: true, waves: [[F, F, F], [A, F]], base: base(4, 8, 2, 6), brief: 'They wired the moon’s core as a power plant. If it goes, all of Phobos goes.' } ] }),
  W('deimos', { sub: 'Moon of Mars', level: 5, moon: { host: 'mars', off: [-3.6, -.4, 3] }, note: 'Low gravity. Fighters launch from the crater floor.', missions: [
    { name: 'Quiet Rock', kind: 'raid', at: [14, 20], waves: [[F, F, F], [A, F]], base: base(3, 7, 3, 6), brief: "The listening post that kept finding our fleet. Get to it without being heard." },
    { name: 'Orbital Yard', kind: 'space', boss: 'dread', tier: 2, with: ['hive'], at: [-24, -24], waves: [[F, F, F], [F, F, A], [A, A]], brief: 'A fight above the shipyard where they build motherships.' } ] }),
  W('mars', { sub: 'Enemy headquarters', level: 5.6, note: 'Dust storms push you around and cut visibility.', missions: [
    { name: 'Blockade', kind: 'space', fleet: true, at: [38, 0], boss: 'dread', tier: 2, with: ['ward', 'hive'], waves: [[F, F, F]], brief: "Everything we've built since Mercury, against everything they have left." },
    { name: 'Foundry Row', kind: 'raid', at: [10, -34], waves: [[F, F, F], [A, F, F]], base: base(4, 9, 3, 8), brief: "The factories where they build their fighters. The next one is still on the stand. Bring it back." },
    { name: 'Hammer of Olympus', kind: 'raid', at: [-6, 36], waves: [[A, F, F], [A, A, F]], base: base(5, 9, 3, 7), brief: "The last defences before the capital. Turn the lights off on your way in." },
    { name: 'Tyrant', kind: 'boss', fleet: true, at: [-32, -6], boss: 'fortress', tier: 3, waves: [[F, F, F], [A, A]], brief: 'Marshal Dray. The hole the Halberd left in his ship is still there.' },
    { name: 'Black Squadron', kind: 'dogfight', side: true, at: [26, 54], waves: [[A, A, A], [A, A, A, A]], brief: 'Their best seven pilots, all at once.' } ] }),
];
// Every world ends with its own ace aircraft. arch is the airframe, moves are the attacks it knows.
export const BOSSES = {
  pluto: { name: 'HOLLOW', arch: 'ghost', c: ['#8d9aa3', '#39424a', '#9fe0ff'], moves: ['dash'], in: "You're a long way off the shipping lane. Turn round." },
  triton: { name: 'RIME', arch: 'lancer', c: ['#7d8f98', '#2c3a42', '#6fe8ff'], moves: ['sniper', 'barrage'], in: 'I had your heat before you cleared the clouds.', out: "I led you too far." },
  neptune: { name: 'UNDERTOW', arch: 'manta', c: ['#2a4a7a', '#152238', '#5ab8ff'], moves: ['storm', 'mines'], in: "I've flown this wind for ten years. You've had, what, a minute?", out: 'Losing lift.' },
  miranda: { name: 'GRAVEWING', arch: 'raven', c: ['#2a2a30', '#141418', '#ff3a5a'], moves: ['blink', 'barrage'], in: 'I saw your carrier over Earth. I thought it burned.' },
  uranus: { name: 'PALE HALO', arch: 'halo', c: ['#b8d4d4', '#5a7678', '#a8fff4'], moves: ['ring', 'beam', 'mines'], hp: 1.35, in: "This yard is closed. You're not on the list." },
  enceladus: { name: 'SPLINTER', arch: 'hornet', c: ['#c4ced4', '#5a6870', '#4ad0ff'], moves: ['barrage', 'dash'], in: "Low gravity makes people sloppy. It's made you slow." },
  titan: { name: 'SMOG', arch: 'whale', c: ['#6a5230', '#33281a', '#ffb03a'], moves: ['mines', 'swarm'], in: "You can't see a thing out here. I can." },
  saturn: { name: 'REGENT', arch: 'halo', c: ['#8a7446', '#3d3220', '#ffd97a'], moves: ['ring', 'beam'], in: "Three fleets eat because of this city. I'm not letting you have it.", out: 'Somebody tell Dray.' },
  io: { name: 'CINDER', arch: 'spider', c: ['#4a2a20', '#1c1210', '#ff6a1a'], moves: ['beam', 'shells'], in: "Ash gets in the intakes. Give it five minutes, you'll hear it.", out: 'There goes the engine.' },
  europa: { name: 'FRACTURE', arch: 'lancer', c: ['#8aa0b0', '#35444f', '#ff8a5a'], moves: ['sniper', 'blink'], in: "That cracking you hear is the ice. It won't hold much longer." },
  jupiter: { name: 'STORMCALLER', arch: 'manta', c: ['#8a4a2a', '#3a2018', '#ffd25a'], moves: ['storm', 'ring'], in: "You flew that into this? Who signs off on you?" },
  mercury: { name: 'CORONA', arch: 'hornet', c: ['#a8783a', '#3a2a1a', '#fff0a0'], moves: ['beam', 'barrage'], in: "Everyone puts the sun at their back. So that's where I look." },
  venus: { name: 'VITRIOL', arch: 'whale', c: ['#8a7a30', '#3c3618', '#d8ff4a'], moves: ['shells', 'swarm', 'storm'], in: "That smell is your seals going." },
  luna: { name: 'TIDEBREAKER', arch: 'spider', c: ['#7a7c80', '#2c2e32', '#ff4a3a'], moves: ['beam', 'sniper'], in: "You can see your coast from here. It's further than it looks.", out: 'You were late again.' },
  earth: { name: 'USURPER', arch: 'crown', c: ['#6a1a1a', '#1c1012', '#ffb03a'], moves: ['dash', 'ring', 'barrage'], in: "It took me months to get this city quiet. I'm not giving it back." },
  phobos: { name: 'FEAR', arch: 'raven', c: ['#1c1c22', '#0e0e12', '#b44aff'], moves: ['blink', 'mines'], in: "There were three of you a second ago." },
  deimos: { name: 'TERROR', arch: 'scythe', c: ['#2a1c34', '#120e18', '#ff4ae0'], moves: ['blink', 'dash', 'sniper'], in: "I knew your engine before I knew your name." },
  mars: { name: 'WARLORD', arch: 'warlord', c: ['#7a2418', '#241210', '#ff5a1a'], moves: ['beam', 'barrage', 'ring', 'swarm'], in: "Everything we've got left. All of it.", out: "Not yet!" },
};
for (const id in BOSSES) BOSSES[id].id = id;

/* What each mission is made of. Stages run in order; jam puts jammers in the field that cut off airstrikes and backup. */
const DO = {
  pluto: [['gens', 'core'], ['waves', 'convoy', 'ace']], triton: [['waves', 'tail'], ['uplink', 'core', 'ace']], neptune: [['waves', 'hunt'], ['steal', 'core', 'ace', 1]], miranda: [['silos', 'core'], ['waves', 'ace']],
  uranus: [['waves', 'board'], ['gens', 'escort', 'ace']], enceladus: [['convoy', 'gens', 'core'], ['waves', 'core', 'ace', 1]], titan: [['silent', 'ambush'], ['gens', 'steal', 'ace', 1], ['waves']], saturn: [['waves', 'capital'], ['uplink', 'gens', 'core', 'ace', 2]],
  io: [['silos', 'gens', 'core'], ['waves', 'convoy', 'core', 'ace', 1], ['search', 'pickup']], europa: [['waves', 'chase'], ['gens', 'uplink', 'escort', 'ace', 1], ['gens', 'silos', 'core', 3]], jupiter: [['capital'], ['blackout', 'gens', 'core', 'ace', 2], ['waves', 'capital']], mercury: [['gens', 'core', 'ambush', 1], ['waves', 'convoy', 'uplink', 'ace']],
  venus: [['waves', 'platforms'], ['uplink', 'silos', 'core', 2], ['waves', 'hunt'], ['blackout', 'core', 'ace', 2]], luna: [['blackout', 'silos', 'core', 2], ['waves', 'chase', 'core', 'ace', 1]], earth: [['waves', 'capital'], ['harbour', 'gens', 'evac', 'core', 'ace', 2], ['waves', 'capital']], phobos: [['tail', 'silos', 'core', 1], ['gens', 'core', 'ace', 2]],
  deimos: [['silent', 'uplink', 'core', 'ace', 1], ['waves', 'platforms', 'capital']], mars: [['waves', 'capital'], ['convoy', 'steal', 'core', 3], ['blackout', 'gens', 'core', 'ace', 3], ['waves', 'capital'], ['waves', 'ambush']],
};
// The fight on the way in. No world lets you reach its sky for free.
const IN = {
  pluto: ['Belt Runners', ['waves', 'freighters'], [[S, S], [S, D, D, D]], 'Smugglers feed Pluto through the rocks. Cut them off.', { mines: 14 }], triton: ['Kite', ['waves', 'cover'], [[S, F]], "One of our frigates has lost its engines, right under Triton's guns."], neptune: ['Picket Line', ['platforms', 'waves'], [[F, F], [D, D, D, D, F]], 'Gun platforms stand between Triton and Neptune.', { jam: 1 }],
  miranda: ['Shepherds', ['waves', 'platforms'], [[S, F, F], [L, F]], 'They herd rocks into our path. Some of the rocks shoot.', { mines: 18 }], enceladus: ['Plume Run', ['ambush', 'cover'], [[F, F]], "Sabre's sister ship is stuck in the plumes with dead engines. They know it, too."], titan: ['Tanker Lane', ['freighters', 'waves'], [[F, F, L], [G, F]], 'Every one of those tankers is a week of war.'],
  io: ['Flux Tube', ['waves', 'platforms', 'ambush'], [[F, L, F], [G, F, F]], 'Jupiter’s field scrambles our radio. Theirs too, we hope.', { jam: 1 }], europa: ['The Shallows', ['platforms', 'cover'], [[F, F, L]], 'Gun platforms over the ice, and one of our own frigates caught between them.', { mines: 20 }], mercury: ['Solar Shadow', ['waves', 'board'], [[F, F, L], [B, F, F]], 'A supply ship is crossing in front of the sun. We need what it carries, so leave it in one piece.'],
  luna: ['High Orbit', ['waves', 'platforms', 'capital'], [[A, F, L], [G, F, F, F]], 'A mothership and the ring of guns that used to be ours.', { boss: 'dread', tier: 1, with: ['hive'] }], phobos: ['Ship Graveyard', ['ambush', 'platforms', 'waves'], [[A, L, L], [G, G, F, F]], 'Everything Mars ever shot down drifts here. Some of it is still armed.', { mines: 26 }],
};
for (const p of PLANETS) {
  p.missions.forEach((m, i) => { const a = [...DO[p.id][i]], j = typeof a.at(-1) === 'number' ? a.pop() : 0; m.acts = a; if (j) m.jam = j; if (a.includes('ace')) m.ace = p.id; if (a.includes('waves') && !m.waves) m.waves = [[S, F]]; });
  const q = IN[p.id]; if (q) p.missions.unshift({ name: q[0], kind: 'space', at: [47, 3], acts: q[1], waves: q[2], brief: q[3], ...q[4] });
}
{ // later worlds send the heavier types too
  const swap = (id, i, w) => { PLANETS.find(p => p.id === id).missions[i].waves = w; }; swap('titan', 2, [[F, G], [L, F, F]]); swap('saturn', 0, [[F, F, L], [G, F, F], [A, F]]); swap('saturn', 1, [[F, L, F], [A, G]]); swap('io', 2, [[F, F, L], [A, G]]); swap('europa', 2, [[F, F, L], [G, B]]); swap('jupiter', 1, [[F, L, F], [A, G, F]]); swap('venus', 2, [[F, L, F], [A, F, F], [A, G, D, D, D]]); swap('earth', 1, [[A, F, L], [A, G, B, F]]); swap('mars', 1, [[A, L, F], [G, G, F, F]]);
}
export const BELT = { id: 'belt', name: 'Kuiper Belt', belt: true, colors: ['#3a3632', '#6a6058', '#a0948a'], sky: ['#04060a', '#101820', '#4a6a80'] };
export const DEFEND = { name: 'Carrier under attack', kind: 'space', defend: true, acts: ['waves', 'ambush'], waves: [[F, F, S], [F, F, F], [A, F]], brief: 'They found us. Protect the carrier.' };
// The opening, played in four parts. Scripts for each are in patrol.js and chapters.js.
export const CHAPTERS = [
  { name: 'Morning patrol', kind: 'space', chapter: 1, at: 'neptune', acts: ['formation', 'paint', 'range', 'recover'], brief: 'Neptune, before the war' },
  { name: 'Homebound', kind: 'space', chapter: 2, acts: ['homebound'], waves: [[S, S, S], [S, F, F]], brief: 'Earth orbit' },
  { name: 'Skyfall', kind: 'dogfight', chapter: 3, city: true, acts: ['coast', 'lifters', 'wedge', 'skies', 'lastlift'], waves: [[S, F], [F, F, S]], brief: 'Earth, the coast' },
  { name: 'Exodus', kind: 'space', chapter: 4, acts: ['exodus', 'tyrant', 'aboard'], waves: [[F, F, F]], brief: 'Leaving Earth' },
];
// Each stage opens when every world in the stage before it is free, so moons always come before their planet.
export const STAGES = [['pluto'], ['triton'], ['neptune'], ['miranda'], ['uranus'], ['enceladus', 'titan'], ['saturn'], ['io', 'europa'], ['jupiter'], ['mercury'], ['venus'], ['luna'], ['earth'], ['phobos', 'deimos'], ['mars']];
// A new solar system is one more entry here plus its worlds above.
export const SYSTEMS = [{ id: 'sol', name: 'Sol', worlds: PLANETS.map(p => p.id) }];
export const HOME = 'earth', BASE_NAME = 'Bastion Station';
export const KIND = { strike: 'Base strike', raid: 'Full raid', dogfight: 'Dogfight', space: 'Space battle', boss: 'Boss' };
export const recommended = (p, m) => Math.round(100 + p.level * 27 + (m.kind === 'boss' ? 16 : 0) + (m.side ? 70 : 0));
// Pay for finishing. It climbs steeply with the world, and bosses and optional missions pay the most.
export const reward = (p, m) => Math.round(1.6 * (420 + 330 * Math.pow(p.level ?? 1, 1.35)) * ({ strike: 1, dogfight: .85, raid: 1.4, space: 1.25, boss: 2 }[m.kind] || 1) * (m.boss === 'dread' ? 1.6 : 1) * (1 + .3 * (m.with?.length || 0)) * (m.side ? 2.6 : 1) / 10) * 10;

export const ENEMY = {
  swarm: { hp: 22, speed: 122, turn: 1.7, dmg: 4, spread: 0.035, evade: 0.2, loot: [18, 0], label: 'DRONE' },
  lancer: { hp: 95, speed: 92, turn: 1.1, dmg: 30, spread: 0, evade: 0.6, loot: [130, 4], label: 'LANCER', sniper: true },
  gunship: { hp: 330, speed: 74, turn: .8, dmg: 9, spread: 0.022, evade: 0.05, loot: [210, 8], label: 'GUNSHIP', missiles: true, volley: 4, heavy: true },
  bomber: { hp: 300, speed: 82, turn: .7, dmg: 8, spread: 0.03, evade: 0.05, loot: [190, 7], label: 'BOMBER', bombs: true, heavy: true },
  scout: { hp: 46, speed: 96, turn: 1.05, dmg: 8, spread: 0.026, evade: 0.45, loot: [40, 1], label: 'SCOUT' },
  fighter: { hp: 74, speed: 108, turn: 1.35, dmg: 11, spread: 0.018, evade: 0.7, loot: [70, 2], label: 'FIGHTER' },
  ace: { hp: 200, speed: 126, turn: 1.7, dmg: 12, spread: 0.012, evade: 0.95, loot: [280, 8, 1], label: 'ACE', missiles: true, seeker: true, flares: 2 },
  boss: { hp: 1400, speed: 132, turn: 1.55, dmg: 11, spread: 0.014, evade: 0.35, loot: [1300, 35, 4], label: 'BOSS', missiles: true, seeker: true, flares: 3, boss: true },
  wing: { hp: 260, speed: 124, turn: 1.7, dmg: 7, spread: 0.02, evade: 0.5, loot: [0, 0], label: 'ALLY' },
};
export const GROUND = {
  turret: { hp: 170, r: 11, loot: [55, 3], label: 'TURRET' }, sam: { hp: 150, r: 11, loot: [80, 4], label: 'SAM' }, gen: { hp: 390, r: 16, loot: [140, 8], label: 'SHIELD GEN' },
  depot: { hp: 130, r: 14, loot: [115, 10], label: 'DEPOT' }, core: { hp: 1250, r: 30, loot: [600, 20, 2], label: 'CORE' },
  node: { hp: 300, r: 15, loot: [140, 8], label: 'SHIELD NODE' }, reactor: { hp: 1900, r: 24, loot: [1600, 45, 6], label: 'REACTOR' }, section: { hp: 420, r: 18, loot: [160, 10], label: 'HULL SECTION' }, flak: { hp: 190, r: 12, loot: [60, 3], label: 'GUN' },
  silo: { hp: 440, r: 20, loot: [260, 10], label: 'MISSILE SILO' }, truck: { hp: 150, r: 12, loot: [120, 6], label: 'CONVOY' }, radar: { hp: 380, r: 20, loot: [180, 8], label: 'JAMMER' }, engine: { hp: 420, r: 16, loot: [180, 8], label: 'ENGINE' }, freighter: { hp: 900, r: 34, loot: [420, 18, 1], label: 'FREIGHTER' }, arm: { hp: 150, r: 24, loot: [90, 5], label: 'POWER ARM' }, platform: { hp: 1000, r: 44, loot: [380, 14, 1], label: 'PLATFORM' }, post: { hp: 210, r: 18, loot: [90, 4], label: 'SENSOR POST' }, power: { hp: 460, r: 20, loot: [200, 9], label: 'POWER STATION' }, mine: { hp: 12, r: 7, loot: [6, 0], label: 'MINE' },
};
// The waves a mission really sends: fighter battles always end on a harder one that grows with the world.
export const wavesOf = (p, m) => { const w = [...(m.waves || [])], l = p.level ?? 1; if ((m.kind === 'dogfight' || (m.kind === 'space' && !m.boss)) && !m.chapter && !m.side && l > .3) w.push(l < 1.5 ? [F, F, D, D] : l < 3 ? [A, F, L] : [A, A, F, L]); return w; };

/* ---------- grades: finishing is a D, each bonus objective lifts it one tier ---------- */
export const GRADES = ['D', 'C', 'B', 'A', 'S'], GRADE_PAY = [.75, 1, 1.25, 1.55, 2];
export const parOf = (p, m) => { const l = p.level ?? 1, w = wavesOf(p, m).length; return Math.round((({ strike: 150, dogfight: 45, raid: 170, space: 60, boss: 130 }[m.kind] || 120) + w * 28 + (m.boss && m.kind === 'space' ? 90 : 0) + (m.base ? m.base.gens * 12 : 0) + ((m.acts?.length || 1) - 1) * 38 + (m.acts || []).filter(a => ['hunt', 'silent', 'tail', 'board', 'chase', 'evac', 'steal'].includes(a)).length * 60 + l * 12) / 10) * 10; };
export const bonusOf = (p, m) => { const n = wavesOf(p, m).flat().length, t = parOf(p, m), need = Math.max(2, Math.ceil(n * .6)); return [
  { id: 'time', t: `Finish in ${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`, n: t }, { id: 'hull', t: 'End with half your hull' }, { id: 'clean', t: 'Never crash' },
  m.base ? { id: 'depots', t: `Destroy all ${m.base.depots} depots` } : m.defend ? { id: 'carrier', t: 'Keep the carrier above 60%' } : { id: 'own', t: `Destroy ${need} targets yourself`, n: need } ]; };

// Shown while a mission loads. Nothing here is repeated in the mission itself.
export const TIPS = ['Every kill patches your hull. Running away does not.', 'When a boss locks its line, the line turns white. Move then, not before.', 'Your first gun barely scratches concrete. Switch guns.', 'Orange missiles lose you if you roll. Violet ones do not.', 'Violet missiles chase heat. Flares are hotter than you are.', 'Missiles cannot turn around a building. You can.', 'Missiles lose you inside a cloud, and gunners shoot wide. You lose your own lock too.', 'Shells drop slowly. Fire them at things that cannot dodge.', 'Braking tightens your turn. Boosting widens it.', 'Hitting the ground at speed will probably kill you.', 'Hold the airstrike button and keep your nose on a target until it locks. Then get out of the way.', 'Depots are never required. They are always worth it.', 'Backup stays for a minute. Call it when it is going badly, not when it is over.', 'A shield bought before the sortie breaks once and is gone.', 'Trenches hide you from most turrets.', 'Aces carry flares too. Make them waste those first.', 'Shield generators sit in the open squares between buildings.', 'In orbit, fly to the yellow marker behind the carrier to land and refit.', 'Upgrading the ship you know beats saving for one you do not.', 'Optional missions pay more than double, and they mean it.', 'A mothership’s guns cover its sides best. Try above.', 'When the beam starts to glow, cross it. Do not run from it.', 'Flip when someone is on your tail.', 'Hit a boss hard and fast and it staggers. That is your moment.', 'Find the jammer and your fleet can hear you again.', 'A lancer’s red line follows you, then stops. Move when it stops.', 'Reinforcements keep coming until the job is done. Do not wait for quiet.', 'Mines go off when you get close. Shoot them from far away.'];

/* ---------- story: [speaker, line] ---------- */
export { STORY, SHOT, NAMES, LOGS } from './story.js';


// Difficulty. hit: damage you take [first world, last worlds], hp: enemy health, wait: pause between attacks, crowd: how many fewer press the attack at once.
// aim: how wide they shoot, read: how well they follow a turn, keen: turning and dodging, msl: missile speed and turning, heat: how relentless bosses are, mend: hull back from kills, kits: repair drones.
export const DIFF = [
  { name: 'Easy', hit: [.28, .42], hp: .7, wait: 2, crowd: 2, boss: .7, guard: .75, aim: 1.7, read: 0, keen: .85, msl: .88, heat: -.35, mend: 1.6, kits: 6 },
  { name: 'Normal', hit: [.5, .72], hp: .9, wait: 1.35, crowd: 1, boss: 1.05, guard: 1, aim: 1.2, read: .35, keen: 1, msl: 1, heat: 0, mend: 1, kits: 4 },
  { name: 'Hard', hit: [1.15, 1.3], hp: 1.1, wait: .8, crowd: -1, boss: 1.6, guard: 1.35, aim: .75, read: .85, keen: 1.14, msl: 1.14, heat: .3, mend: .5, kits: 3 },
];
