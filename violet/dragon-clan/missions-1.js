// What can happen on a mission, part one. How to write one:
//
//   == id | places | picture | kinds of mission it suits (leave out for any) | foe: dragons of another clan stand in it
//   What the player reads. {x} and {y} are two dragons in the party, {L} is the leader, {clan} is our clan,
//   {rival} is the other clan, for example "Saltfang".
//   * might | A choice that tests might, wits, wing or heart. "might+1" is harder, "might-1" is easier.
//   + What happens when it works. {a} is the dragon who tried, {he} {him} {his} {He} {His} match, {b} is another in the party. | rewards
//   - What happens when it does not. | rewards or trouble
//   * fire | Only for a dragon with that breath (fire water storm thorn shadow frost). It always works.
//   * go | A choice nobody has to try. It always works, but does not count as a win.
//
// Rewards: food+3 gems+3 herbs+1 fame+1 like+1 like-1 (the other clan) xp+5 item egg recruit hurt bond
// After changing anything here, run  node violet/dragon-clan/check.cjs
window.MISSIONS = [];
MISSIONS.push(String.raw`
== herd | hills | hills | hunt
A herd of red deer is feeding on the hill. The wind is behind you. In a few breaths they will catch your scent.
* wing | Fly high, then dive out of the sun
+ {a} drops like a stone. The herd scatters, but one deer is too slow. | food+3
- {a} dives too early, and {his} shadow slides over the grass. The whole herd is gone in a blink.
* wits | Drive them toward {y}, who is hiding downhill
+ It works perfectly. The deer run from {a} and straight into a trap. | food+4
- The deer turn left. They were meant to turn right. {b} is left hiding from nobody.
* shadow | Pull a cloud of darkness over the hill
+ {a} breathes out, and noon turns to midnight. The deer stand still, confused. It is almost too easy. | food+5 xp+3

== stag | hills woods | hills | hunt guard
A white stag stands alone on the ridge. It does not run. It looks at {x} as if it has been waiting. Old stories say a white stag belongs to nobody.
* heart | Bow to it, and let it go
+ {a} lowers {his} head. The stag stamps once, and where its hoof struck, silverleaf is growing. | herbs+3 fame+1
- {a} bows. The stag snorts and walks off. Perhaps it was just a stag.
* might | A stag is a stag. Hunt it
+ It fights hard, but {a} is stronger. There will be a feast tonight. | food+5
- The stag throws {a} into a bramble bush with one toss of its head. | hurt
* go | Follow it quietly
+ It leads you to a patch of wild honey, then melts into the mist. | food+2

== salmon | hills woods | stream | hunt
The river is boiling with silver fish, all jumping upstream. The water is fast and very cold.
* might | Stand in the current and scoop them out
+ {a} plants {his} claws and swings. Fish rain down on the bank, and on {b}. | food+4
- The river takes {his} feet away. {a} comes up a long way downstream, with a frog on {his} nose.
* wits | Build a little dam of stones
+ {a} finds the one narrow place. By sunset there is a pool full of supper. | food+4
- The dam holds beautifully for a minute. Then it does not.
* frost | Freeze the shallows
+ One long, cold breath, and a hundred fish are stuck fast in the ice. | food+6 xp+3

== boar | woods hills | boar | hunt guard
Something huge is grunting in the mist. It is a boar, as big as a boulder, and it has seen you. It scrapes the ground with one hoof.
* might+1 | Meet it head on
+ There is a crash that shakes the leaves down. When they settle, {a} is the one still standing. | food+6
- {a} learns what it feels like to be hit by a boulder. | hurt
* wing | Dodge until it is tired
+ Left, right, up, left. After the ninth charge the boar sits down, puffing. | food+4
- {a} dodges eight times. The ninth time, there is a tree. | hurt
* thorn | Grow a wall of brambles
+ The brambles spring up higher than its head. The boar thinks again, and trots away. You find the truffles it was guarding. | food+4 gems+2 xp+3

== wolves | woods hills cliffs | wolves | hunt guard rescue
Eyes shine between the trees. Wolves. They have followed you since dusk, and there are more of them than there are of you.
* might | Roar, and show them your teeth
+ {a} roars so loudly that snow slides off the branches. The wolves remember that they had somewhere else to be. | fame+1
- The roar comes out as a squeak. The wolves take your food bag and leave, looking pleased. | food-2
* heart | Leave them some of your meat
+ The oldest wolf eats, then touches noses with {a}. From now on, this pack will howl to warn you of danger. | food-1 fame+2
- They eat the meat. Then they eat the rest of the meat. | food-3
* fire | Light a ring of flame around the party
+ {a} draws a circle of fire on the snow. The eyes blink out, one pair at a time. | fame+1 xp+3

== bear | woods hills | bear | explore herbs hunt
Good news: the cave is full of honey, and silverleaf grows all around the door. Bad news: the cave is also full of bear.
* wits | Lead the bear away with a trail of fish
+ {a} lays the fish in a long, winding line. The bear follows it all the way to the next valley. | food+3 herbs+2
- The bear eats the fish, then follows the smell of fish back to {a}.
* wing | Fly in, grab what you can, and fly out
+ In and out in six wingbeats! Behind you, the bear is still working out what happened. | food+3 herbs+1
- {a} is quick. The bear is quicker. | hurt
* heart | Look closer. It is limping
+ There is a thorn in its paw. {a} pulls it out, very gently. The bear sighs, and pushes a whole honeycomb toward {him}. | food+4 herbs+2 fame+1
- It does not want help. It wants you to go away, and says so. | hurt

== lights | woods | whisper | explore herbs rescue
Small green lights are drifting between the trees. {x} is sure that they are spelling something. {y} is sure that they are not.
* wits | Work out the pattern
+ Left, left, down. It is a path! {a} follows it to a hollow stump packed with old jewels. | gems+5
- The pattern leads {a} in a neat circle, four times.
* heart | Sit down and wait for them to come to you
+ One lands on {his} nose. They lead you to a bank of moonfern, which only grows where it is loved. | herbs+3
- They come close. They tickle. {a} sneezes, and they are gone.
* shadow | Make it darker, so they shine brighter
+ In the deep dark, a hundred more lights wake up. Now you can see the whole path, and what is at the end of it. | gems+7 xp+3

== lost | woods hills cliffs glass | whisper | rescue
Somebody is crying. Behind a log sits a small dragon with leaves stuck in every one of its spines. "I'm not lost," it says. "I just don't know where anything is."
* heart | Sit with it, and share your food
+ {a} listens to the whole story, which is long. There is no clan. There was only a storm, and then there was nobody. "There's us," says {a}. | recruit
- It is too frightened to come close. {a} leaves the food, and a trail of pawprints that leads to {clan}. | food-1
* wits | Look for tracks, and find its family
+ {a} finds the trail. By sunset the little one is under its mother's wing, and she is pressing jewels on everybody. | gems+4 fame+2
- The rain has washed the tracks away. An owl promises to pass on the message.
* wing | Fly up and look for smoke
+ There! One thin line of smoke, three hills away. Its family have been searching for two days. | fame+3 like+1
- There is only forest, all the way to the edge of the world.

== hollowtree | woods | hollow | explore herbs
A door has opened in the side of the great oak. It was not there yesterday. Two yellow eyes look out, a long way back in the dark.
* wits | Ask it a question
+ "At last," says a dry old voice. "Everybody runs. Nobody asks." It answers, and it pays {a} for the company. | gems+5 xp+3
- "Why are you there?" asks {a}. "Why are you there?" says the tree. This goes on for an hour.
* heart | Leave a gift at the door
+ {a} puts down a blue feather. In the morning there is a bundle of herbs in its place, tied with grass. | herbs+4
- The gift is gone in the morning. So is the door.
* go | Close the door politely, and go
+ "Good manners," says the dark. "Rare." An acorn made of gold rolls after you. | gems+1

== owlpost | woods hills | whisper | guard rescue explore
A very old owl lands in front of {x}. "Message," it says. "For the clan with the kind leader. Is that you? I have been to three wrong clans already."
* heart | Give it a warm place to rest first
+ It sleeps on {a}'s back for an hour. Then it remembers a second message, about a cache of gems. | gems+4 fame+1
- It falls asleep in the middle of the message, and forgets the rest.
* wits | Ask who sent it
+ {a} asks three good questions. The message is a trick to lure you away from camp! You hurry home in time. | fame+3
- "Who?" says {a}. "Who," agrees the owl.

== squabble | hills woods coast cliffs rift | border | guard | foe
Two dragons of the {rival} Clan are standing on the wrong side of the scratched stones. They have your rabbit. "It ran over here," says the big one. "So it's ours."
* might | Tell them to leave. Loudly
+ {a} opens both wings and does not blink. They put the rabbit down. They go home. | food+1 fame+2 like-1
- Nobody is afraid of {a} today. They leave when they feel like it, chewing. | food-1
* heart | Offer to share it
+ There is a long silence. "Nobody ever offers," says the smaller one. You eat together on the border, one half on each side. | like+2 fame+1
- They take all of it, and laugh about it the whole way home. | food-1
* wits | Point out whose tracks those are
+ {a} reads the mud like a story. The rabbit's tracks begin on your side, and even the big one can see it. | food+1 fame+1 like+1
- {a} points at the tracks. They are goose tracks.

== newmarks | hills woods coast cliffs rift | border | guard
Somebody has moved the border stones. Yesterday they stood by the stream. Today they stand a hundred wingbeats inside your land.
* might | Push them all the way back
+ It takes until dark. In the morning the {rival} Clan find the stones where they belong, with {a}'s claw marks on top. | fame+2 like-1
- One stone rolls the wrong way, over {his} foot. | hurt
* wits | Hide, and see who comes back
+ It was three {rival} fledglings, playing a joke. {a} jumps out and shouts "BOO!" They scream, and then they laugh. | like+2 fame+1
- {a} hides so well that {he} falls asleep.
* thorn | Grow a hedge that nobody can move
+ By sunset the whole border is in flower. It has a great many thorns. | fame+3 xp+3

== spy | hills woods coast cliffs glass rift | border | guard explore | foe
{y} holds up one claw. There, behind the rock, is the tip of a tail. A {rival} dragon is watching you, and has not noticed that you noticed.
* wing | Circle round behind
+ {a} taps the spy on the shoulder. The spy leaps straight up in the air, and drops a bag of gems. | gems+4 like-1
- {a} circles behind a rock. It is the wrong rock.
* heart | Say hello
+ "Oh, thank goodness," says the spy. "I'm terrible at this." You walk part of the way home together. | like+2
- "You didn't see me!" says the spy, and runs into a tree.
* wits | Talk loudly about a treasure that does not exist
+ By evening the whole {rival} Clan is digging up a swamp. {clan} will laugh about it for moons. | fame+2 like-1
- The spy rolls both eyes, and strolls away.

== hurtstranger | hills woods cliffs coast | border | rescue guard | foe
A {rival} dragon lies in the heather with one wing bent under. "Go on, then," it growls. "Laugh."
* heart | Splint the wing, and stay the night
+ {a} talks about nothing much until the sun comes up. The wing will heal. So will other things. | like+3 fame+1
- "Don't touch me," it says, and limps off alone.
* wits+1 | Find the herbs that take the pain away
+ {a} knows just what to look for. By morning the stranger can fly, and tells the {rival} Clan who helped. | like+2 herbs+1 fame+1
- The leaves {a} finds are the itchy kind. The stranger is not grateful. | like-1
* water | Wash the wound with healing rain
+ {a} breathes a fine, silver mist. The stranger closes both eyes. "I didn't know anyone could still do that." | like+3 fame+2 xp+3

== eggalone | hills woods cliffs | nest | rescue
An egg. It is sitting in an old nest, all by itself, and frost is creeping up one side of the shell.
* heart | Curl around it until it is warm
+ {a} does not move for a day and a night. In the morning, something inside goes *tap*. You carry it home as if it were made of starlight. | egg
- {a} warms the egg until its mother comes back. She is not at all pleased to find a stranger in her nest.
* wing | Carry it home, fast
+ {a} flies as {he} has never flown before, with the egg held against {his} heart. | egg
- Halfway home, a very cross mother catches up with {a}. It was not an orphan. She had gone to get breakfast. | like-1
* fire | Breathe on it, softly
+ {a} makes the smallest flame of {his} life. The frost runs off in drops, and the egg begins to glow. | egg xp+3

== orchard | hills | stream | hunt herbs
Apple trees, hundreds of them, gone wild. The grass is red with fruit. Something is buzzing.
* wing | Pick the high ones, where there are no bees
+ {a} goes up and down like a needle through cloth. | food+4
- There are bees up there as well. | hurt
* wits | Find out what the bees are guarding
+ {a} follows them to a bank of blue feverwort. It is worth more than any apple. | herbs+3 food+1
- They are guarding themselves. They are very good at it.
* go | Eat what is on the ground, and nap
+ It is the best afternoon anyone can remember. | food+2 bond

== mole | hills woods | hills | explore
The ground is shaking. A mole the size of a sheep sticks its head out. "You lot," it says. "You're strong. My tunnel's blocked. I pay in shiny."
* might | Dig out the tunnel
+ {a} heaves, and the rock pops out like a cork. The mole pays, and shows you a short cut home. | gems+5
- {a} heaves. More tunnel falls down. "Stop helping," says the mole.
* wits | Work out why it keeps falling in
+ It needs an arch, not a square. {a} draws one in the dirt. The mole stares at it for a long time, then hugs {his} leg. | gems+6 xp+3
- {a} has a theory. The tunnel has a different theory.
* storm | Blast it open
+ BOOM. "Bit much," says the mole, shaking dirt out of its ears. "But thank you." | gems+5 xp+3

== fog | hills coast woods cliffs | whisper | explore guard hunt
Fog rolls in, so thick that {x} cannot see {his} own tail. Somewhere near by, there is a cliff.
* wits | Listen for the echo
+ {a} clicks {his} tongue, and listens, and clicks again. One by one, holding tails, you walk safely past the edge. | fame+1 xp+3
- {a} leads everyone in a big circle, back to a pile of bones that you have already seen twice.
* heart | Tell a story, so that everyone stays close
+ It is the one about the dragon who swallowed a star. By the end of it, the fog has gone, and nobody wants to stop walking. | bond xp+3
- It is a very scary story. That was not the right choice.
* storm | Call up a wind
+ {a} breathes in for a long time. Then there is no fog left in the whole valley. | fame+1 xp+4
`);
