// Every ship in the fleet by name: who commands it and how it came to be here. Ships keep the order they joined in.
import { STAGES } from './data.js';
import { save, liberated, world, GAIN } from './save.js';
const FROM = { start: ['Harrow', 'Kite', 'Tern'], uranus: ['Quarrel', 'Sabre'], titan: ['Ferrier', 'Cooper'], io: ['Bellows', 'Crucible'], europa: ['Floe'], mercury: ['Oduya', 'Kestrel Bay', 'Nine Day'], venus: ['Squall'], luna: ['Tycho'], earth: ['Dover'], phobos: ['Stickney'] };
export const CREW = {
  Kite: ['Captain Imre Dahl', 58, "Left Earth with both engines on fire and a dockyard hose still attached. The hose is on the mess wall."],
  Harrow: ['Captain Wen Castellan', 71, "Took the hits meant for Vanguard's port side the night Earth fell. Forward of frame nine it is mostly patch."],
  Tern: ['Captain Joss Abara', 49, "A weather ship. It got its first gun eleven days before the war, and nobody aboard had fired one."],
  Sabre: ['Captain Ruth Marchetti', 66, "Spent four months locked in the Uranus yard. Still owes the Commander a fuel report."],
  Quarrel: ['Captain Tomas Veld', 62, "Held in the next berth to Sabre. The two crews tapped out card games through the hull and still argue about the score."],
  Ferrier: ['Captain Lena Osei', 54, "Escorted Titan's tankers for whoever was paying. Changed sides with a full load."],
  Cooper: ['Captain Bram Iversen', 57, "Found in pieces in a Titan hangar. The mechanics who had stripped it put it back together, then asked to stay on."],
  Bellows: ['Captain Anneke Ruiz', 63, "An ore hauler with foundry plate on its nose. Slow to turn. Has rammed two ships and won both times."],
  Crucible: ['Captain Hal Drummond', 68, "Built on Io, for Dray. The people who built it left the locks off."],
  Floe: ['Captain Sunniva Berg', 51, "Hid under Europa's ice for ninety days with the reactor off. The crew still keep their coats by the door."],
  Oduya: ['Captain Marcus Thorne', 60, "First hull off the Mercury yard. Named for Halberd's captain, who held the line while the others jumped."],
  'Kestrel Bay': ['Captain Ines Calloway', 64, "Carries the name of the frigate lost over Earth. Calloway was on leave from the first one."],
  'Nine Day': ['Captain Piotr Lund', 47, "Named for how long the yard took to build it. Some of the doors are still coming."],
  Squall: ['Captain Dara Whitlock', 55, "Ran medicine through the Venus storms. There is no paint left on it, and Whitlock won't let anyone add any."],
  Tycho: ['Captain Noor Halloran', 61, "Harbour guard at Luna. Fired on its own docks to keep the enemy off them."],
  Dover: ['Captain Edie Marlowe', 73, "Sat on the seabed off the English coast from the day Earth fell. Came up when it heard our radio."],
  Stickney: ['Captain Rafe Solano', 52, "A Martian patrol ship. The crew voted to join us, thirty to twenty-two. None of the twenty-two asked to leave."],
};
export const CARRIERS = {
  Vanguard: ['Commander Vale', 0, "Your home. Got out from over Earth with three frigates behind it, and has not stopped moving since."],
  Resolute: ['Captain Adaeze Brandt', 0, "Finished in the Mercury yard with the machines still running. The Commander chose the name."],
};
export const CLASS = ['Frigate', 'Lance frigate', 'Tender'];
export function hulls() { // the names flying with us now; one that joins later goes to the back of the line
  const L = [...FROM.start]; for (const w of [...STAGES.flat(), ...Object.keys(GAIN)]) if (FROM[w] && liberated(world(w))) for (const n of FROM[w]) if (!L.includes(n)) L.push(n);
  const old = (save.hulls || []).filter(n => L.includes(n)); return save.hulls = [...old, ...L.filter(n => !old.includes(n))];
}
