// The Ember Thief, part one. How to write a page:
//
//   == id | pic: picture | set: things that become true
//   Words for the page. A blank line starts a new paragraph.
//   {name} is the reader's dragon. {cat?shown if cat is true|shown if not}. [word] can be tapped for its meaning.
//   * What the choice says -> page it goes to | need: what must be true | lock: shown instead of hiding it | set: ... | pic: ...
//   ? A question she types an answer to | answer, answer -> page | else -> page
//   > page | need: ...      (goes straight on to the first page that fits; the picture never shows)
//   ! ending id
//
// "need" and "set" are lists with spaces: cat  !cat  f=gale  kind>2  |  cat  -cat  kind+1
window.STORY = [];
STORY.push(String.raw`
== home_cinder | pic: home_cinder | chapter: The Longest Night
You are {name}, a young dragon of the Cinder Flight. You were hatched on warm stone, beside a river of [lava], and you have never once been cold.

Tonight that matters. It is the longest night of the year, and every flight in the Shardlands is flying to Mount Hearth to see the Ember.

You are almost ready to leave when you hear a crash. Old Kettle has dropped his whole cart of coal into a crack. He is going to be late, and the ledge under him is crumbling.
* Walk through the lava and lift the cart from below -> summons | set: bold+1 home_bold | pic: ember_close
* Work out which rock will hold, and build a ramp -> summons | set: clever+1 home_clever | pic: cinder_face
* Leave the coal. Offer Kettle a ride on your back -> summons | set: kind+1 home_kind | pic: north

== home_tide | pic: home_tide | chapter: The Longest Night
You are {name}, a young dragon of the Tide Flight. You were hatched in the drowned city, where the towers wear coral and the streets are made of blue light.

Tonight you must leave the water. It is the longest night of the year, and every flight in the Shardlands is flying to Mount Hearth to see the Ember.

You are almost at the surface when you see a silver shape twisting in an old net. It is a young shark. It has a great many teeth, and it is very frightened.
* Swim straight in and rip the net apart -> summons | set: bold+1 home_bold | pic: leviathan
* Find the one knot that holds the whole net shut -> summons | set: clever+1 home_clever | pic: slab
* Sing to it until it is calm, then free it slowly -> summons | set: kind+1 home_kind | pic: tide_face

== home_gale | pic: home_gale | chapter: The Longest Night
You are {name}, a young dragon of the Gale Flight. You were hatched on a cliff so high that clouds slept in your nest.

Tonight the wind smells of snow. It is the longest night of the year, and every flight in the Shardlands is flying to Mount Hearth to see the Ember.

You are stretching your wings when a small voice floats up from below. Your cousin Pip has tried to fly down the Needle alone, and now he is stuck on a ledge the size of a dinner plate.
* Dive down the Needle at full speed and snatch him up -> summons | set: bold+1 home_bold | pic: storm_eye
* Tell him when to jump, by reading the gusts of wind -> summons | set: clever+1 home_clever | pic: gale_face
* Land beside him and stay until he feels brave again -> summons | set: kind+1 home_kind | pic: ledge

== home_thorn | pic: home_thorn | chapter: The Longest Night
You are {name}, a young dragon of the Thorn Flight. You were hatched among the roots of trees so old that they have names, and tempers.

Tonight even the trees are restless. It is the longest night of the year, and every flight in the Shardlands is flying to Mount Hearth to see the Ember.

You are at the edge of the wood when you feel a thump through the ground. Then another. A huge old boar has fallen into a pit, and he is furious about it.
* Jump into the pit and shove him out -> summons | set: bold+1 home_bold | pic: thorn_face
* Ask the roots to grow into a set of stairs -> summons | set: clever+1 home_clever | pic: glass_touch
* Drop him some acorns and wait until he trusts you -> summons | set: kind+1 home_kind | pic: camp

== summons | pic: council
{home_bold?It works, though you will have bruises tomorrow. "You are either very brave or very silly," you are told. "Try to find out which."}{home_clever?It works on the first try. You pretend that you are not surprised.}{home_kind?It takes a long time, but it works. Some things cannot be hurried.}

Then you fly. By midnight you are inside Mount Hearth, squeezed into the great hall with a thousand other dragons. Cinder, Tide, Gale and Thorn sit as far from each other as they can. The four flights have never been friends.

But everyone looks at the same thing. In the middle of the hall, above the fire pit, hangs the Ember.
* Go closer -> ember

== ember | pic: ember_close
It is bigger than you are. Its shell is black, and fire moves in the cracks. For three hundred years its heat has flowed out through the mountain and kept the great winter away.

"Without the Ember," says a voice, "there would be no spring. No rivers. No us."

High Warden Corvane walks out of the shadows, white as bone, with a crown of golden horns. "Tonight we give thanks," she says. "Tonight we remember who keeps you safe."

You are close enough to feel something strange. The heat of the Ember comes and goes. Comes and goes. It is almost like breathing.

And then every fire in the hall goes out.
* Look up! -> dark | set: breath

== dark | pic: ember_out
A shape drops through the hole in the roof. It is a dragon, but the wrong color for any dragon. It is black, and there are stars on it.

It closes its claws around the Ember. The chains snap like thread. For one moment the stranger looks down, and you could swear it is afraid.

Then it is gone, up into the night, and it takes all the warmth in the world with it. A thousand dragons begin to scream.
* Race to the fire pit, where the thief stood -> pit | set: bold+1
* Stand still and watch the crowd -> crowd | set: clever+1
* Somebody small is crying under the rubble. Help! -> little | set: kind+1

== pit | pic: scale | set: scale
You shove through a wall of wings and slide into the pit. The stones are still hot. The broken chains are swinging.

Something glitters in the ash. You pick it up. It is a scale, black and smooth as glass, and tiny points of light move deep inside it.

You know the scales of all four flights. This does not belong to any of them.

It is warm. And it is pulling, very gently, to the north.
* Hide it under your wing and listen -> blame

== crowd | pic: warden | set: suspect scale
Everyone is shouting. Everyone is looking up. So you look at faces instead.

Fear. Fear. Anger. Fear. And then High Warden Corvane, standing perfectly still. She does not look frightened. She does not look surprised. She looks like someone doing a sum in her head.

She bends, picks something out of the ash, and drops it quickly, as if it had burned her. When she turns away, you slip over and look.

It is a scale, black as glass, with stars inside it. It does not belong to any flight you know.
* Take it before anyone else sees -> blame

== little | pic: hatchling | set: cried scale
A pillar has fallen. Underneath, in a gap no bigger than a barrel, is a very small Thorn dragon with very big eyes. You dig until your claws ache, and she wriggles free.

"I'm Burr," she says. "I saw it. I saw the night dragon."

"What did it look like?"

"Sad," says Burr. "It was crying. It said *sorry*. It said sorry to the Ember." She opens her claws. "And it dropped this."

It is a scale, black as glass, with stars inside. No flight has scales like that.
* Thank her, and take the scale -> blame

== blame | pic: council
"Tide did this!" roars a Cinder general. "They have always hated our fire!"

"Cinder did it, to sell us our own heat!" someone yells back.

"Gale! Only Gale can fly that fast!"

Already there is frost on the floor. The High Warden lifts one wing, and the hall goes quiet. "One flight has betrayed us," she says. "You have three nights to give up the thief. On the third night the moon will be full. If the Ember is not here, there will be war."

You look down at the black scale. All of them are wrong. And you are the only one who can prove it.
* Show the scale to High Warden Corvane in private -> warden_talk | set: told | pic: warden
* Hold it up and shout so that everyone can see -> shout | set: bold+1 | pic: scale
* Tell nobody. Slip out and follow it yourself -> slip | set: clever+1 | pic: item_stars

== warden_talk | pic: warden
The High Warden leads you behind a pillar. When she sees the scale, she stops breathing for a moment.

"Who else has seen this?" she asks softly.

{suspect?You remember her face when the Ember was taken. She was not surprised at all.|Her voice is kind, but her eyes are not joining in.}

"You have sharp eyes, {name}. I could use a dragon like you. Give me the scale and say nothing. In return you will be my [apprentice]. You will hunt the thief in my name, and one day you will be great."
* "Yes, High Warden." Give her the scale -> app | set: app -scale | pic: item_claws
* "Nobody has seen it." Then keep it, and leave fast -> slip | set: clever+1 | pic: ledge
* "Why are you hiding this? What are you afraid of?" -> cell_in | set: bold+1 | pic: cell

== shout | pic: council | set: shouted
"It wasn't any of us!" you shout. You leap onto a broken pillar and hold the scale high. "Look! This isn't Cinder or Tide or Gale or Thorn! There is somebody else!"

A few dragons lean closer. An old Tide dragon whispers something to her neighbor. A Thorn mother pulls her hatchling near and stares.

"A trick," says the High Warden. She does not raise her voice. "A piece of painted glass. This young one is helping the thief." She turns to her guards. "Take {name} below."
* You are taken below -> cell_in

== cell_in | pic: cell | set: jail
The cell is deep under the mountain. The door is iron, the guards are gone, and nobody has asked if you want supper.

They have forgotten to search you, though. The scale still glows under your wing.

"Move over," says a voice near the floor. "You're standing on my draft."

A cat has walked in between the bars as if they were not there. She is a wildcat, striped like firelight, with green eyes. "My name is Three," she says. "I used to be called One. It has been an interesting life. Well. Lives."
* Ask Three to help you -> cell_cat | set: kind+1 cat | pic: three
* There are scratches on the wall. Look closer -> cell_wall | set: clever+1 five
* Melt the lock with your fire -> cell_out | need: f=cinder | lock: Cinder dragons only | set: bold+1 | pic: forge_fire
* Listen for a draft, and find the hidden way out -> cell_out | need: f=gale | lock: Gale dragons only | set: clever+1 | pic: gale_face
* Call the roots down through the ceiling -> cell_out | need: f=thorn | lock: Thorn dragons only | set: bold+1 | pic: thorn_face
* There is water under this floor. Dive! -> cell_out | need: f=tide | lock: Tide dragons only | set: bold+1 | pic: tide_face

== cell_cat | pic: three
"Help you?" says Three. "Cats do not help dragons. Cats *happen to be nearby* while dragons get lucky."

She reaches up one long arm and hooks the key off its nail. She drops it at your feet and looks the other way.

"You asked politely," she says. "The last one in here just howled. He was a night dragon, too, like the one who took your big egg."

"My big what?"

"Did I say egg?" says Three. "How careless. I meant *Ember*. Shall we go? I should like to be nearby when you do something foolish."
* Unlock the door and climb out together -> slip | set: hint | pic: ledge

== cell_wall | pic: scratches
You hold up the scale for light. Somebody has carved a shape into the stone: five wings, joined in a star.

Five. But there are only four flights. Everyone knows that. It is the first thing you are taught.

Below it are marks for counting days. There are thousands and thousands. And under those, in tiny letters:

*WE WERE FIVE. ASK THE CATS. THEY FORGET NOTHING.*

"True," says the cat. "We also *forgive* nothing. My name is Three. I know the way out, and I like that you can read."
* Follow Three out through the old tunnel -> slip | set: cat

== cell_out | pic: scratches | set: five
{f=cinder?The lock drips down the door like honey.}{f=gale?There! A thread of cold air, behind a loose stone.}{f=thorn?Roots as thick as your leg crack the wall open.}{f=tide?You drop through a drain into black water, and swim with your eyes wide open.} You are out of the cell and into an old, old tunnel.

There is a carving on the wall here, half scraped away. Five wings, joined in a star. Under it somebody has scratched *WE WERE FIVE*.

There are only four flights. Everyone knows that.

"Not bad," says the cat, strolling after you. "Noisy, but not bad. I am Three. I believe I'll come along."
* "Then keep up, Three." -> slip | set: cat
* "Sorry. It is too dangerous for a cat." -> slip | pic: ledge

== app | pic: item_claws | chapter: The Longest Night
The scale vanishes into the High Warden's claws. In return she gives you a pair of steel war claws and a silver collar.

"The thief is a monster," she tells you. "An old enemy, from before the flights. Do not speak to it. Do not *listen* to it. Find where it hides, and send me word."

It is a very good offer. So why does your stomach hurt?

"My messenger will go with you," she adds. "He cannot fly, but he is clever. He tells me everything."
* Go out to meet the messenger -> rook_app

== rook_app | pic: rook | set: rook
On the ledge outside sits a black Gale dragon with a torn wing. "Rook," he says. "Messenger, map reader, terrible singer. So you're the new favorite. What did she promise you?"

"To be great," you say.

"Ah," says Rook. "She promised me she would mend my wing. That was two years ago."

Then he looks sorry that he said it. He unrolls a map on the snow.
* Look at the map -> map

== slip | pic: rook
You come out on a windy ledge, high on the side of the mountain. Snow is falling. It has not snowed here in three hundred years.

{cat?"I hate it," says Three, lifting one paw at a time.}

"Leaving already?" says somebody. A black Gale dragon sits on a rock, with a yellow eye on you and one torn wing. "I'm Rook. I carry messages. On foot, these days. You look like someone who's about to do something interesting, and I have a map."

{suspect?There is a silver ring on his claw, with the High Warden's crown on it.}
* "Come with me, then." -> map | set: rook | pic: map
* "I work better {cat?with cats|alone}." Buy the map and go -> map | set: clever+1 | pic: item_stars
* This is too big for you. Go home before you get hurt -> stay

== stay | pic: item_stars
You could go home. Nobody would blame you. You are young, and it is dark, and there are generals and wardens for this sort of thing.

{cat?Three looks at you and says nothing at all, very loudly.}

The scale is warm against your side. It pulls to the north, and pulls, and pulls.
* Turn around. You have to know the truth -> map | set: bold+1 | pic: map
* Go home -> end_home
`);
STORY.push(String.raw`
== map | pic: map | chapter: Three Nights
{day=0?The Ember is gone, and the moon will be full in three nights. The scale pulls north, but you do not know enough yet. {name} against the unknown is a short story. First you need friends, and facts.}{day=1?Two nights left. The snow is deeper now, and the ponds have frozen.}{day=2?One night left before the full moon. Far away you can see the campfires of four armies.}

{rook?Rook taps the map with one claw. "We can only reach one place each day. So choose well."|You can only reach one place each day. You will not see them all.}
* The Old Stones, where the wildcats hold court -> s1 | need: !saw_s | set: day+1 saw_s | pic: ruins_night
* The Drowned Library, at the bottom of the sea -> d1 | need: !saw_d | set: day+1 saw_d | pic: shore
* Thunder Pass, and the tower of the Storm Bell -> t1 | need: !saw_t | set: day+1 saw_t | pic: storm
* The Glasswood, where nothing has grown for 300 years -> g1 | need: !saw_g | set: day+1 saw_g | pic: glasswood
* The Iron Forges, where the war is being made -> f1 | need: !saw_f | set: day+1 saw_f | pic: forge

== next
> camp1 | need: day=1
> camp2 | need: day=2
> moon

== camp1 | pic: camp
You make camp in the pine woods. {f=cinder?You light the fire with one breath.|It takes a long time to light the fire.} You have never needed one before. Nobody has.

{cat?Three sits so close to the flames that her whiskers curl.}{rook? Rook sings a song about a goose. He was right. He is a terrible singer.}{!cat !rook?It is very quiet. You did not know that being alone had a sound.}

Nobody is chasing you. For now there is time to talk, or to think.
* Ask Rook how he hurt his wing -> c_wing | need: rook | set: rookt+1 kind+1 | pic: rook
* Tell Rook about the scale, and everything you know -> c_trust | need: rook !app | set: rookt+1 | pic: scale
* Ask Three what it is like to have nine lives -> c_lives | need: cat | set: kind+1 | pic: three
* Hold the scale and close your eyes -> c_dream | need: scale | pic: ember_close
* Practice fighting with the steel claws -> c_claws | need: app | set: bold+1 | pic: item_claws

== c_wing | pic: rook
Rook is quiet for a while.

"I was fast," he says at last. "The fastest in my flight. I liked people to know it. One day there was a storm, and a dragon I hardly knew bet me I couldn't cross Thunder Pass." He looks at his torn wing. "I crossed about half."

"I'm sorry," you say.

"Everyone's sorry. You're the first one who *asked*." He pokes the fire. "The High Warden says she can mend it. I would do nearly anything, you know. For that."

He says the last part to the fire, not to you.
* Sleep, and set out at dawn -> map

== c_trust | pic: scale
You put the scale on the ground between you. The stars in it move slowly. You tell Rook all of it.

Rook does not make one joke. He looks at the scale, and then at you, as if you have handed him something heavy.

"You shouldn't tell people things like that," he says. "Not people you've just met."

"Why not?"

"Because," says Rook, and stops. "Because it's cold, and I'm tired. Go to sleep, {name}."

But when you wake in the night, he is still sitting there, staring at nothing.
* Set out at dawn -> map

== c_lives | pic: three
"I lost the first one to a river," says Three. "The second I *gave* away, to somebody who needed it. That is allowed. Most cats never do it. They die old, with six or seven left over, like misers with a box of coins."

"Did it hurt?"

"Yes," says Three. She washes one paw. "He was only a kitten. He is very annoying now. I would do it again."

She curls up against your side. She is heavier than she looks, and very warm.
* Sleep, and set out at dawn -> map | set: catt

== c_dream | pic: ember_close | set: dream
You hold the scale tightly and close your eyes. And you dream.

You are somewhere small and dark. There is something hard all around you. You are so tired, and so cold, and you have been cold for such a long time. Your warmth is running out through the cracks, and you cannot make it stop.

*Who is there?* you say, in a voice that is not yours. *Is it time? Is it time yet?*

You wake up with your heart banging. That was not your dream. It belonged to somebody else.
* Set out at dawn, faster than before -> map

== c_claws | pic: item_claws
You strap on the steel claws and slash at a pine tree. They go through it as if it were butter. The tree groans, and leans, and falls down in the snow.

You did not mean to do that. You only wanted to try.

{rook?"Four hundred pairs," says Rook, behind you. "That's how many she ordered. I carried the letter." He frowns. "It was an odd thing. I carried it a *month* ago."}

A month ago. Before the Ember was stolen.
* Think about that all night -> map | set: suspect clever+1

== camp2 | pic: patrol
> bird | need: rook
> guards

== bird | pic: bird
You wake in the dark. Rook's blanket is empty.

You find him at the edge of the trees, tying a slip of paper to a crow. The crow flaps away toward Mount Hearth, and Rook turns, and sees you.

For once he has nothing funny to say.

"She made me promise," he says. "Every night. Where you go, who you talk to. {name}, she's the only one who can fix my wing. I've been telling myself you'd be all right." His voice cracks. "I don't think I believe it."
* "You're my friend. Friends can be wrong and still come back." -> b_forgive | need: rookt>0 | lock: You do not know Rook well enough | set: loyal kind+1 | pic: rook
* "Then send one more. Tell her we're going *south*." -> b_decoy | set: decoy clever+1 | pic: map
* "Go. I never want to see you again." -> b_away | set: -rook bird_gone bold+1 | pic: item_stars

== b_forgive | pic: rook
Rook sits down hard in the snow.

"That's a rotten trick," he says. "I was all ready for you to shout." He pulls the silver ring off his claw, looks at it, and throws it as far as he can into the dark. It takes a long time to land.

"She'll never mend my wing now," he says. "Funny. I thought that would feel worse."

He holds out his claw to you. "No more birds. From now on, wherever you go, I go. Even if it's stupid. *Especially* then."
* Shake on it, and set out at dawn -> map

== b_decoy | pic: map
Rook stares at you. Then, slowly, he begins to grin.

He writes: *They go south, to the salt marsh. The thief is there.* He ties it to a second crow and lets it fly.

"She'll send her best soldiers," he says. "They'll be up to their necks in mud by tomorrow night." The grin fades. "And she'll know it was me. No more mended wing."

"I'm sorry," you say.

"Don't be," says Rook. "It's the best letter I ever wrote."
* Set out at dawn -> map | set: rookt+1

== b_away | pic: item_stars
Rook opens his mouth, and shuts it. He leaves the map on a stone. He walks off into the snow with his torn wing dragging a line behind him.

You were right to be angry. You know you were. {cat?"You were," says Three. "It is a cold sort of thing, though, isn't it? Being right."|It does not make the camp any warmer.}

In the morning the line he left has been covered up, as if nobody had ever been there.
* Set out at dawn -> map

== guards | pic: patrol
Torches! You jump up, but it is too late. Three soldiers step out from the trees: a Cinder, a Gale and a Thorn. They wear the High Warden's collar.

"By order of High Warden Corvane," says the Cinder dragon, "nobody travels before the war." She looks about your age. Her steel claws are too big for her.
{cat?
"I count three of them," murmurs Three. "One each, and one for luck."}
* Fly at them with everything you've got -> g_fight | set: bold+1 | pic: storm_eye
* "Those claws hurt, don't they? Sit down. I have a fire." -> g_kind | set: kind+1 | pic: camp
* "Good, you found me! The thief went that way. Hurry!" -> g_trick | set: clever+1 | pic: item_stars

== g_fight | pic: patrol
You are a whirl of wings and snow. For a moment it is glorious. Then a steel claw rips along your side, and it is not glorious at all.

You break free and tumble through the branches into the dark. They do not follow. They looked, you think, as scared as you were.

The cut is long, but it is not deep. You wash it with snow and hiss through your teeth. You will feel it tomorrow.
* Limp on at dawn -> map | set: hurt

== g_kind | pic: camp
Nobody moves. Then the Cinder dragon sits down with a thump. "They *do* hurt," she says. "I was a baker last week."

Soon all four of you are round the fire. The Gale misses his mother. The Thorn has never met a Cinder before and wants to know if it is true that they sneeze sparks. It is.

"We never saw you," says the baker, before they go. "And {name}? When it starts, if somebody says stop, I'll be listening for it. Lots of us will."
* Set out at dawn -> map | set: baker

== g_trick | pic: patrol
"The thief?" says the Cinder dragon. "Black? With stars?"

"Huge," you say. "Horrible teeth. Went south. If you're quick, you'll be heroes."

They are off through the trees before you have finished. You listen to them crashing away, and try not to laugh.

But one thing bothers you. *Black, with stars.* The High Warden told the whole hall that one of the four flights did it. So how did her soldiers know what to look for?
* Think about it on the way -> map | set: suspect
`);
