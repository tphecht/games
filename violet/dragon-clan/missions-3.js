// What can happen on a mission, part three: the far places. The format is explained at the top of missions-1.js.
MISSIONS.push(String.raw`
== hotspring | cliffs rift | crystals | herbs rescue
Steam curls out of a crack in the rock. Inside there is a warm pool, and around it grows every healing plant that {x} has ever heard of. In the pool, up to its chin, sits a very small troll. "Shut the door," it says.
* heart | Ask if there is room for some more
+ There is room. By the time your toes are wrinkled, the troll has told {a} what every plant is for. | herbs+5 bond
- "No," says the troll, and sinks until only its eyes are showing.
* wits | Offer to trade a riddle for some plants
+ "What has teeth, but cannot bite?" asks {a}. "A comb," says the troll. "What's a comb?" They laugh for so long that the troll gives you a whole basket. | herbs+6
- The troll knows that one. It knows all of them. It has been in here a long time.
* water | Make the pool a little deeper
+ "OH," says the troll. "Oh, that's *lovely*." You may take whatever you like. | herbs+7 xp+3

== snowhare | cliffs | avalanche | hunt herbs
White hares on white snow. You can only see them when they blink. {y} has been stalking one for an hour, and it was a pebble.
* wits | Watch for shadows, not for hares
+ The snow is white. The hares are white. Their shadows are blue. {a} smiles. | food+7
- {a} creeps up on a shadow. It is {b}'s. | xp+2
* wing | Beat your wings, and blow the snow away
+ WHOOMP. Eleven hares sit blinking on bare rock, and under the snow there is a patch of mountain sorrel. | food+4 herbs+3
- WHOOMP. Now everyone is under the snow. | hurt
* shadow | Turn the snow gray
+ {a} breathes a little dusk over the slope, and every hare stands out like a candle. | food+8 xp+3

== lostegg | cliffs glass rift | nest | rescue
There is an egg on the path. Then there is a dent in the path, and some skid marks, and a very steep hill. The egg has clearly had an exciting day.
* wits | Follow the skid marks back up to its nest
+ At the top, two frantic parents are turning over every rock on the mountain. They cry, and they hug {a}, and then they empty their pockets. | gems+8 fame+3
- {a} follows the skid marks. They are from a rock. The egg rolls gently into {his} foot, as if it had already decided. | egg
* heart | Hold it to your ear, and listen
+ Something inside is humming. When {a} hums back, it goes quiet, and then it hums a little louder. It is all alone, and it has picked you. | egg
- Something inside is humming. {a} hums back, badly, and a mother comes running. "That's MY egg," she says. "But thank you." | like+1

== ironbirds | rift | rift | hunt guard explore
Something clanks across the sky. They are birds, but they are made of old iron, and they rattle when they turn. They are heading straight for the food bags.
* might | Swat them out of the air
+ CLANG. CLONK. CLANG. When it stops, {a} is standing in a heap of nuts, bolts and gems. | gems+7 food+2
- CLANG. That was {a}'s head. | hurt
* wing | Lead them on a chase into the steam
+ They squeak. They slow down. They rust. By the third cloud of steam, they are garden ornaments. | fame+3 gems+4
- They are faster than they look, and pointier. | hurt
* storm | Call down some lightning
+ It turns out that iron birds are very, very good at catching lightning. | gems+9 xp+3

== embermice | rift | smith | rescue hunt herbs
A hundred little faces are looking out of the cold end of the furnace. They are mice, as red as coals, and they are shivering. "It went OUT," says the smallest. "It has never gone OUT."
* fire | Light it again
+ {a} breathes once, softly. The mice cheer, in a hundred tiny voices, and bring out baked chestnuts, by the sackful. | food+7 fame+2 xp+3
* might | Fetch coal, as much as you can carry
+ {a} goes back and forth until {he} is black from nose to tail. The fire catches. The mice insist that you stay for dinner. | food+7 fame+2
- {a} drops a sack of coal on {his} own foot. The mice are very kind about it. | hurt food+2
* heart | Let them sleep in your wings tonight
+ A hundred warm little mice. {a} does not sleep at all, and has never been so happy. In the morning, the fire is lit, and nobody knows who did it. | fame+4 bond
- They wriggle. All night. All hundred of them.

== ashgarden | rift | rift | herbs rescue explore
Where the lava has cooled, something is growing. Fireweed, tall and purple, right out of the bare black rock. A {rival} hatchling is sitting in the middle of it, singing to a beetle.
* heart | Sit down, and ask the beetle's name
+ Its name is Doom. The hatchling shows {a} which flowers are for burns, and which are for tea, and then remembers that it is supposed to be home for lunch. You all fly there together. | herbs+5 like+2
- "Strangers!" screams the hatchling. "DOOM, ATTACK!" The beetle sits there.
* wits | Find out why the flowers only grow here
+ It is the ash! {a} takes a bag of it home. The garden is going to be *enormous*. | herbs+6 xp+3
- {a} tastes the ash, to be sure. It is ash.
* wing | Pick from the tops, so as not to disturb anybody
+ {a} floats along above them like a leaf, and the hatchling never looks up. | herbs+5
- {a} sneezes. Purple fluff goes absolutely everywhere.

== starfish | coast | drowned | guard hunt rescue
The {rival} Clan's best fishing net has drifted into your part of the bay. It is full of fish. It is also full of one large, furious octopus.
* might | Drag it out, octopus and all
+ {a} pulls. The octopus pulls. {a} pulls harder. Then the octopus shakes {his} claw, with several arms, and leaves. | food+7
- {a} is now in the net. | hurt
* wits | Take the net back to its owners
+ They have been looking for it for three days. "We'd have kept yours," says one of them, going slightly pink. You go home with half of the fish. | food+4 like+3
- Nobody believes that you *found* it. | like-1
* heart | Cut the octopus free first
+ It hugs {a}. It takes some time to be let go of. The next day there is a pile of oysters on the beach, arranged in the shape of a dragon. | gems+6 fame+1
- It does not know that you are helping. It has eight arms with which to say so. | hurt

== moonmoths | glass woods | glasswood | herbs explore hunt
Moths the size of dinner plates are resting on the trunks. Their wings are silver on one side, and on the other side each one has a tiny piece of a map.
* wits | Draw all the pieces, and put them together
+ It takes most of the night. When {a} is done, there is an X, and it is under {b}. | gems+9
- {a} has put together a very good map of a moth.
* heart | Hold out a claw, and keep still
+ One by one they land on {a}, until {he} is silver from nose to tail. When they fly up, they leave a dust that heals anything. | herbs+6
- One lands on {his} nose. {a} tries so hard not to sneeze.
* go | Leave the lantern on for them, and rest
+ They dance until dawn. It is the best thing that you will see all year. | bond xp+3
`);
