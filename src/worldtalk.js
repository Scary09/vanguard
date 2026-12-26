// Conversations that belong to one world and one point in the story.
// B Park, V Vale, M Miller. The other side: X a pilot, Y the pilot leading the flight, C their controller on the ground.
// Each is heard once in a campaign (save.heard), a few per mission, so a story moment never comes round again.
export const WORLD = {
  pluto: [
    ["C Tallow flight, that contact isn't answering. Go and look at it.", "Y Tallow Lead, turning. It'll be a lost freighter."],
    ["B Their fuel gauge is on an open network. I can read it from here.", "V How much?", "B Enough to get everyone home and back again."],
    ["X Lead, that's no freighter. It's got hardpoints.", "Y Weapons free. Call it in."],
    ["M First one since Earth.", "V How are your hands, Sergeant?", "M Steady."],
    ["C I need a type and a number for the report.", "Y Vanguard class. One, and she's launching.", "C Say again the type?"],
    ["V No one leaves here with a radio. If they warn Triton, we're finished."]],
  triton: [
    ["M I keep leaving a gap for him in the formation.", "V Then close it, Sergeant.", "M In a minute."],
    ["C Engine signature's a match. It's the one from Earth.", "Y That ship was listed destroyed.", "C I know what it was listed as."],
    ["B They've recorded everything we've said since Neptune. Four hundred hours.", "V Then burn it."],
    ["X Ice on the intakes. I've got half thrust.", "Y Stay low and stay behind me."],
    ["V Take that array and they're deaf from here to Uranus."],
    ["B Leave the big dish for last. I'm still copying from it."]],
  neptune: [
    ["B Our old range drones are still flying their pattern out there.", "M Leave them be."],
    ["Y They patrolled this sky for years. Don't chase them into the bands.", "X Copy. Holding above."],
    ["M He painted my tail right about here.", "B I remember. It took me two days to clean it off the lens."],
    ["B Crosswind's two thousand kilometres an hour below the deck. Stay out of it."],
    ["V Six years I held this station, and nothing happened.", "M I'd take nothing."],
    ["C Harrow, your drift's getting worse. Come up five hundred.", "X I'm at full rudder. This is as good as it gets."]],
  miranda: [
    ["M If that ace shows, I want him.", "V You'll call it in like anyone else.", "M Yes, Commander."],
    ["C Gravewing's on the deck in ten minutes. Hold them until then.", "Y Ten. Understood."],
    ["V Nine of our pilots went down to one aircraft over Earth. This is where it's kept."],
    ["M There's wings bolted up on that hangar wall. Those are ours.", "V I've seen them. Eyes front."],
    ["X I've lost Harrow Four in the canyon.", "Y He's not in the canyon. Close up."],
    ["B Walls get narrow past the second bend. There's no room to turn round in there."]],
  uranus: [
    ["B The crews in the yard are banging on the hull. All together. They know we're here."],
    ["C The prisoners are out of their bunks.", "Y Lock the yard and leave them. I need everybody up here."],
    ["V Two of our crews are inside that yard. Know where every round is going."],
    ["M How long have they been in there?", "B Since Earth.", "V Then we're done waiting."],
    ["B Sabre's signalling from a porthole, with a torch. It says, what kept you.", "V Tell them ten minutes."]],
  enceladus: [
    null,
    ["V Generators only. The stores stay standing.", "B Yes, Commander."]],
  titan: [
    ["B Amber has the north depot, Cobalt has the south.", "M And we get the one with the guns.", "V We get the one with the guns."],
    ["C I count three squadrons. They had one last month.", "Y Then count again, and send me everything."],
    ["B That rain's liquid methane. One good spark near a tanker and you'll see it from orbit."],
    ["V Watch the pipelines. If they're smart they'll light one under you."]],
  saturn: [
    ["B Somebody's sitting on our channel. They're not jamming it. They're listening.", "V I know who it is."],
    ["C Nobody fires near the silos. That comes from the Marshal himself.", "Y They're flying between them. What do you want me to do?"],
    null,
    ["V Guns and power. Nothing else in that city gets touched."]],
  io: [
    null,
    ["B There's enough alloy down there for two frigates. We want it in one piece."],
    ["C The furnace crews won't leave. They say it can't be shut down cold.", "Y Then we keep it running. Harrow, on me."],
    ["V Amber's on the far side. Sato's asked for radio silence until it's done.", "B That was forty minutes ago."],
    ["X Ash in both engines. Temperature's going up and it's not coming down.", "Y Put it down on the slag flat. Walk home."]],
  europa: [
    null,
    ["B Amber's flying again. Four of them."],
    null],
  jupiter: [
    ["M The Major always wanted to see that storm up close.", "V He'd have complained about the noise."],
    ["V That patch on its flank. Resolute put that there."],
    ["B I can't separate them from the storm on this scope. Use your eyes."],
    ["C Front arrives in four minutes. Anyone still outside is staying outside."]],
  mercury: [
    null,
    ["C The slip's still running, we can't stop it from here.", "B Good. Leave it running."],
    ["B Cobalt wants the first ship off that line.", "V Cobalt can get behind Amber."],
    ["Y Don't cross the line. You've got ninety seconds in that sun, then your canopy goes.", "X I'm at sixty."],
    ["C A month ago they had three frigates.", "Y I can see how many they have now."]],
  venus: [
    ["M What's the first thing you'll do when we're home?", "B Call my mum. If the lines are up."],
    ["B Your outer coating's gone, and it's into the panels now. You've got minutes, not hours."],
    ["V Seven months. I told the crew it would be three.", "M We knew, Commander."]],
  luna: [
    ["M You're quiet over there.", "M Yeah. So am I."],
    ["B I've got the coast on the long camera. Somebody's hung out washing."],
    ["V Those are the guns that were on us when we ran."]],
  earth: [
    ["B Someone's hung a sheet off the harbour tower. It says, hello."],
    ["M That's the pad. The last lifter went from there.", "V I know, Sergeant.", "M Somebody's been leaving flowers on it."],
    ["B Amber, Cobalt, Sabre, Kite. Every squadron we have is over this city."],
    ["V Slow and careful. I won't break it to get it back."]],
  phobos: [
    null,
    ["B The ground's humming. It wasn't doing that when you landed."],
    ["M Keep an exit in front of you. This rock won't be here long."]],
  deimos: [
    ["M Eight metres isn't much, you know.", "B What isn't?", "M Nothing."],
    ["C I listened to that engine for a year. The left one runs rough. Aim there."],
    null,
    ["M If I needed you to see to something. After. You'd do it?", "B Sergeant?", "M Just talking."],
    ["V We finish it here. I want one night's sleep before Mars."]],
  mars: [
    null,
    null,
    ["V He'll be on the bridge. He never could delegate."],
    null,
    ["B Forty-one ships, Commander. That's everyone.", "V Then we don't waste them."]],
};
// null is a line that was cut; its place is kept so a saved game still knows which ones were heard.
// Any fight, any world.
export const ANY = [
  ["Y Harrow Lead, one bandit, low, crossing left to right. I'm going down.", "X Harrow Three, right behind you."],
  ["X He's inside my turn.", "Y Drop your nose and run. I'll take him off you."],
  ["Y Don't follow him down there. Make him come up."],
  ["C Any aircraft with missiles left, say so now.", "X Cutter Four, I have one."],
  ["X Harrow Four's hit the ground. I didn't see a chute.", "Y Mark it and keep flying."],
  ["Y Split up. He can only follow one of us."],
  ["X I had tone, and he was gone before it left the rail."],
  ["Y He opens up at about six hundred. Turn before that, not after."],
  null,
  ["C The field's cratered. Land on the road if you have to."],
  ["X Canopy's cracked right across. I can't see forward."],
  ["Y Watch him in the climb. He bleeds speed at the top. That's your shot."],
  ["V Watch your height. The ground's coming up faster than you think."],
  ["V They're bunching up. Take the one at the back."],
  ["V Pick one and finish it. Then look for the next."],
  ["V Check behind you. Every ten seconds, whether you want to or not."],
  ["V They're tired. They'll start turning wide. Wait for it."],
  ["V You've got the height. Don't give it away for one kill."],
  ["B Your shield's recovering. Give it a few seconds in the clear."],
  ["B I count two coming round wide. They want your tail."],
  ["B Their controller's lost half his picture. He's guessing now."],
  ["B Two of theirs just turned for home. Low on fuel, I think."],
  null,
  ["B Nobody's answering from their second flight. I think that was all of it."],
  null,
  ["M Took one through the wing. Still flying."],
  ["M Smoke's that thick I'm flying on instruments."],
  ["M Half a rack left. I'm saving it."],
  ["M Watch the ones going down. They'll still take you with them."],
  ["M He nearly had me there.", "V You're trailing smoke. Check your left engine.", "M It's the paint. I'm fine."],
  null,
];
