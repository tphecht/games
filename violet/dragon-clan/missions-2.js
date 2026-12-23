// What can happen on a mission, part two. The format is explained at the top of missions-1.js.
MISSIONS.push(String.raw`
== wreck | coast | beach | explore hunt
A ship made of wood lies broken on the sand. No dragon built it. Nobody knows who did. The tide is coming in, and there is something shiny inside.
* wing | Get in and out before the waves
+ {a} squeezes between the ribs and comes out with a box in {his} teeth, one wingbeat ahead of the sea. | gems+6
- The sea wins. {a} comes out wearing a great deal of seaweed.
* wits | Read the marks on the wood
+ It is a map, cut into the beam. {a} counts ten steps from the rock, and digs. | item
- {a} reads it upside down, and digs a very fine hole.
* water | Ask the tide to wait
+ {a} breathes out, long and slow, and the waves stop to listen. You take your time. | gems+8 xp+3

== crabs | coast | beach | hunt
The beach gets up and walks. It is not a beach. It is ten thousand crabs, and they are all going the same way.
* might | Grab as many as you can
+ SNAP. Ow. SNAP. Ow. But what a supper! | food+5
- There are a lot of crabs. They have a lot of claws. | hurt
* wits | Wait at the end of their path
+ {a} finds the pool they are heading for, and gets there first with a basket. | food+5
- They were going to a different pool.
* go | Let them pass
+ The last one stops, waves a claw at you, and drops a pearl. | gems+2

== pearl | coast | drowned | explore
Under the waves the old city is still standing. A clam as big as a den lies open on the temple steps. Inside is a pearl. The clam is not asleep.
* wing | Dart in and snatch it
+ The shell slams shut on nothing but bubbles. {a} is already gone. | gems+7
- The shell slams shut on the end of {his} tail. | hurt
* heart | Ask it nicely
+ Nobody has ever asked. The clam thinks about this for a while, and then it gives a little cough. | gems+6 fame+1
- The clam does not speak Dragon.
* might+1 | Hold it open
+ {a} braces all four legs and strains. "Any time you like," {he} says, through {his} teeth. {b} grabs the pearl. | gems+7 xp+3
- It is a much stronger clam than it looks.

== choir | coast | drowned | explore herbs rescue
Singing comes from the drowned temple. {x} has heard this tune before, as an egg. But that cannot be right.
* heart | Sing along
+ {a} finds the low part, and holds it. The stones begin to glow, and a door slides open that has been shut since the Dragonmoon fell. | item fame+1
- {a} sings with great feeling. The singing stops. There is an awkward pause.
* wits | Find out what is making the sound
+ It is the sea, breathing through a row of old pipes. In the longest pipe somebody has hidden their savings. | gems+6
- It stops whenever {a} gets close, and starts again behind {him}.

== whale | coast | drowned | rescue explore
A young whale is caught in the fallen arch. Its mother is swimming round and round above you, and every time she cries, the whole sea shakes.
* might | Lift the stone
+ {a} gets under it and pushes until {he} sees stars. The arch moves by the width of a claw. It is enough. | fame+3 xp+4
- It will not move for {a} alone. In the end everybody pushes together, and the whale slips out, and nobody is quite sure who did it. | hurt fame+1
* heart | Calm the mother, so that the others can work
+ {a} hangs in the deep water, looking into an eye as big as {he} is, and hums. The sea goes still. | fame+3 bond
- She is too frightened to listen, and who could blame her? One swing of that tail is like a falling tree. | hurt
* thorn | Grow weed under the arch, and let it lift
+ {a} breathes, and green ropes of kelp swell up beneath the stone. It rises like bread. | fame+3 gems+3 xp+3

== tidepools | coast | beach | herbs hunt
The tide has gone out further than anyone can remember. There are pools on the sand that have never seen the sun.
* wits | Look for the plants that heal
+ Sea-lace! It only grows in the deep. {a} fills {his} whole bag. | herbs+4
- {a} picks something purple. {His} tongue is purple for two days.
* wing | Hurry. The sea will be back soon
+ {a} skips from pool to pool, and takes the best from each. | herbs+2 food+2
- The sea comes back sooner than that.

== saltgate | coast | border | guard explore | foe
The {rival} Clan have built a gate of driftwood across the beach. "Toll," says the guard. "Five gems. New rule."
* wits | Ask to see the rule
+ "It's... not written down," says the guard. "Then how do you know it says five?" asks {a}. The guard has no answer to that. You go through. | fame+2
- "It says six for clever ones," says the guard. | gems-2
* wing | There is a gate. There is no roof
+ {a} flies over it. Everybody looks at the sky for a while. "I'll tell them about that," says the guard. | fame+1 xp+3
- {a} flies over it, and into the net they put up for exactly that. | like-1
* go | Pay the toll
+ The guard is so surprised that you are given a receipt, and a fish. | gems-3 like+2 food+1

== goats | cliffs | cliffs | hunt
Mountain goats look down at you from a ledge the size of a dinner plate. One of them is chewing. It looks smug.
* wing+1 | Fly up the cliff face
+ {a} skims the rock so closely that {his} scales strike sparks. No goat has ever been so surprised. | food+5
- A gust turns {a} upside down. The goats watch with interest. | hurt
* wits | Start a small rockslide behind them
+ Three pebbles, in just the right place. The goats trot down the only path left, and {b} is standing on it. | food+5
- Three pebbles. Then a rock. Then rather a lot of rocks. | hurt
* go | Ask them for directions
+ The one that is chewing nods to the left. There is a warm spring, and mountain sorrel all round it. | herbs+2

== slide | cliffs | avalanche | rescue guard explore
There is a crack like the sky breaking. The whole side of the mountain has begun to move, and it is coming this way.
* wing+1 | Grab the slowest, and fly
+ {a} hooks {b} under the wings and pulls up, up, up, with the snow snapping at {his} tail. | fame+2 bond
- The edge of it catches {a}. It takes an hour to dig {him} out, and {he} complains the whole time. | hurt
* might | Shelter behind the rock, and hold on
+ {a} spreads {his} wings over everyone. The snow roars past on both sides, and then there is silence. | fame+2 xp+3
- The rock holds. The cold gets in. | hurt
* frost | Freeze it where it stands
+ {a} breathes, and a million tons of snow stops. It hangs over you like a white wave. Then you all tiptoe out from underneath. | fame+4 xp+4

== eagles | cliffs | cliffs | herbs explore guard
Starwort grows on the ledge, the best you have ever seen. So does a nest of giant eagles, and the parents have noticed you.
* heart | Show them your empty claws
+ {a} lands far away, and waits, and moves one step at a time. The mother eagle looks the other way. Just this once. | herbs+4
- The father eagle does not look the other way. | hurt
* wing | Race them for it
+ Nobody has ever beaten an eagle on its own cliff. Until today, by the length of a nose. | herbs+3 fame+2
- {a} is fast. There are two of them. | hurt
* shadow | Slip past in the dark
+ A little cloud of night drifts across the ledge, and when it has gone, so has some of the starwort. | herbs+4 xp+3

== windbridge | cliffs | cliffs | explore rescue
The wind in the Needle is so strong today that nobody can fly. On the far side of the gap there is a cave, and it glitters.
* might | Climb down one side and up the other
+ It takes {a} all day. {He} comes back with no skin on {his} elbows, and both cheeks full of gems. | gems+7
- Halfway across, {a}'s claws give out. The wind throws {him} back, as if it were bored. | hurt
* wits | Count the gusts, and find the gap between
+ Nine, and then a pause. Nine, and then a pause. "Now!" says {a}, and you all run across the empty air. | gems+7 xp+3
- Nine, and then a pause. Nine, and then ten. | hurt
* storm | Tell the wind to behave
+ {a} opens {his} jaws and shouts at the sky in its own language. The wind lies down like a dog. | gems+8 fame+1

== stormdance | cliffs | belltower | guard explore | foe
The {rival} Clan are flying in the middle of a thunderstorm. They are not in trouble. They are playing. "Come up!" they yell. "Unless you're scared!"
* wing+1 | Go up
+ {a} rides the edge of a thundercloud and comes out laughing, with sparks on every spine. They will talk about it for years. | fame+2 like+3
- {a} goes up. Then {a} comes down, slightly smoking. They cheer anyway. | hurt like+2
* wits | Ask how they know where the lightning will be
+ Nobody has ever asked before. They show {a} the trick of it, and it is beautiful. | xp+8 like+1
- "We don't," they say.
* storm | Catch one
+ {a} catches a bolt in {his} teeth, and throws it back. Silence. Then the loudest roar you have ever heard. | fame+4 like+2

== whisperglass | glass | glasswood | explore herbs
Every tree in the Glasswood is ringing, very softly, like a cup when you run a claw around the edge. {y} takes a step, and the note changes.
* wits | Play the trees like an instrument
+ Low, high, high, low. {a} finds the tune, and the biggest trunk opens like a flower. | gems+8
- {a} finds a note that makes everybody's teeth hurt. Something far away shatters.
* heart | Stand still, and listen
+ Under the ringing there are voices. They tell {a} where the healing moss grows, and to mind the step. | herbs+4 xp+3
- One of the voices is saying {his} name. {a} would like to go home now.

== glassdeer | glass | glasswood | hunt explore rescue
A deer made entirely of glass is walking between the trees. The moon shines right through it. There is a crack in one of its legs.
* heart | Hold the leg while {y} melts the crack shut
+ {a} does not breathe until it is done. The deer tries its weight. Then it bends down, and leaves an antler at {his} feet. | item fame+1
- It shies away, and rings, and is gone.
* fire | Mend it with a thread of flame
+ {a} works like a jeweler, with a flame as thin as a whisker. When it is finished, you cannot see the join. | item xp+4
* wing | Follow it
+ It leads {a} a merry chase, through places where every single leaf is a gem. {He} grabs a few. | gems+8
- {a} follows it straight through a tree. The tree was glass, too. | hurt

== echo | glass | mirror | explore guard
A dragon of blue glass is standing in your path. It lifts its wing when {x} lifts a wing. It frowns when {x} frowns. Then it does something {x} did not do. It smiles.
* wits | Set it a puzzle that a copy cannot solve
+ "You go first," says {a}. The glass dragon opens its mouth. It waits. It thinks. It is still thinking when you leave. | fame+2 xp+4
- It sets {a} the same puzzle. {a} cannot do it either.
* heart | Ask if it is lonely
+ The smile changes. Then it breaks off the tip of one wing, and gives it to {a}. It is the most beautiful thing you have ever seen. | gems+9
- "Lonely," it says, and copies {a}'s voice, and does not stop until you are out of the wood.
* might | Break it
+ It takes one blow. A hundred small dragons look up from the pieces, and scamper away, leaving their jewels. | gems+7
- It hits back just as hard. Of course it does. | hurt

== moss | glass | crystals | herbs
Under the roots there is a cave, warm and humming. Soft blue moss covers the walls. {y} leans on it, and the old scar on {y}'s shoulder disappears.
* wits | Take a little from each wall, so that it grows back
+ {a} is careful. There will be moss here for your hatchlings' hatchlings. | herbs+5 xp+3
- {a} takes too much from one wall. The humming stops, and a crystal falls. | herbs+1 hurt
* thorn | Teach it to grow in a pot
+ {a} breathes on one small piece until it puts down roots. | herbs+6 xp+3

== thieves | glass rift | crystals | guard explore | foe
Two {rival} dragons are chipping crystals off the wall and stuffing them into a sack. They have taken far more than they can carry. "We found it first," says one.
* might+1 | Take the sack
+ There is a short argument. {a} wins it. | gems+9 like-2
- There is a short argument. {a} loses it. | hurt like-1
* wits | Tell them what lives in this cave
+ "It hates noise," whispers {a}. "It's behind you." It is a stalagmite, but they do not stay to find out. | gems+8 fame+1
- "We know," they say. "It's our uncle."
* heart | Help them carry it, for a share
+ It turns out that they are quite good company. | gems+5 like+2
- They say yes. Then they walk very fast. | gems+1

== steppingstones | rift | rift | explore guard hunt
A river of fire cuts the path in two. There are stones across it. As you watch, one of them sinks.
* wing | Hop, and do not stop
+ {a} goes across like a skipping pebble. {His} toes are only slightly toasted. | fame+1 gems+5
- {a} picks the one that sinks. | hurt
* might+1 | Push a pillar over, and make a bridge
+ It goes down with a crash that they hear at home. Now there is a bridge, and it has {a}'s name on it. | fame+4 xp+3
- The pillar falls beautifully, straight into the lava.
* frost | Cool the river down
+ {a} breathes, and the fire turns gray, then black, then hard enough to dance on. {b} dances on it. | fame+3 gems+5 xp+3

== ashbirds | rift | rift | hunt herbs
Birds made of cinders are nesting on the hot rocks. They lay eggs that cook themselves.
* wing | Swoop in, and take one from each nest
+ {a} fills a whole bag, and none of the birds even count. | food+6
- The birds can count. They can also spit sparks. | hurt
* wits | Trade them something shiny
+ Cinder birds love mirrors. They push eggs at {a} until {he} cannot carry any more. | food+7
- They take the shiny thing. They keep the eggs.

== coldspot | rift | smith | explore guard
In the middle of the hottest place in the world, there is a forge that is still burning. The tools are hung up neatly. Someone has left a sword half finished, and a note: BACK SOON. The note is three hundred years old.
* might | Finish the sword
+ Clang. Clang. Clang. {a} has never held a hammer, but the hammer seems to know what to do. | item
- Clang. Clang. Snap. | xp+3
* wits | Read the smith's notebook
+ Between the drawings, {a} finds the word that opens the strongbox. The word is "please". | gems+10
- It is mostly about soup.
* go | Sweep the floor, and add your names to the note
+ It feels like the right thing to do. On the way out, {x} finds a gem in {his} ear. | gems+3 bond

== rumble | rift cliffs | rift | rescue guard
The mountain growls. On the slope below, a camp of {rival} dragons is asleep, and the lava has already turned toward them.
* wing | Fly down, and wake them all
+ {a} crashes through the middle of the camp, yelling. Every one of them gets out. Every one of them will remember who came. | fame+4 like+4
- {a} is spotted, and chased off as a raider. They wake up, at least. | like+1
* might+1 | Knock down a ridge to turn the lava
+ {a} throws {his} whole weight at the rock. It cracks, it tips, and the river of fire turns its head and goes another way. | fame+5 like+3
- The ridge does not fall. You shout until your throats are raw, and they wake just in time. | hurt like+2
* water | Put out a volcano. A small one
+ {a} breathes until there is nothing left to breathe. The steam is so thick that it rains for a week. | fame+6 like+3 xp+4

== catfolk | hills woods glass coast | cats | rescue guard explore
Wildcats have made their home in the old ruins. Their leader, a brown tabby with green eyes, looks at {x} without a hint of fear. "Dragon," she says. "You are sitting on our sunny spot."
* heart | Say sorry, and move
+ "Well," says the tabby. "One with manners." The cats show {a} every hidden place in the ruins, and there are many. | gems+4 herbs+2 fame+1
- {a} moves, and sits on a different cat.
* wits | Offer them a deal: news for fish
+ From today, the cats will tell {clan} everything that they see. They see everything. | food-1 fame+3 xp+3
- "We already know all of your news," says the tabby. "You snore."
* wing | Take the kittens for a ride
+ "Higher!" they scream. "HIGHER!" You are now, officially, a friend of cats. | fame+3 bond
- One of them is sick on {his} neck.

== oldhoard | cliffs rift coast glass | hoard | explore
Behind the waterfall there is a cave, and in the cave there is gold, more gold than you have ever seen. It goes up and down, very slowly. It is breathing. Someone is asleep underneath.
* wing | Tiptoe. Take only what you can reach
+ One coin. Two coins. A cup. A crown! {a} does not breathe until {he} is back in the daylight. | item gems+3
- A single coin rolls down the heap. *Ting. Ting. Ting.* You have never run so fast. | gems+2
* heart | Wake them up, and say good morning
+ An ancient dragon blinks at {a}. "Good gracious. What year is it?" They talk until evening, and nobody leaves with empty claws. | gems+10 fame+2
- "FIVE MORE CENTURIES," says the hoard. | xp+3
* go | Leave a coin of your own, and go
+ You are halfway home before you notice that your bag is heavier than it was. | gems+4

== flood | hills woods coast | stream | rescue guard
The river has burst its banks. A family of badgers is sitting on the last dry rock, holding all of their furniture.
* might | Wade in, and carry them out
+ {a} makes six trips. The sixth is for a chair. | fame+2 gems+3
- The current is stronger than it looks, and so is the chair. | hurt
* wits | Knock down the right tree, and make a bridge
+ {a} walks round it twice, then leans on it with one claw. It falls exactly where it should. | fame+2 xp+4
- It falls exactly where the badgers were. They have moved, luckily.
* water | Send the river home
+ {a} breathes in, and the water comes with {him}. | fame+3 xp+3

== nightflight | hills woods coast cliffs glass rift | starwell | explore guard rescue herbs
You camp under the open sky. {x} cannot sleep. "They say there used to be two moons," says {y}. "Do you think it hurt, when the little one broke?"
* heart | Tell them what your grandmother told you
+ {a} tells it well: how the Dragonmoon gave every dragon its breath, and how it fell in five pieces, and how each piece is still shining somewhere. Nobody sleeps, and nobody minds. | bond xp+5
- {a} gets the ending wrong. {b} corrects {him}. This goes on until dawn. | xp+3
* wits | Count the stars, and look for a gap
+ There! A small round place with no stars in it. That must be where it used to hang. {a} draws a map of it. | xp+6 fame+1
- {a} gets to four hundred and six, and somebody sneezes.
* go | Go to sleep. It is late
+ You wake up warm, in one big heap. | bond
`);
