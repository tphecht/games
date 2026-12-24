// The Ember Thief, part two: the five places on the map. story-1.js explains how pages are written.
STORY.push(String.raw`
== s1 | pic: ruins_night | chapter: The Old Stones
Nobody knows who built the Old Stones. The dragons say dragons did. The cats say nothing, and look pleased with themselves.

You land among broken pillars in the moonlight. It seems empty. Then you notice the eyes. There are eyes on the walls. There are eyes under the arch. There must be a hundred cats here, and every one of them is watching you.

{cat?"Do be polite," whispers Three. "These are my family. They are dreadful."}
* Bow your head low and walk in slowly -> s_court | set: kind+1 | pic: eight
* Circle around in the dark and listen first -> s_spy | set: clever+1 | pic: three
* Roar, so they know who they're dealing with -> s_roar | set: bold+1

== s_roar | pic: ruins_night
You roar. It is an excellent roar. It bounces off every pillar.

When the echo stops, all the eyes have gone. The ruins are empty. You wait. You feel rather foolish.

Then something heavy lands on top of your head.

"That," says a voice between your horns, "was *very* loud." It is a large black cat, and he does not get down. "Walk forward, please. The Eight will see you now. No, don't shake. I have claws, and I am standing next to your ears."
* Walk forward, please -> s_court | pic: eight

== s_spy | pic: three | set: north
You press yourself into the shadows. Two cats are arguing on a wall.

"It went north. To the Starwell. I *smelled* it."

"A night dragon, after all this time. Was it alone?"

"No. It was carrying something wrapped in its wings. It kept stopping to breathe on it. Like a mother does."

A tail taps you on the shoulder. A third cat is sitting right behind you. "Are you comfortable?" she asks. "Shall I bring a cushion? Or would you like to come and be introduced?"
* Go and be introduced -> s_court | pic: eight

== s_court | pic: eight
On a high stone sits the oldest cat you have ever seen. She is grey, and she moves as carefully as somebody carrying a full cup.

"I am Eight," she says. "So you will understand if I do not take risks. You want to know something, little dragon. Everybody does. What will you pay?"

The cats lean in.

"You may answer a riddle," says Eight. "Or you may do us a kindness. There is a well, and there is a kitten in it."
* "Ask me the riddle." -> s_riddle | pic: item_stars
* "A kitten? Where is the well?" -> s_well | set: kind+1
* "I don't have time for games. Tell me!" -> s_rude | set: bold+1 | pic: ruins_night
* Three clears her throat. "Grandmother, this one is with me." -> s_wall | need: cat

== s_riddle | pic: eight
Eight shuts her eyes, and says:

"*The more there is of me, the less you see.*
*I fill the cave, I climb the tree.*
*I have no teeth, I have no bite,*
*And yet I'm chased away by light.*

*What am I?*"
? Type your answer | dark, darkness, the dark, the darkness, night, shadow, shadows, black, blackness, a shadow, the night -> s_right | else -> s_wrong
* "I give up. Tell me about the well." -> s_well

== s_right | pic: eight | set: clever+1
"The dark," says Eight, and she opens one golden eye. "Good. You did not even guess *a blindfold*. The last dragon did."

All around you the cats begin to purr. It sounds like far-off thunder.

"You know something about the dark, then," she says. "You know that it is not wicked. It is only a place where you can't see yet. Remember that, when you meet the one you are looking for."

She steps down from her stone, very slowly. "Come. I have a wall to show you."
* Follow Eight -> s_wall | pic: five

== s_wrong | pic: eight
"No," says Eight. The cats sigh. One of them giggles, and is sat upon.

"Think," she says. "You are standing in it. When you light a fire, where does it go?"
? Try again | dark, darkness, the dark, the darkness, night, shadow, shadows, black, blackness, a shadow, the night -> s_right | else -> s_wrong2
* "I give up. Tell me about the well." -> s_well

== s_wrong2 | pic: ruins_night
"No," says Eight kindly. "It is *darkness*, child. Never mind. A riddle is only a door. If you cannot open it, you walk around the house."

She nods toward an old stone ring in the grass. From far down inside it comes a very small, very cross meow.

"The well," says Eight. "Quickly, now."
* Go to the well -> s_well

== s_rude | pic: ruins_night
There is a hiss like a hundred kettles. When it stops, you have a scratch on your nose, and a great many cats have their backs to you.

"No time," says Eight. "How sad. We have nothing *but* time, and we could have given you some."

She turns away. The eyes go out, one pair after another. In a moment there will be nobody left to ask.
* "Wait. I'm sorry. I'm scared, that's all. Let me help." -> s_well | set: kind+1
* Leave. You'll find the truth without them -> next | pic: item_stars

== s_well | pic: well
The well is dry, narrow and very deep. At the bottom a pale kitten is sitting with her tail around her toes.

"I'm not stuck," she calls. "I'm exploring."

{f=thorn?You ask the roots, and they weave themselves into a ladder.|You climb down with your back against one side and your claws against the other.} As you reach the bottom, your light falls on the stones. Somebody has carved five dragons there, in a ring. Not four. *Five.*

"That's the one we're not meant to talk about," says the kitten. "I talk about it all the time."
* Carry her up on your back -> s_wall | set: five

== s_wall | pic: five | set: five
Behind the arch there is a painted wall. A red dragon. A green one. A white one and a gold one. And in the middle, higher than the rest, a dragon the color of midnight.

"There were five flights," says Eight. "The fifth was Dusk. They guarded the Ember, and they loved it. But three hundred years ago the first Warden wanted it for herself. She drove the Dusk Flight out into the snow. Then she had their name cut from every stone and every book."

"So nobody would remember," you say.

"Nobody *did*," says Eight. "Except us."
* "What is the Ember, really?" -> s_truth | pic: ember_close
* "There's going to be a war. Will the cats help stop it?" -> s_help | set: cats | pic: cats_night
* "It's peaceful here. Could I... stay?" -> s_stay | pic: e_cats

== s_truth | pic: eight | set: truth aurel
Eight looks at you for a long time.

"You have felt it breathe," she says. "Fire does not breathe. Things that are *alive* breathe."

She leans close, until her whiskers touch your cheek. "It is an egg, little dragon. It is the last egg of the sunwyrms. It has been trying to hatch for three hundred years. And your wardens have been warming their feet on it."

You cannot think of anything to say.

"It has a name," Eight whispers. "The Dusk Flight used to sing it to sleep. *Aurel.* Remember that. There is a door that will ask you."
* Remember it. AUREL -> s_leave

== s_help | pic: cats_night
"Cats," says Eight, "do not fight in dragon wars."

A hundred cats look at the ground.

"However," she says, "four hundred pairs of steel claws have been made. Soldiers must take them off to sleep. And sometimes, in the night, things get *lost*." She smiles. It is a small smile with a lot of teeth in it. "Go to the battlefield when the moon is full. If you need us, say so to the dark. We will be nearby."
* Thank her -> s_leave

== s_leave | pic: three
{cat?Three is waiting for you under the arch. "Well?" she says. "Did they tell you embarrassing stories about me? They're all true."|A wildcat is waiting for you under the arch. She is striped like firelight. "I'm Three," she says. "I'm bored, and you look like trouble. I'd like to come."}

Behind you the hundred pairs of eyes blink once, all together. It is how cats say goodbye. Or good luck.
* "Come on, then, Three." -> next | set: cat | pic: camp
* "I can't put you in danger. Stay here." -> next | need: !cat | pic: item_stars

== s_stay | pic: e_cats
Eight does not laugh at you.

"You could," she says. "There is sun on the south wall every morning. Nobody here would ever ask you to be great. We would even give you a number. You would be One."

It sounds wonderful. It sounds like the end of being frightened.

"But I will not lie to you," says the old cat. "The snow will reach us too, in time."
* "No. I have to finish this. What is the Ember?" -> s_truth | set: bold+1 | pic: ember_close
* "Then I'll be One." Stay with the cats -> end_cats
`);
STORY.push(String.raw`
== d1 | pic: shore | chapter: The Drowned Library
At the edge of the sea there is an arch, and through the arch there are stairs. They go down into the water, and they do not stop.

On a rock sits a very old Tide dragon with spectacles on his nose. "I'm Quill," he says. "Librarian. We're open. We're *always* open. Nobody ever comes."

He points down through the green water. "Every book in the Shardlands is there, carved on stone so it can't be burned. Mind the third stair. And mind the leviathan."
* Dive in. You were born for this -> d_hall | need: f=tide | lock: Tide dragons only | set: tideswim | pic: tide_face
* Ask Quill to lend you an air shell -> d_shell | set: kind+1 | pic: item_shell
* Take a huge breath and jump -> d_dive | set: bold+1 | pic: leviathan
* "Mind the *what*?" -> d_ask | set: clever+1 | pic: leviathan

== d_ask | pic: shore
"The leviathan," says Quill. "Large. Lots of teeth. She came to the library before I did. She got caught in the old harbor chain, oh, forty years ago, and she's been in a mood ever since."

"Has anybody tried to get her out?"

Quill takes off his spectacles and wipes them. "Do you know," he says slowly, "I don't believe anybody has ever *asked* that."
* Borrow an air shell and go down -> d_shell | pic: item_shell

== d_shell | pic: item_shell | set: shell
Quill lends you a curly shell as big as your head. When you hold it to your nose, it is full of air. It smells of summer.

"It holds one hour," he says. "I'd like it back. It was my sister's."

You promise. Then you walk down the stairs, and the sea closes over you like a cold green door.
* Down to the library -> d_hall

== d_dive | pic: leviathan
Down. Down. Your chest is burning. You see a window and kick toward it, and then the wall *moves*.

It is not a wall. It is a side, covered in scales, and it goes on and on. A huge eye opens. It looks at you.

You shoot through the window in a cloud of bubbles. Inside there is a pocket of trapped air, thank goodness. You lie on the stone floor and cough up a small fish.

"Most people," says Quill, swimming in after you, "use the stairs."
* Look around the library -> d_hall | set: sawlev

== d_hall | pic: library
Oh.

There are shelves higher than houses. A glowing pearl floats overhead like a small moon. Every shelf is packed with stone books, and little silver fish swim in and out of the stories.

"Kings and wars on the left," says Quill. "Wardens and laws on the right. The shelf at the back has no name. I've always wondered about that."

From somewhere behind the wall comes a long, sad groan. All the fish hide.
* Read about the Wardens and their laws -> d_ward | set: clever+1 | pic: item_letters
* Go to the shelf with no name -> d_slab | pic: slab
* Follow the sound -> d_lev | set: bold+1 | pic: leviathan

== d_ward | pic: library | set: five
You find it on the lowest shelf, turned to face the wall. It is a law, signed by the very first Warden.

*THE FIFTH FLIGHT IS NO MORE. LET THEIR NAME BE CUT FROM EVERY BOOK. LET NO ONE SAY WHERE THE EMBER CAME FROM. LET NO ONE SAY WHAT IT IS.*

Below are the names of every High Warden since. Each one has signed to say that they have read it. The last name, in fresh sharp letters, is *Corvane*.

"She knows," you say. "She's always known."

"If that stone leaves this room," says Quill quietly, "she'll drown what's left of my library."
* Take the stone. The world needs to see it -> d_take | set: proof | pic: item_letters
* Leave it here. You'll remember every word -> d_leave | set: quill kind+1
* Put it back, and go to the shelf with no name -> d_slab

== d_take | pic: library
You put the stone in your bag. It is as heavy as a door.

Quill does not try to stop you. He only straightens the books on each side, so that the gap does not show.

"I've kept them safe for sixty years," he says. "I never thought about what for." He pushes his spectacles up his nose. "Go on, before I remember that I'm a coward. But go past the back shelf, first. I think you had better see it."
* Go to the shelf with no name -> d_slab | need: !truth
* Swim for the surface -> d_out

== d_leave | pic: library
You put the stone back in its place, and Quill lets out a long breath. Bubbles go up like a string of pearls.

"Thank you," he says. "Most people take. You know, when I was young I meant to do something brave. I kept waiting to feel ready."

He looks at the dark window, and stands up a little straighter. "When the moon is full, look for me," he says. "I may be late. I'm old. But I shall *come*."
* Go to the shelf with no name -> d_slab | need: !truth
* Swim for the surface -> d_out

== d_slab | pic: slab | set: truth aurel
There is only one stone on the shelf with no name. {f=tide?Your eyes shine in the deep dark, and you can read every line.|You hold up the pearl to see.}

It is a picture. An egg, with a small dragon curled up asleep inside. Rays of light come out of it, like the sun.

*THE LAST SUNWYRM. Her name is AUREL. She will hatch when the fire of all the flights is given to her. If she is kept, and not hatched, her warmth will leak away, a little each year. When it is gone, she will be gone.*

You read it twice. The Ember is not a thing. The Ember is a *who*.
* Go. There isn't much time -> d_out
* Read on. There is so much more to learn here... -> d_stay | need: clever>2 | lock: You need to be more clever

== d_lev | pic: leviathan
Behind the library the water is black. Then a light comes on. Then a hundred lights, all along a body as long as a river.

The leviathan opens her mouth. You could walk into it without bending your neck. But there is a rusty chain wound around her, so tight that her scales have grown over it. Every time she moves, it bites.

She is not in a mood. She is in *pain*.
* Swim up to the chain and start to work it loose -> d_free | set: kind+1
* Bite right through the rusty link -> d_free | need: bold>2 | lock: You need to be bolder
* Back away slowly, and go to the nameless shelf -> d_slab

== d_free | pic: leviathan | set: lev
The teeth come very close. You keep talking the whole time, in the voice you would use for a frightened horse. "Nearly. Nearly. I know. Hold still."

The last link snaps. Forty years of chain slide down into the dark.

The leviathan does not move at first, as though she can't believe it. Then she puts the tip of her enormous nose against your chest, as gently as a feather. Her lights ripple from end to end, blue and gold.

She will know you again. You are quite sure of that.
* Go back in, to the shelf with no name -> d_slab

== d_stay | pic: library
There are ten thousand books here. Quill is old. There is nobody to take his place.

"I could teach you," he says shyly. "You have the eyes for it. You could spend your whole life here, and never read the same page twice."

You think of the war, and the snow. You think of all these words down here in the dark, waiting for someone to care.
* "One day, maybe. Today I have somebody to save." -> d_out | set: quill
* "Teach me." Stay in the Drowned Library -> end_library

== d_out | pic: shore
You climb out into the cold air. {shell?You give Quill his sister's shell. He holds it to his ear for a moment before he puts it away.|Quill lends you a towel. It is wet.}

There is ice at the edge of the sea. It creaks, and grows a little as you watch.

{cat?Three has caught four fish and is guarding them. "You smell of books," she says. }{rook?"You were gone an *hour*," says Rook. He has been pacing. There is a groove in the sand.}
* Travel on -> next | pic: camp
`);
STORY.push(String.raw`
== t1 | pic: storm | chapter: Thunder Pass
There is always a storm in Thunder Pass. It has been going round and round between the cliffs for longer than anyone can remember, like a dog guarding a door.

On the far side stands a tower. In the tower hangs the Storm Bell. They say that when it rings, it can be heard in all four lands at once.

Lightning hits the cliff beside you. Your ears ring. {rook?Rook has gone very quiet. He is holding his torn wing close.}
* Fly straight through the storm -> t_fly | set: bold+1 | pic: storm_eye
* Cross on the old rope bridge -> t_bridge | pic: bridge
* Count the seconds between flashes, and find the pattern -> t_count | set: clever+1 | pic: item_stars

== t_count | pic: storm
Flash. One, two, three, *boom*. Flash. One, two, three, four, *boom*. You sit in the rain and count until you are sure.

It goes in a circle. Every seventh flash, there is a gap, and the wind drops. For about as long as it takes to say your own name ten times, Thunder Pass is almost calm.

Five. Six. *Seven.*
* Go! Over the rope bridge while it's calm -> t_bridge | set: calm
* Go! Up through the middle, on your wings -> t_eye | pic: storm_eye

== t_fly | pic: storm
> t_eye | need: f=gale
> t_eye | need: bold>2
> t_crash

== t_crash | pic: storm
The wind picks you up like a leaf, and it is not careful with you. Up is down. The cliff is suddenly *there*.

You hit it, and slide, and catch hold of something. It is a step. There is a stair cut into the rock. Every part of you aches.

"Nobody flies it the first time," somebody calls down from above. "Come up, before you're cooked!"
* Crawl up the stair to the tower -> t_tower | set: hurt | pic: bell

== t_eye | pic: storm_eye
You stop fighting. That is the trick of it. You lean, and the storm takes your weight and *throws* you, up and round and up...

...into silence. You are in the eye of the storm. The clouds go round you like white walls, and the sky above is a deep, clean blue. There are other dragons here! Gales, wild ones, who never land. They laugh, and roll in the light.

*Stay,* they call. *There's no war up here! There's no winter! Just fly!*
* Dive for the tower. You have a job to do -> t_tower | set: rode | pic: bell
* Fly with them, and never come down -> end_storm

== t_bridge | pic: bridge
The bridge is made of rope, old boards and hope. {calm?The wind has dropped, just as you counted.|It swings like a skipping rope.}

Halfway over, you see somebody hanging from the broken part. She is a young Gale messenger, and one of her claws is slipping. Her mail bag has burst, and the letters are blowing away. The seals on them are red, with a crown. They are from High Warden Corvane.

You have time to grab one thing.
* Grab the messenger! -> t_save | set: gale kind+1 | pic: gale_face
* Grab the letters! -> t_letters | set: letters | pic: item_letters
* Grab both. You're quick enough -> t_both | need: f=gale | lock: Gale dragons only | set: gale letters bold+1
* Send a root to catch her, and snatch the letters -> t_both | need: f=thorn | lock: Thorn dragons only | set: gale letters clever+1
* "Three, the letters!" Then jump for the messenger -> t_both | need: cat | set: gale letters clever+1 | pic: three

== t_save | pic: bridge
Your claws close around hers. For a moment you are both hanging over nothing at all. Then you heave, and you roll together onto the boards.

The letters whirl away into the storm, like white birds.

"You could have had those," the messenger pants. "Those were secret. Those were *important*."

"So are you," you say.

She looks at you for a while. "I'm Swift," she says. "I've got forty cousins, and every one of them owes me a favor. Now I owe *you*."
* Walk her up to the tower -> t_tower | pic: bell

== t_letters | pic: item_letters | set: suspect shame
You lunge, and your claws close on paper.

Behind you a rope snaps. There is a thin cry, going down.

You look over the edge, and your heart stops. Then you see her, far below, caught in a thorn bush on a ledge. She is alive. She shakes one fist at you. You deserve that.

The letters are in your bag. They order four hundred pairs of steel claws. They tell the generals to get ready for war. The date on them is *a month before the Ember was stolen*.
* Go on to the tower, with hot cheeks -> t_tower | pic: bell

== t_both | pic: item_letters | set: suspect
It is the fastest thing you have ever done. {f=thorn?A root whips out of the cliff and wraps around the messenger's waist.}{f=gale?You fold your wings, drop, and catch her in midair.} A moment later you are all lying on the far side in a heap, with wet paper stuck to your noses.

"I'm Swift," gasps the messenger. "I've got forty cousins, and we all owe you now."

You smooth out a letter and read it. It orders four hundred pairs of steel claws, ready for war. The date on it is *a month before the Ember was stolen*.
* Take the letters up to the tower -> t_tower | pic: bell

== t_tower | pic: bell
At the top of the tower sits a white Gale dragon, as thin as a coat hanger. Behind her hangs a bell as big as a house.

"Isolde," she says. "I keep the bell. It's been rung three times in a thousand years, and each time, every dragon who heard it stopped what they were doing. Even the ones who were hitting each other."

She tilts her head. "I saw your night dragon, you know. Flying north, to the Starwell. Slow and low. She was hurt."

*Stopped what they were doing,* you think. Four armies. One bell.
* Show her Corvane's letters -> t_yes | need: letters | set: bell | pic: item_letters
* Show her the stone from the library -> t_yes | need: proof | set: bell | pic: item_letters
* Tell her what the Ember truly is -> t_yes | need: truth | set: bell | pic: ember_close
* "Please. My friends will be in that war." -> t_yes | need: kind>2 | lock: You need to be kinder | set: bell | pic: battle
* Pull the rope yourself, right now -> t_pull | set: bold+1
* Thank her, and go -> next | pic: camp

== t_yes | pic: bell
Isolde is silent for so long that you think she has fallen asleep.

"I was a soldier once," she says. "In the last war. I kept hoping somebody would ring this bell. Nobody did." She lays one thin claw on the metal, and it hums. "So afterward I came up here. To make sure that next time, someone would."

She looks you in the eye.

"When the moon is full, get between those armies. Then look toward the pass and spread your wings. I've got good eyes. I'll ring it so hard that they'll feel it in their *teeth*."
* Travel on -> next | pic: camp

== t_pull | pic: bell
You grab the rope. Isolde's tail lands on it like an iron bar.

"No," she says. "Ring it now, and tonight they all stop, and look around, and go back to sharpening their claws. Ring it at the *right time*, and it might do some good. That's the whole secret of bells. And of most things."

She does not seem angry. "You've got a loud heart," she tells you. "Come back when you've got a reason to go with it. Or give me one now."
* "The High Warden planned this war. I can prove it." -> t_yes | need: letters | set: bell | pic: item_letters
* "It's an egg. The Ember is alive." -> t_yes | need: truth | set: bell | pic: ember_close
* "I don't want anyone to die. Isn't that a reason?" -> t_yes | set: bell kind+1 | pic: battle
* You have no answer. Travel on -> next | pic: camp
`);
STORY.push(String.raw`
== g1 | pic: glasswood | chapter: The Glasswood
Three hundred years ago there was a battle here, and it burned so hot that the whole forest turned to glass.

Nothing rustles. Nothing sings. The trees are clear and green-blue, and the moon shines through them. When you take a step, the grass goes *tink*.

On the ground there is a trail of golden drops. They are glowing. You touch one, and it is warm. Something has been leaking light.
* Follow the golden drops -> g_drops | set: clever+1 | pic: vesper
* Go carefully, and tread on nothing -> g_statue | set: kind+1 | pic: glass_dragon
* Put your claw on one of the trees -> g_touch | set: bold+1 | pic: glass_touch

== g_touch | pic: glass_touch
The tree is humming. You can feel it all the way up your arm. It is the most beautiful sound that you have ever heard. It sounds like everyone you love, all talking softly in another room.

You could just stand here a little longer.

You look down. The tips of your claws have turned to glass.
* Pull away! -> g_pull
* Listen, only for a moment more... -> g_touch2 | pic: e_glass

== g_touch2 | pic: glass_touch
*Stay,* hums the forest. *We were so frightened, and now we are not. We were so tired, and now we rest.*

It does not hurt. That is the strange thing. The glass is up to your elbow now, clear and shining, with one small star caught inside it.

{cat?"{name}," says Three, from very far away. "{name}! *Look at me!*"}{rook?Somebody is shouting. Somebody is pulling on your tail. It might be Rook.}

This is the last moment when you could still choose.
* Tear yourself free! -> g_pull | set: bold+1
* Close your eyes, and listen -> end_glass

== g_pull | pic: glasswood
You wrench your arm back. There is a crack like breaking ice, and you fall over in the tinkling grass.

One of your claws is still made of glass. It will always be glass now. When you hold it to the light, you can see right through it. It is rather beautiful. It is also a very good reminder.

"Don't touch the trees," you say out loud, to nobody in particular.
* Go on, deeper into the wood -> g_statue | set: glassclaw | pic: glass_dragon

== g_statue | pic: glass_dragon
In a clearing stands a dragon made of glass. He is not carved. You can tell. He was *alive* once, and the fire caught him just as he turned to protect something. On his chest is a badge: five wings, joined in a star.

At his feet there is a lantern, and it is still burning, after three hundred years.

You look closer, and the back of your neck prickles. There is a tiny patch of mist on the glass by his nose. It fades. It comes back.

He is breathing.
* Breathe your fire on him, slow and gentle -> g_wake | need: f=cinder | lock: Cinder dragons only | set: kind+1 | pic: forge_fire
* Sing the name the cats taught you: Aurel -> g_wake | need: aurel | pic: slab
* Curl up beside him and share your warmth -> g_warm | set: kind+1 | pic: camp
* Take the lantern, and follow the golden drops -> g_drops | set: lantern | pic: item_lantern

== g_warm | pic: glass_dragon
You feel silly. You are hugging a statue. But you wrap your wings around him and lean your cheek on the cold glass, and you think about warm things: soup, and sunny rocks, and the way your mother laughs.

You stay until your teeth chatter.

*Drip.* Something wet falls on your nose. There is a tear on the glass dragon's face. And very slowly, with a noise like a frozen pond, his head begins to turn.
* Hold on. Don't let go -> g_wake

== g_wake | pic: glass_dragon | set: truth aurel lantern orrin
"Is it... over?" says the glass dragon. His voice sounds like someone running a finger around a cup. "Did we save her?"

"Save who?"

"Aurel," he says. "The little one. In the egg." He tries to smile, and his cheek chimes. "I am Orrin, of the Dusk Flight. They wanted to put her in chains to keep themselves warm. We tried to stop them. I think... we did not."

He pushes the lantern toward you with one stiff claw.

"Take my star. When the door in the north is dark, show it this. And tell her that somebody stayed."
* Promise him. Then follow the golden drops -> g_drops

== g_drops | pic: vesper | set: met
The drops lead to a hollow in the rocks, and there she is.

She is smaller than you expected. The thief who stole the Ember is hardly older than you are. She lies in the snow with one wing torn and her body curled around the egg. Golden light is leaking out of the cracks. Each time it drips, she flinches.

{cried?*It was crying,* Burr had said. *It said sorry.*}

She sees you, and shows her teeth. She is far too tired for it to be frightening.

"Please," says the night dragon. "Please. I only need one more day."
* "Let me look at that wing." -> g_help | set: vesp+2 kind+1
* "What are you doing with the Ember? Tell me the truth." -> g_talk | set: vesp+1 clever+1 | pic: ember_close
* Leap for the Ember! -> g_grab | set: bold+1 | pic: storm_eye

== g_help | pic: vesper | set: truth
You tear a strip off your {rook?map|blanket} and tie up the torn wing. She watches you the whole time, waiting for the trick. There is no trick.

"I'm Vesper," she says at last. "I'm the last one, I think. The last of Dusk." She lays her chin on the shell. "I could hear her, in my sleep. She's in there. She's *alive*, and they had her on a chain. So I went and got her."

"The whole world is freezing," you tell her.

"I know," Vesper whispers. "I know. I didn't know it would be this bad." She shuts her eyes. "Come to the Starwell when the moon is full. Help me. Or stop me. But *come*."
* Promise her you'll be there -> next | set: north | pic: camp

== g_talk | pic: vesper | set: truth
"It's not an ember," she says. "It's an egg. Listen."

She moves her wing aside. You put your ear against the hot black shell. *Thump*, it goes. *Thump. Thump.*

"She's a sunwyrm. The last one," says the night dragon. "They've kept her in chains for three hundred years, so she can't hatch. And all her warmth is leaking out. That's what's been heating your mountain. *That's* your spring. I'm Vesper, and I'm taking her home, to the Starwell. When the moon is full, she can hatch."

"And if you're wrong?"

"Then I've killed everyone," Vesper says. "Do you think I don't know that?"
* Let her go, and think very hard -> next | set: north | pic: camp

== g_grab | pic: glasswood
You leap. She is hurt, but she is quick, and she is desperate. Her tail knocks you flat. By the time you can see straight, she is in the air, with the egg held tight against her heart.

"You're just like the rest of them!" she screams. She is crying. Golden drops fall behind her, over the glass trees, toward the north.

You are left lying in the tinkling grass. Your chest hurts, and it isn't only from the tail.

You had thought that a thief would look more like a thief.
* Get up, and travel on -> next | set: north vesp-1 | pic: camp
`);
STORY.push(String.raw`
== f1 | pic: forge | chapter: The Iron Forges
You can hear the Iron Forges from a mile away. *Clang. Clang. Clang.* Smoke stands over the hills like a second mountain.

Inside, the furnace roars, and dragons hammer all day and night. There are rows and rows of steel claws, enough for four armies. On every one there is a tiny crown. High Warden Corvane's mark.

"All sides are buying from the same shop," {rook?mutters Rook|you think}. Something about that is very wrong.
* Walk in through the fire door. Heat can't hurt you -> f_ferro | need: f=cinder | lock: Cinder dragons only | set: bold+1 | pic: ferro
* Pick up a hammer and pretend you work here -> f_work | set: clever+1 | pic: item_claws
* Wait until dark, and put the furnace out for good -> f_sab | set: bold+1 | pic: forge_fire
* Show the guard your silver collar -> f_ferro | need: app | pic: ferro

== f_work | pic: item_claws
You hammer. It is hot, and heavy, and you are not very good at it. The dragon beside you is about nine years old, and he is much better.

"You're holding it wrong," he tells you. "I'm Clinker. Don't let Ferro see that one, it looks like a spoon."

"Do you like making these?" you ask.

He stops for a moment. "I used to make bells," he says. "Little ones, for sleds." He looks at the pile of claws. "I try not to think about where they go."

A shadow falls across you both.
* Look up -> f_ferro | set: kind+1 | pic: ferro

== f_ferro | pic: ferro
Ferro, the master smith, is the biggest dragon you have ever met. She is old and iron-grey. She picks up your work and looks at it.

"This is terrible," she says. "You're no smith. So you're a spy, or a fool." She sits down with a clank. "Doesn't matter. I'm not proud of any of it. Four hundred pairs. I told myself that somebody else would make them if I didn't."

She turns the claw over and over. "That's what we always tell ourselves, isn't it?"
* Show her the letters. The war was planned -> f_stop | need: letters | set: forge | pic: item_letters
* Tell her what the Ember is -> f_stop | need: truth | set: forge | pic: ember_close
* "So stop. You could just stop." -> f_stop | need: kind>2 | lock: You need to be kinder | set: forge | pic: item_claws
* "Have you ever made anything strange for the Warden?" -> f_chain | set: clever+1 | pic: item_key
* Ask her for a set of claws for yourself -> f_arm | set: armed | pic: item_claws

== f_arm | pic: item_claws
Ferro fits the steel claws to your feet without a word. They are perfect. They weigh hardly anything. You feel twice as big.

"There," she says. "Now you're just like everyone else."

She does not say it in a nice way, or a nasty way. She only says it. Then she goes back to her anvil, and she does not look at you again.
* Say sorry, and take them off -> f_ferro2 | set: -armed kind+1 | pic: ferro
* Keep them. You may have to fight -> next | set: bold+1 | pic: camp

== f_ferro2 | pic: ferro
Ferro looks at the claws on the floor. Then she looks at you.

"Forty years I've been handing those over," she says. "You know how many people have ever handed them back?"

She holds up one claw. It is not even a whole number, you realize. It is just her, pointing at you.

"One," says Ferro. "Ask me something. Anything you like."
* "What's the strangest thing you ever made?" -> f_chain | pic: item_key
* "Will you stop making them?" -> f_stop | set: forge

== f_chain | pic: item_key | set: key chain
Ferro's hammer stops in the air.

"Ten years back," she says slowly. "Corvane had me mend a chain. Cold iron, the kind that drinks heat. It was to go around something big. Round, like..." She holds up her claws in the shape of an egg. "And when I touched the old links, I heard a voice. A tiny one. It asked me if it was *time yet*."

She goes to a box, and takes out a long silver key.

"I've not had one good night's sleep since. There's still a cuff of that iron on it, wherever it is now. This'll take it off. You do it. I never dared."
* Take the key, and ask her to stop making claws -> f_stop | set: forge | need: kind>1
* Take the key and go -> next | pic: camp

== f_stop | pic: ferro
Ferro stands up. She walks to the great bell-rope by the furnace, and pulls it. *CLANG.* All the hammers stop.

"Tools down!" she roars. "We're done!"

Nobody moves. "But the High Warden..." says someone.

"She can come here and make them *herself*," says Ferro. "I want sled bells. I want soup pots. I want something I can look at in the morning." She glares around the hall, with tears running down into her iron beard. "Well? Who's with me?"

Little Clinker is the first one to drop his hammer. After that you cannot hear anything over the cheering.
* Travel on, with your ears ringing -> next | pic: camp

== f_sab | pic: forge
After dark you creep to the great water tank above the furnace. One good kick, and it will pour down and drown the fire.

You kick.

But hot iron and cold water do not like each other. There is a bang like the end of the world. Burning coals fly everywhere, and the wooden racks catch fire.

And then you hear it. There are dragons still inside. *Small* ones. The apprentices sleep under the workbenches.
* Go back in for them! -> f_rescue | set: kind+1 bold+1 | pic: forge_fire
* Run, before somebody sees you -> f_run | set: shame | pic: item_stars

== f_rescue | pic: forge_fire | set: forge key
You go in. {f=cinder?The flames slide off your scales, but the falling beams do not.|It is like flying into the sun.} You carry them out two at a time, coughing, with sparks in your {f=thorn?thorns|wings}. Six. Eight. Nine.

"Clinker!" somebody cries. You go back once more.

Afterward a huge, iron-grey dragon stands over you. She has counted them all twice. "You started that fire," says Ferro, the master smith. "And you went back into it. I don't know if I should thump you or thank you."

In the end she gives you a silver key. "It opens a cuff of cold iron that I should never have made," she says. "You'll know it when you see it. As for claws, there'll be no more made *here*."
* Travel on, smelling of smoke -> next | pic: camp

== f_run | pic: forge_fire
You run. Behind you the sky turns orange.

From the top of the hill you look back. A huge grey dragon is carrying the little ones out, over and over. You count along with her. Six. Eight. Nine. Ten.

They are all safe. You sit down in the snow, and shake.

There will be no more steel claws. You stopped them. It is what you wanted. You wonder why you feel like the villain in somebody else's story.
* Travel on, and don't talk about it -> next | set: delay | pic: camp
`);
