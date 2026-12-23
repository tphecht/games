// The five moonshards and the last journey. The format is explained at the top of missions-1.js.
// Each quest is three scenes in order. The last scene must be won to bring the shard home;
// winning the scenes before it makes the last one easier.
window.QUESTS = {};
QUESTS.woods = { name: 'The Hollow King', shard: 'Green shard', about: 'Something in the oldest oak has been keeping a green light for a very long time.', text: String.raw`
== q-woods-1 | woods | whisper
You go deeper into the Whisperwood than any dragon of {clan} has been. The path closes behind you. The trees lean in and whisper, and what they are whispering is your names.
* heart | Whisper back
+ {a} tells them who you are, and where you come from, and what you hope for. The branches lift like a curtain. | xp+3
- The trees giggle. It is not a kind sound. They point you the long way round.
* wits | Notice which trees are telling the truth
+ The birches lie. The oaks do not. {a} follows the oaks. | xp+3
- The oaks do not lie. But they do like jokes.
* thorn | Speak to them in green
+ {a} breathes, and every bud on every branch opens. The whole wood sighs, and shows you the way. | xp+5 fame+1

== q-woods-2 | woods | wolves
Gray shapes step out of the dark. These are not ordinary wolves. Moss grows on their backs. "No further," says the first. "The King is sleeping, and we are his dreams."
* might | Walk forward, and do not look away
+ {a} walks straight at the first wolf, and straight through it. It was only mist, and moonlight. | xp+3
- They may be dreams, but they have teeth. | hurt
* wits | "If you are dreams, what is he dreaming about?"
+ The wolves look at each other. "He dreams that somebody comes," says the smallest. "Oh," says the first. "Oh! It's you." | xp+4
- "We ask the questions," say the wolves.
* heart | Sing them to sleep
+ {a} hums. One by one, the wolves lie down, and turn into stones with moss on them. | xp+3
- One of the wolves joins in. It is not helpful.

== q-woods-3 | woods | hollow
The great oak opens its eyes. In its heart, a green light is beating. "I am the Hollow King," it says. "I caught the shard when it fell, and it has kept me awake ever since. I will give it to whoever can tell me this. *What gets bigger, the more you take away?*"
* wits | "A hole"
+ The whole wood begins to laugh, down to its roots. "Three hundred years!" roars the King. "And the answer was ME!" The shard rolls out, into {a}'s claws, and the old oak shuts its eyes at last. | gems+8 fame+4
- {a} says it too quietly. "Pardon?" says the King. {a} forgets the question. You are politely, firmly, put outside.
* heart+1 | "I don't know. But you must be so tired"
+ There is a long, long silence. "Nobody ever asked how I was," says the King. He puts the shard in {a}'s claws himself, with a root as gentle as a hand. | gems+8 fame+5
- "Do not be sorry for me," says the King. "Be CLEVER." The door bangs shut.
* might+2 | Reach in, and take it
+ {a} holds on while the oak shakes and thunders, and does not let go, and does not let go. "Strong," says the King, and sounds pleased. "Good. It needs somebody strong." | gems+8 fame+3
- A branch the size of a river lifts {a} up, and puts {him} down in the next valley. | hurt
` };
QUESTS.coast = { name: 'The Lonely Serpent', shard: 'Blue shard', about: 'Sailors of the sky say that something enormous is singing under the Drowned City.', text: String.raw`
== q-coast-1 | coast | beach
At low tide a road appears, and it goes straight down into the sea. The stones are worn smooth by claws. Dragons used to walk here. You take the deepest breath of your lives.
* wits | Work out how long the breath has to last
+ {a} counts the pillars, and does a sum. "Four hundred wingbeats. We can do it, if nobody talks." Nobody talks. | xp+3
- {a} forgets to carry the one. It is a close thing.
* wing | Swim fast, straight down
+ {a} folds {his} wings and goes like an arrow, and pulls the others along behind {him}. | xp+3
- The current takes {a} sideways into a wall. | hurt
* water | Breathe a bubble for everyone
+ {a} blows a great silver bubble, and you stroll down to the bottom of the sea like dragons on holiday. | xp+5 fame+1

== q-coast-2 | coast | drowned
The Drowned City is dark, and there are too many streets. The singing seems to come from all of them. Then the coral moves. There are eyes in it.
* heart | Follow the saddest note
+ Under all the echoes there is one voice, and it is lonely. {a} turns toward it, and never gets lost once. | xp+4
- It all sounds sad. {a} has to sit down for a moment.
* might | Clear the way
+ {a} shoves a fallen pillar aside, and behind it there is a stair. | xp+3
- The pillar was holding something up. It was the roof. | hurt
* shadow | Look at the dark, and ask it to move
+ The dark knows {a}. It slides back politely, like a cat getting off a chair. | xp+5

== q-coast-3 | coast | serpent
She fills the whole square. She is older than the city. Between her coils there is a blue light. "They all left," sings the serpent, "and I kept the light on, so that they could find their way back. Have they sent you?"
* heart | Tell her the truth, and stay a while
+ "No," says {a}. "But we came." You stay for three days. {a} learns all of her songs. When you leave, she lays the shard at {his} feet. "Come again," she says. And you will. | gems+8 fame+5
- "Then you are thieves," she sings, and the sea picks you up like leaves, and throws you on the beach.
* wits | Show her that the city is not empty
+ {a} points. There are fish in the windows. An octopus runs the bakery. "Oh," says the serpent. "They did come back. They only changed shape." She laughs until the bells ring. | gems+8 fame+4
- {a} points at the fish. The serpent eats the fish. It is awkward.
* wing+2 | Snatch the light, and swim
+ {a} has never swum like this, with a mountain of teeth behind {him}. You break the surface with the shard. You have won it. It does not feel quite the way you thought it would. | gems+8 fame+2
- She does not even hurry. One loop of her tail, and you are back where you started. | hurt
` };
QUESTS.cliffs = { name: 'The Bell in the Storm', shard: 'Silver shard', about: 'One storm has been going round and round the same mountain for a hundred years.', text: String.raw`
== q-cliffs-1 | cliffs | cliffs
The storm sits on the highest needle like a hat. You start to climb. After an hour the snow is flying upward.
* wing | Find a path through the wind
+ {a} feels the air with the tips of {his} wings, and finds a warm thread going up. You all follow it. | xp+3
- The warm thread goes up. Then it goes down, very quickly. | hurt
* might | Break the trail for the others
+ {a} goes first, chest deep in snow, and does not stop until there is no more mountain to climb. | xp+3
- {a} breaks the trail. The trail breaks {a}. | hurt
* frost | Build a stair out of ice
+ {a} breathes one step, and then the next, all the way up, with a handrail. | xp+5 fame+1

== q-cliffs-2 | cliffs | avalanche
The mountain does not want visitors. High above you, a whole slope of snow lets go. In front of it, tumbling over and over, is a dragon of the {rival} Clan.
* wing+1 | Catch the falling dragon
+ {a} snatches the stranger out of the air. "I was trying to stop the bell," gasps the stranger. "It isn't calling the storm. It's calling for *help*." | xp+4 like+2
- {a} misses. The snow catches you both, and it takes an hour to dig out. "Don't stop the bell," coughs the stranger. "Listen to it." | hurt
* wits | Shout which way to roll
+ "LEFT!" The stranger rolls left, and the snow goes by. You all share a fire. "I think the bell is asking for something," says the stranger. | xp+4 like+2
- "LEFT!" shouts {a}. "Your left or my left?" shouts the stranger.
* storm | Roar at the snow
+ {a}'s thunder meets the thunder of the mountain, and the mountain blinks first. | xp+5 like+2 fame+1

== q-cliffs-3 | cliffs | belltower
Here is the heart of the storm. A great bronze bell swings by itself, and with every stroke the lightning jumps. Frozen into the bell's rim is a splinter of silver light.
* wits | Listen for what the bell is trying to say
+ {a} counts the strokes. Three short, three long. It is a call for help. "We're here," {a} tells it. "You can stop now." And it stops. The shard falls into {his} claws, and the sun comes out for the first time in a hundred years. | gems+8 fame+5
- It is much too loud to think. When you wake up, you are at the bottom of the mountain.
* might+1 | Catch the bell, and hold it still
+ {a} wraps {his} whole body around the bronze. It lifts {him} off the ground, twice. And then, slowly, it gives in. The silence is the loudest thing you have ever heard. | gems+8 fame+4
- The bell throws {a} off like a flea. | hurt
* wing+1 | Fly with the lightning, and pluck the shard out
+ {a} waits for the flash, and goes where it has just been. One bright silver splinter comes away in {his} teeth. The storm sighs, and falls apart into ordinary clouds. | gems+8 fame+4
- {a} goes where the lightning is just about to be. | hurt
` };
QUESTS.glass = { name: 'The Mirror Dragon', shard: 'White shard', about: 'In the middle of the Glasswood lives a dragon with everybody else\'s face.', text: String.raw`
== q-glass-1 | glass | glasswood
The trees are showing you things. In one trunk {x} is a hatchling again. In another, {x} is very old. In a third, there is a forest, and nobody in it at all.
* heart | Take each other's tails, and look only at each other
+ {a} keeps talking, about nothing, about breakfast. One by one the pictures go dark. | xp+3 bond
- {a} looks. Just once. It takes the rest of the day to make {him} come away.
* wits | Find the one tree that shows the truth
+ {a} sees a trunk with a tired, muddy party of dragons in it, all pulling faces. "That one," {he} says. "This way." | xp+4
- {a} is quite sure. {a} walks into {himself}.
* shadow | Put out the light, so there is nothing to reflect
+ In the dark, glass is only glass. | xp+5

== q-glass-2 | glass | crystals
The path goes under the roots. At the bottom is a room full of masks, hundreds of them, all made of glass. Every one of them is a dragon that you know. Every one of them opens its mouth. "WHICH OF US IS REAL?"
* wits | "None of you. You're all talking at once"
+ There is an embarrassed silence, and then a tinkling noise, as a hundred masks look at the floor. | xp+4
- "WRONG," say the masks, although {a} has not said anything yet.
* might | Roar, until they ring
+ One long roar. The masks hum, then sing, then burst into glittering dust. | xp+3
- They roar back. In {a}'s own voice. It is horrible.
* fire | Breathe on them, until they soften
+ The faces melt into smooth, blank glass. They look peaceful. | xp+5

== q-glass-3 | glass | mirror
It is waiting for you in the moonlight, and it has {x}'s eyes. In its chest there is a white light. "I can be anyone," it says. "I can be better at being you than you are. So why should I give it to *you*?"
* heart | "Because you have never been anyone. We could help"
+ The glass face changes, and changes again, and then stops on one you have never seen before. "I think," it says slowly, "this one is mine." It holds out the light. It has a new name to choose, and does not need the shard any more. | gems+8 fame+6
- "Help," it says, in {a}'s voice. "Help, help, help." You leave faster than you came.
* might+1 | Fight yourself, and win
+ It knows every move {a} has ever made. So {a} does something {he} has never done. {He} trips over. It copies {him}. And {b} takes the shard. | gems+8 fame+4
- It knows every move {a} has ever made. | hurt
* wits+1 | "Copy this," and tell it a secret
+ {a} leans in, and whispers something. The mirror dragon opens its mouth to say it back, and cannot, because it is true, and it is only true for {a}. The glass cracks from top to bottom, and the light rolls out. | gems+8 fame+4
- It laughs, and tells your secret to every tree in the wood.
` };
QUESTS.rift = { name: 'The Last Smith', shard: 'Red shard', about: 'Someone is still working at the forge in the Cinder Rift. The hammer never stops.', text: String.raw`
== q-rift-1 | rift | rift
There is only one way to the great forge, and it is across the burning river. The stones move about when you are not looking at them. {y} is almost certain that one of them just winked.
* wing | Fly low, between the bursts of fire
+ Whoosh. Wait. Whoosh. Wait. NOW. {a} leads you across with singed whiskers and enormous smiles. | xp+3
- Whoosh. Wait. Wh— | hurt
* wits | Never look away from the stones
+ "Everybody pick a stone, and stare at it," says {a}. The stones sulk, and stay where they are. | xp+4
- {a} has to blink. | hurt
* frost | Make it winter, for one minute
+ {a} breathes. Snow falls on the Cinder Rift, for the first time ever. By the time it has melted, you are over. | xp+5 fame+1

== q-rift-2 | rift | hoard
The outer hall is full of treasure. Crowns, swords, cups, bells, all perfect, all covered in dust. A sign says TAKE ONE. IT WILL TELL ME WHO YOU ARE.
* heart | Take the crooked little cup at the back
+ It was the first thing the smith ever made. Far away, the hammer misses a beat. | xp+5
- {a} reaches for the cup, and knocks over nine hundred crowns.
* wits | Take the sign
+ Far away, the hammer stops. Then somebody laughs, a big, rusty laugh that has not been used for years. | xp+5
- The sign is nailed on. {a} pulls. The wall comes too. | hurt
* might | Take the biggest hammer, and carry it in
+ {a} can hardly lift it. But {he} does, and drags it all the way in, step after step. | xp+4
- {a} can hardly lift it. {a} cannot lift it. {a} is now underneath it. | hurt

== q-rift-3 | rift | smith
She is as big as a hill, and gray with ash. A red light burns in the coals in front of her. "It keeps my forge hot," says the last smith, "and I have eleven thousand things to finish. Why should I stop?"
* heart | "Because everybody who asked for them has gone home"
+ The hammer comes down slowly, and does not go up again. "Have they?" she says. "Oh. What time is it?" She gives {a} the shard, and then she goes outside and looks at the sky for a very long time. | gems+8 fame+6
- "NOT UNTIL THEY'RE FINISHED," she says, and turns up the fire.
* might+1 | "Let us help you finish"
+ You work for nine days. {a} swings the hammer until {he} dreams of it. When the last blade is cooling, she pulls the shard out of the fire with her own claws. "Wages," she says. | gems+12 fame+5
- {a} breaks the anvil on the first swing. "Out," says the smith. "OUT."
* wits+1 | Build her a better fire
+ {a} moves three stones and one pipe. The forge roars white. "Hotter than the shard," says the smith, squinting. "And you did it with *rocks*." | gems+8 fame+5
- {a} moves three stones and one pipe. It is raining bricks. | hurt
` };
QUESTS.starwell = { name: 'The Dragonmoon', shard: '', about: 'The five shards are humming. They all want to go to the same place.', text: String.raw`
== q-star-1 | starwell | door
High in the snow, where the map stops, there is a door in the mountain. Five small circles are cut into the stone. As you come close, all five shards begin to sing.
* wits | Put the shards in the right order
+ Green for the root, blue for the wave, silver for the wind, red for the fire, and white, last of all, for the light. The door does not open. It simply is not there any more. | xp+4
- {a} tries every order there is. The last one works. It would be the last one.
* heart | Let each shard choose its own place
+ {a} opens {his} claws. The shards float up by themselves, like birds going home. | xp+4
- One of the shards is shy. It takes a lot of talking to.
* go | Knock
+ There is a pause. Then somebody, a very long way down, says, "Come in."

== q-star-2 | starwell | starwell
Behind the door there is a lake, as still as a held breath, and it is full of stars. The shards tug toward the water. This is where the Dragonmoon fell. This is where it has to be mended.
* might | Hold the pieces together while they join
+ They are burning cold, and they push apart like angry cats. {a} holds on. {a} holds on. And then there is one light, instead of five. | xp+5
- They fly apart, and everybody has to dive for them. The second time, you all hold on together. | hurt
* wing | Carry them up, and let them fall together
+ {a} flies until the air is thin, and lets go. Five sparks fall, turning round each other, and they hit the water as one. | xp+5
- One of them drifts. {b} catches it on {his} nose.
* heart | Say the names of everyone in {clan}
+ {a} says every name, the old ones and the new ones. With each name the light grows a little rounder. | xp+5
- {a} forgets one. {b} coughs, and says, "Me."

== q-star-3 | starwell | moondragon
Light climbs up out of the water, and it has wings. She is the first dragon there ever was, and the Dragonmoon was her heart. "You mended me," she says. "So you may choose. Where shall I shine?"
* end sky | "In the sky, where everyone can see you"
+ She bends down, and touches her nose to {a}'s forehead. Then she goes up, and up, and up. That night, every dragon in the Shardlands comes out to look. There are two moons in the sky, and there always will be. | fame+20
* end clan | "With us, in our camp"
+ "I have been alone for a very long time," she says. "I would like that." She folds herself up as small as a lantern, and rides home on {a}'s back. From that night on, no hatchling of {clan} is ever afraid of the dark. | fame+20
* end all | "Everywhere. A little piece for every clan"
+ She laughs, and it sounds like bells. "I was broken once by falling. I would like to be broken once by being shared." By morning there is a small warm light in every camp in the Shardlands, even the {rival} Clan's. | fame+20
` };

// The Moon Games, once a year. Three scenes out of these four.
window.GAMES = String.raw`
== g-race | games | games | foe
It is the Race of the Four Winds! Once round the mountain, through the waterfall, and home. The {rival} Clan have won it for six years in a row, and they are stretching where everyone can see.
* wing+1 | Go for the win
+ {a} comes out of the waterfall upside down, and in front. The crowd goes wild. {clan} goes wilder. | gems+6 fame+3
- Second place. By a nose. It was a very long nose.
* wits | Find a short cut that is not against the rules
+ {a} goes *behind* the waterfall. The judges look in the rule book for a long time. Then they clap. | gems+6 fame+2
- It is against the rules.
* heart | Stop to help a dragon who has crashed
+ {a} comes last. {a} also gets the longest cheer of the whole day. | fame+3 like+2
- "I'm FINE," says the dragon who has crashed. "GO!"

== g-pull | games | games | foe
The Great Tail Pull! Two clans, one very long rope, and a mud pit in the middle. The {rival} Clan have a dragon on the end who is wider than a den.
* might+1 | Dig in, and heave
+ HEAVE. The rope creaks. HEAVE. And the {rival} Clan go into the mud, one after another, *plop, plop, plop*. | gems+6 fame+3
- It is very good mud. It is warm, at least.
* wits | Wait until they breathe in, and pull then
+ {a} watches their chests. "Now," {he} says, quite quietly. Six large dragons fly over your heads. | gems+6 fame+3
- {a} watches their chests. {a} forgets to pull.
* thorn | Grow some roots to stand on
+ Nobody can move {clan} today. They might as well be pulling on a forest. | gems+7 fame+3

== g-riddle | games | games | foe
The Riddle Ring. An old, old dragon sits in the middle with her eyes shut. "I have cities, but no houses," she says. "I have forests, but no trees. I have water, but no fish. What am I?"
* wits | "A map!"
+ One eye opens. "Hm," says the old dragon. "Somebody reads." | gems+6 fame+3
- {a} knows this one. {a} definitely knows this one. Time is up.
* heart | Whisper the answer to a nervous little {rival} dragon
+ The little one shouts it out, and is carried round on everybody's shoulders. {a} just smiles. | fame+2 like+3
- The little one is so nervous that it shouts out, "A FISH!"

== g-tale | games | games | foe
Night falls on the Moon Games, and the fires are lit. Each clan sends one dragon to tell a tale. The {rival} Clan's tale had a ghost in it. It was very good.
* heart | Tell the true story of {clan}
+ {a} tells it all, the cold nights and the first egg and the bear. When it ends, nobody moves. Then the whole ring of stones begins to drum. | gems+6 fame+4
- {a} looks at the crowd, and the crowd looks at {a}, and the story goes straight out of {his} head.
* might | Act out the exciting parts
+ {a} plays the hero, and the monster, and the falling tree. There is a bow at the end. There are eleven more bows. | gems+6 fame+3
- {a} plays the falling tree a little too well. | hurt
* shadow | Make the shadows act it out
+ The firelight fills with tiny, perfect dragons made of dark. Even the {rival} Clan gasp. | gems+7 fame+4
`;
