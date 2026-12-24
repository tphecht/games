// The Ember Thief, part three: the full moon, and the endings. story-1.js explains how pages are written.
STORY.push(String.raw`
== moon | pic: north | chapter: The Full Moon
The third day is over. In the north the sky is full of green fire, and the full moon is climbing up behind the mountains.

{scale?The scale is so hot now that you can hardly hold it. *North,* it pulls. *North, north, now.*|You do not have the scale, but you know the way. North, to the Starwell.}

Below you lies the frozen plain of Ashfield. Tonight four armies are marching across it from four sides. When the moon is high, they will meet.

You are only one dragon. You can't be in two places.
* Go to Ashfield first, and try to stop the war -> b1 | pic: battle
* Go straight to the Starwell, and find the Ember -> w_door | pic: door
* Send word to the High Warden, as you promised -> a1 | need: app | pic: warden

== a1 | pic: warden_comes
Corvane comes on wide red wings, with her guards behind her.

"You found it," she says. "Good. I knew you would." She looks old, close up. She looks like somebody who has not slept for a long time. "Whatever it tells you up there, {name}, remember this. I have a million dragons to keep warm. I do not get to be *nice*."

Then she leads the way, toward the Starwell.
* Fly at her side -> w_far | set: brought

== b1 | pic: battle
Ashfield is white and silent. On one side stand Cinder and Thorn. On the other stand Tide and Gale. Their breath goes up like smoke.

{baker?You can see the baker in the front row, in claws that are too big for her. She is looking up. She is *listening*.}

Somewhere a horn blows. Four armies begin to run.
* Spread your wings, and look toward Thunder Pass -> b_bell | need: bell | set: peace | pic: bell
* "Now!" you say to the dark. "I need you now!" -> b_cats | need: cats | set: peace | pic: cats_night
* Fly over them, and read out Corvane's letters -> b_read | need: letters | set: peace told_all | pic: item_letters
* Hold up the first Warden's stone for all to see -> b_read | need: proof | set: peace told_all | pic: item_letters
* Find the baker, and stand beside her -> b_heart | need: baker | set: peace | pic: camp
* Land in the middle with your claws open, and don't move -> b_heart | need: kind>4 | lock: You need to be much kinder | set: peace | pic: item_stars
* Roar louder than you have ever roared -> b_roar | set: bold+1 | pic: e_war

== b_bell | pic: bell
You hang there in the moonlight with your wings spread wide. For one terrible second nothing happens.

Then...

***BONG.***

You do not hear it so much as *become* it. Snow jumps off the ground. Swords of ice fall from the cliffs. Four armies stop dead, as if somebody had stopped time.

It rolls away over the hills. In the silence nobody can remember who they were about to hit.

"Listen!" you shout. "*Please.* You only have to listen!"
* Tell them everything -> b_peace

== b_cats | pic: cats_night
Nothing happens. The armies thunder closer.

Then a Cinder general looks down at his feet and says, "Where are my claws?"

All over the field, dragons are skidding to a stop. Their steel claws are gone. So are their helmets. So, in some cases, are their sandwiches. On a hill behind them sit a hundred cats, on a very large, shiny pile.

Nobody quite knows what to do. It is hard to begin a war when you feel silly.

"Now," says Eight, from the top of the pile, "I believe that this young person has something to *say*."
* Tell them everything -> b_peace

== b_read | pic: battle
You fly right over their heads, so low that the spears brush your belly. You read it out, every word, until your voice cracks.

They slow down. They stop. An old Tide captain holds up her claw. "Say that date again," she says.

You say it again.

{letters?"That's a month before," says a Cinder soldier. "She ordered the claws a month *before* it was stolen."|"She signed it," says a Cinder soldier. "The High Warden knew what it was, all along."}

They look at the steel on their feet. They all have the same little crown on them. All four armies.
* Tell them the rest -> b_peace

== b_heart | pic: battle
You come down in the snow, {baker?next to the baker. "Stop," you say to her. She drops her claws. Then she turns round and says it to the dragon behind her|right in the middle, all alone. You fold your wings and hold out your empty claws}.

They are so close that you can see their faces. They are not angry faces. They are the faces of people who wish that somebody would stop them.

Somebody does. {shouted?"That's the one from the hall," a Thorn mother calls. "The one who tried to tell us!"|"That one's only a youngster," says a voice. "I'm not running over a youngster."} One by one, down the whole long line, they stumble to a halt.

It is very quiet.

"Thank you," you say. Your knees are shaking.
* Tell them everything -> b_peace

== b_roar | pic: battle
> b_shout | need: shouted
> b_shout | need: gale
> b_shout | need: lev
> end_war

== b_shout | pic: battle | set: peace
You roar until your throat is raw. No one can hear you over the horns.

{gale?But forty Gale dragons drop out of the sky and land in a line on each side of you. "Cousins!" yells Swift. "*Louder!*"}{!gale lev?But then the frozen river splits open. A head as big as a barn comes up through the ice, covered in blue and gold lights. The leviathan looks at four armies. Then she roars *with* you.}{!gale !lev?But one voice joins in. "Let the young one speak!" It is a Thorn mother, from the great hall, with a very small dragon on her back. "Let {name} speak!" pipes Burr. Then there are ten voices. Then a hundred.}

The armies stop.
* Tell them everything -> b_peace

== b_peace | pic: battle
So you tell them. {five?You tell them about the fifth flight, who were wiped out of every book.|You tell them about the black scale, and the dragon with stars on her wings.} {truth?You tell them that the Ember is an egg, and the egg is *alive*.|You tell them that you don't know everything, but that you know this war is a lie.}

For a long time there is only the wind.

"I'm cold," says somebody small. "Can we go and see?"

A Cinder soldier takes off her claws and drops them. A Tide soldier, across from her, does the same. The sound spreads over the field like rain.

Then you turn to the north and fly. And when you look back, they are *following* you.
* On to the Starwell -> w_door

== w_door | pic: door | chapter: The Starwell
The Starwell lies inside a ring of black cliffs. There is one way in: a door of dark stone, with five wings carved on it in silver light.

{hurt?You land badly. The cut in your side has opened again.}

When you come near, the door speaks. Its voice is like a very old song.

*Friend or thief, or lost, or late,*
*Who is it that sleeps behind the gate?*
? Type the name | aurel, the aurel, aurel the sunwyrm -> w_open | dusk, the dusk, dusk flight, the dusk flight -> w_dusk | vesper -> w_vesp | ember, the ember, egg, the egg, an egg, sunwyrm, the sunwyrm, a sunwyrm -> w_near | else -> w_wrong
* Hold up Orrin's lantern -> w_open | need: lantern | pic: item_lantern
* You don't know. Climb over the cliffs in the ice wind -> w_climb | set: bold+1 | pic: storm_eye

== w_dusk | pic: door
*That is the name of those who kept the gate,* sings the door. *We miss them. But who is it that they kept?*
? Type the name | aurel, the aurel -> w_open | else -> w_wrong
* Hold up Orrin's lantern -> w_open | need: lantern | pic: item_lantern
* Climb over the cliffs in the ice wind -> w_climb | set: bold+1 | pic: storm_eye

== w_vesp | pic: door
*She came this way,* sings the door. *She knew the word. She is awake, poor child. She has not slept in days. Who is it that sleeps?*
? Type the name | aurel, the aurel -> w_open | else -> w_wrong
* Hold up Orrin's lantern -> w_open | need: lantern | pic: item_lantern
* Climb over the cliffs in the ice wind -> w_climb | set: bold+1 | pic: storm_eye

== w_near | pic: door
*That is WHAT she is,* sings the door. *You would not like to be called "the dragon" all your life. What is her NAME?*
? Type the name | aurel, the aurel -> w_open | else -> w_wrong
* Hold up Orrin's lantern -> w_open | need: lantern | pic: item_lantern
* Climb over the cliffs in the ice wind -> w_climb | set: bold+1 | pic: storm_eye

== w_wrong | pic: door
*No,* sings the door, sadly. *The cats know. The library knows. One dragon in the Glasswood knows. But you do not, yet.*
? Try again | aurel, the aurel -> w_open | dusk, the dusk, dusk flight -> w_dusk | else -> w_wrong
* Hold up Orrin's lantern -> w_open | need: lantern | pic: item_lantern
* Climb over the cliffs in the ice wind -> w_climb | set: bold+1 | pic: storm_eye

== w_open | pic: door | set: named
The silver wings blaze up, too bright to look at. The door does not open so much as *melt*, like frost when you breathe on it.

*Welcome,* it sings. *Oh, welcome. Nobody has said it properly in such a long time.*

Warm air flows out over your face. It smells of stone, and stars, and spring.
* Go in -> w_far | pic: starwell_far

== w_climb | pic: storm_eye | set: hurt
The wind up there has teeth. It peels the warmth off you, layer by layer. Twice you nearly fall. Your eyelashes freeze together.

But you are over. You slide down the far side in a rattle of ice, and land in a heap, colder than you have ever been in your life.

And then, slowly, you feel something warm on your face.
* Open your eyes -> w_far | pic: starwell_far

== w_far | pic: starwell_far
It is a lake, as smooth as a mirror, and it is full of stars. Not only the ones overhead. There are *more* in the water than there are in the sky.

In the middle is a small island. On it sits the night dragon, and beside her, glowing, is the Ember.

{brought?"There it is," breathes Corvane, behind you. }{met?{vesp>1?"You came," says Vesper. Her whole face changes. "You actually came."|"You," says Vesper. She spreads her wings in front of the egg.}|She sees you, and spreads her wings in front of it. "Stay back," she says. Her voice shakes. "I'll fight you. I don't want to. But I will."}
* "I'm not here to fight. Talk to me." -> w_talk | need: !brought | set: kind+1 | pic: vesper_close
* Ask if you may touch the egg -> w_touch | need: !brought | pic: ember_close
* Snatch the Ember, and fly it back to Mount Hearth -> w_snatch | need: !brought | pic: e_return
* "It's over, thief. Give it back." -> w_brought | need: brought | pic: warden_comes
* Turn around. Stand between Corvane and the egg -> w_turn | need: brought | set: bold+1 -app | pic: fight

== w_brought | pic: vesper_close
Vesper looks from you to the High Warden, and back again. "Do you even know what it is?" she asks you. "Did she *tell* you?"

"Don't listen," says Corvane.

"It's an egg!" shouts Vesper. "She's *alive*! She's been in chains for three hundred years, and she's dying, and every single Warden has known it!"

You look at Corvane. You wait for her to say that it is a lie.

She doesn't.
* Go and listen to the egg yourself -> w_touch | set: truth | pic: ember_close
* "I don't care. We need it." Take the Ember -> end_next
* Pull off the silver collar -> w_turn | set: truth -app bold+1 | pic: fight

== w_turn | pic: fight | set: truth turned vesp+1
You step out on the ice, between them.

"No," you say.

It is a very small word. Corvane looks at you as if a chair had spoken. "I *made* you," she says.

"You made me an offer," you say. "I've changed my mind."

Behind you, Vesper lets out a breath that is nearly a laugh. "Whoever you are," she says, "I like you."
* Stand your ground -> w_corvane | pic: warden_comes

== w_snatch | pic: ember_close | set: truth
You are faster than she is. You dive under her wing, and your claws close around the hot black shell.

*Thump.*

You freeze. You felt that. *Thump. Thump.* It has a heartbeat.

"Please," says Vesper. She isn't even trying to stop you. She has sunk down on the ice with her wing dragging. "She's alive. She's called Aurel. If you take her back, she'll never wake up. *Please.*"

The world is freezing. You have the Ember in your claws. You could be a hero by morning.
* Carry it home. The world comes first -> end_return
* Put her down, very gently -> w_talk | set: kind+1 | pic: vesper_close

== w_talk | pic: vesper_close | set: truth
"I'm Vesper," says the night dragon. "I'm the last of Dusk." {truth?"I know what she is," you tell her. "I know that she's alive."|"It's an egg," she tells you. "She's the last sunwyrm, and she's alive, and they had her on a chain."}

Vesper's eyes fill with tears. "She was laid here. She has to hatch here, when the moon is full. The old songs say she needs fire from *every* flight. Cinder, Tide, Gale, Thorn and Dusk." She looks at her own thin claws. "There's only me. I was going to give her all of mine."

"All of it? What would happen to you?"

Vesper does not answer.
* Put your ear to the shell -> w_touch | pic: ember_close

== w_touch | pic: ember_close | set: truth
You lay your cheek against the shell. {dream?You know this feeling. You have been here before, in a dream.}

*Is it time?* says a voice. You don't hear it with your ears. *I've been counting. I got up to a hundred thousand, and then I had to start again. Is somebody there?*

"I'm here," you whisper. "I'm {name}."

*{name},* says the voice, very pleased. *That's a good one. Is it cold where you are? I'm sorry. I tried to make enough for everybody.*

You can't speak. All that time, she had known. She had been keeping them warm on *purpose*.
{key?
Around the bottom of the shell is a cuff of cold iron. Ferro's key fits. It falls away with a hiss, and the light grows brighter.}
* A shadow falls over the ice. Look up! -> w_corvane | set: heard | pic: warden_comes

== w_corvane | pic: warden_comes
{decoy?High Warden Corvane comes down out of the moon, alone. There is mud on her wings. "The salt marsh," she says to {rook?Rook|you}. "Very funny."|High Warden Corvane comes down out of the moon, {turned?and|with her guards behind her, and} the ice cracks where she lands.}

"I know what it is," she says. "Every Warden knows. We read it, and we sign it, and then we never sleep well again." She sounds tired. "It is fading. In fifty years it will be cold. I planned a war so that *some* of us would have the warm lands when that day came. Call me a monster. But tell me, {name}. One creature, asleep in the dark, or everybody's spring? *You* choose. See how you like it."

{peace?Along the tops of the cliffs, heads are appearing. Hundreds. All four flights are looking down.}
* "You've lied to them long enough. Ask *them*." -> w_crowd | need: peace | pic: e_vote
* "She's right. Take the egg back." -> end_return | pic: e_return
* "You could have *asked* for help. Why didn't you?" -> w_why | need: kind>3 | lock: You need to be kinder | pic: warden
* Fight her -> w_fight | set: bold+1 | pic: fight
* Slip past her, back to the egg. It's almost time -> w_choose | set: clever+1 | need: clever>3 | lock: You need to be more clever | pic: ember_close

== w_fight | pic: fight
You go for her throat. She is three times your size, and she has done this before. One blow of her wing sends you skidding over the ice.

"I'm sorry," she says, and lifts her claws. It is awful, because you think she means it.
> w_cat | need: cat
> w_rook | need: rook loyal
> w_lev | need: lev
> w_armed | need: armed
> w_armed | need: f=cinder bold>4
> end_chains

== w_cat | pic: three
Something small and striped goes past you like a spark.

Three lands on the High Warden's nose with every claw out. Corvane screams and shakes her head, and Three goes flying. She hits the rocks. She does not get up.

"Three!" You scramble over to her. She is so light. "Three, no, no, no..."

One green eye opens.

"*Ow,*" says the cat. "Stop dripping on me. That was the third one. I was finished with it anyway." She sits up, and begins to wash. "Call me Four."

Corvane has backed away, half blind. The way to the egg is clear.
* Hug her. Then run to the egg -> w_choose | set: four | pic: ember_close

== w_rook | pic: fight
"Hey! *Your Wardenship!*"

It is Rook. He is on top of the cliff. He has one good wing and one bad one, and he looks at the drop, and you know what he is going to do.

"Rook, *don't!*"

"Told you!" he yells. "Especially if it's stupid!"

He jumps. He does not fly. But he falls *extremely* well. He hits Corvane like a sack of coal, and the two of them go crashing across the ice. When it stops, she is stuck fast in a snowbank, and Rook is lying on his back.

"Did you see?" he croaks. "I was *up*."
* The way is clear. Run to the egg! -> w_choose | set: rookhero | pic: ember_close

== w_lev | pic: leviathan
The ice goes dark underneath you both. Corvane looks down.

She has time to say one word. It is not a word that High Wardens are supposed to know.

Then the lake bursts open. The leviathan comes up through the stars with her lights blazing. All the seas are joined, down deep, and she has swum for three days to find you. She does not bite the High Warden. She just picks her up by the tail, the way you'd pick up a sock, and holds her there.

One enormous eye turns to you. *Well?* it seems to say. *Go on.*
* Run to the egg! -> w_choose | pic: ember_close

== w_armed | pic: fight
{armed?Your steel claws catch hers in a shower of sparks.|All the fire you have ever had comes roaring up, and even Corvane has to shut her eyes.} Again. Again. She slips. All at once she is on her back in the snow, and you are standing over her.

Everything goes quiet.

You could end it. You can see her heart beating under the white scales. She looks up at you, and she nods, as if to say, *Yes. This is how it's done.*
* Step back. This isn't who you want to be -> w_choose | set: mercy kind+1 | pic: ember_close
* "Then I will be Warden now." Take her crown -> end_next | pic: e_next

== w_why | pic: warden
Corvane opens her mouth to answer. Nothing comes out.

"You had a thousand clever dragons," you say. "You had libraries, and smiths, and cats who remember *everything*. For ten years you knew it was fading. Why didn't you tell anybody?"

"Because," she says. She sounds, suddenly, very young. "Because the Warden before me didn't. And she told me that if they knew, they would be *afraid*."

"You were afraid all by yourself," you say. "That's worse."

The High Warden looks at the egg. She looks at it properly, perhaps for the first time in her life. "Does it... does she speak?" she asks.
* "Come and listen." -> w_choose | set: mercy won_over | pic: e_mercy

== w_crowd | pic: e_vote
You turn your back on the High Warden. That takes more courage than anything yet. You look up at the cliffs.

"She's called Aurel!" you shout. "She's alive! She's been keeping you warm since before your grandmothers were born! And nobody ever said *thank you!*"

Nobody makes a sound.

Then an old Cinder dragon slides down the cliff, and limps over the ice. She puts her claw on the shell, and starts to cry. After that they all come.

{quill?"I said I'd come!" puffs Quill. There are icicles on his spectacles.}{forge? Ferro and her smiths have brought blankets. They have also brought soup.} Corvane is standing all alone. Nobody is even looking at her.
* Go to the egg, all together -> w_choose | set: mercy | pic: ember_close

== w_choose | pic: ember_close
The full moon stands exactly over the Starwell. The egg is shaking. The cracks are wide, and gold light pours out over the ice.

*It's time,* says the voice, and it is frightened. *It's time, it's time. What do I do? {name}? What do I do?*

Vesper looks at you. {peace?Four armies look at you.} {cat?Even the cat has stopped washing to look at you.} Whatever happens to the world next, it is going to begin right here, with what you say.
* "All of you! Every flight! Give her your fire!" -> end_sun | need: peace | lock: All four flights would have to be here | pic: e_sun
* "Vesper and I will share our fire. It will have to be enough." -> end_winter | pic: e_winter
* "Take mine, Aurel. All of it. I'm not afraid." -> end_heart | need: bold>3 | lock: You need to be bolder | pic: e_heart
* "Hush. Not yet. You're free now. Sleep as long as you like." -> end_fifth | need: key vesp>0 | lock: You would need Vesper's trust, and the key to the iron cuff | pic: e_fifth
* "We should decide this together. Everybody. Even her." -> end_vote | need: peace clever>2 | lock: You need peace, and a clever plan | pic: e_vote
* "High Warden. *You* owe her the most." -> end_mercy | need: won_over | lock: You would need to change Corvane's mind | pic: e_mercy
* Rook steps forward. "Let me carry her up to the moon." -> end_rook | need: rook loyal | pic: e_rook
* You have stood here before. You remember. Tell her so -> end_dream | need: ends>5 | lock: A secret. Find six endings first | pic: item_stars
`);
STORY.push(String.raw`
== end_home | pic: e_home
You go home. You tell them that it was snowing, and that is true.

The war comes. It does not come to your valley, or not very much. The winter does. You learn to build good fires, and you are kind to everyone who knocks. People say that yours is the warmest hearth for a hundred miles.

But on clear nights you go outside and look north. The scale under your pillow went cold a long time ago. You still wonder who it belonged to.

You still wonder what she would have said, if somebody had only *asked*.
! home

== end_cats | pic: e_cats
They call you One. You are the largest cat in the history of the Old Stones, and the only one who can fly.

You learn to nap in the sun. You learn to sit so still that birds land on you. When the snow comes, a hundred cats sleep under your wings, and not a single whisker freezes.

Sometimes travelers tell stories about a war, and an Ember that never came home. The cats listen, and forget nothing.

You were not great. Nobody ever carved your name on a wall. But every night, somebody small purrs you to sleep.
! cats

== end_library | pic: library
You learn to read four dead languages. You learn to fix a cracked page with crushed pearl. When Quill grows too old for the stairs, you carry him.

Up above there is a war, and then a winter. Down here the water never freezes. And one by one, cold and lost, they start to find you: a soldier, a smith, a mother with three eggs. You give them all the same thing. You give them a warm corner, and the truth.

It takes sixty years. But one spring a young dragon comes down the stairs, holding a book you wrote.

"Is it true?" she asks. "There were *five* flights?" And so it begins again.
! library

== end_storm | pic: e_storm
You never land again.

You sleep on the wind. You race the lightning, and sometimes you win. In the heart of the storm there are no flights and no wardens, and nobody is ever cold, because nobody ever stops.

Once, long after, you look down through a hole in the clouds. The whole world is white. There is a very small light in the north. You feel that you were supposed to do something about that.

Then the wind turns, and you turn with it, and you forget.
! storm

== end_glass | pic: e_glass
It is quiet, and it doesn't hurt.

The snow falls on the Glasswood, and it falls on you. You can hear all of them now, everyone who was ever caught here. They tell you their stories, and you tell them yours. It is a good one. It just stops a bit too soon.

A hundred years go by, or perhaps two hundred.

Then one day there is a warm breath on your cheek. Somebody small has put their arms around you, and is thinking hard about soup.

*Drip.*
! glass

== end_war | pic: e_war
You roar. It is the bravest sound you have ever made. Nobody hears it.

The four armies meet beneath the full moon, and for one night there is plenty of heat in Ashfield.

You do what you can. You drag the hurt ones out of the way, and you don't look at the color of their scales. In the morning it is snowing again, and nobody has won. Nobody can even remember who was meant to.

"Why didn't anyone stop us?" says a soldier who used to be a baker.

You think of a bell. You think of some letters, and of a hundred pairs of eyes. *Next time,* you think. *If there is a next time, I'll know what to bring.*
! war

== end_chains | pic: e_chains
She doesn't kill you. "I am not a monster," says Corvane.

She takes the Ember back to its chains. She puts you and Vesper in the cell beneath the mountain, side by side. The world is warm again, for a while. Everybody cheers.

You find the place where someone carved five wings on the wall. You sharpen a claw on the stone, and underneath it you begin to write down everything that happened.

It takes you a long time. But you've noticed something. The bars are old. Vesper is thin. And cats come through here, now and then, on their way to be nearby.
! chains

== end_return | pic: e_return
The chains go back on. The heat flows out through the mountain, and by morning the snow has started to melt.

They call you a hero. There are parades. There is a statue, and it has your nose nearly right.

Every year on the longest night, you go down to the great hall and wait until everyone has gone. Then you put your cheek against the shell.

*Is it time?* she asks. She is always polite about it. Her voice is a little fainter every year.

"Not yet," you say. "I'm sorry. Not yet."
! return

== end_next | pic: e_next
The crown is heavier than it looks.

You are a good Warden. Everyone says so. You're fair, and you work hard, and the Ember hangs in its chains and keeps the whole world warm. There is a stone in the Drowned Library that you had to sign. You try not to think about it.

But the Ember is fading. You're the only one who knows. You don't tell anybody, because you do not want them to be afraid.

One night a young dragon comes to you with bright eyes and a black scale. "I found this," she says. "What does it mean?"

And you hear yourself ask, softly, "Who else has seen it?"
! next

== end_winter | pic: e_winter
You lean on the shell, you and Vesper, and you give her everything you can spare. It is almost enough.

Aurel hatches at dawn. She's no bigger than a cat. She sneezes one spark, and falls asleep in your arms.

She's too small to warm the world. The winter lasts for seven years. It is hard, and nobody pretends that it isn't. But something odd happens. Cold dragons can't afford to hate each other. Cinder shares its fire. Tide shares its fish. In the seventh winter you can't tell the camps apart.

Then one morning a young golden dragon wakes you up by jumping on you. "{name}!" she shouts. "Come *outside*! I made a *flower*!"
! winter

== end_heart | pic: e_heart
It feels like falling into the sun.

You give her everything. It pours out of you, until you are as thin as smoke. And then, when there is nothing left, something comes pouring *back*.

Aurel hatches, blazing. And you are still here. But there is gold under your scales now, and when you breathe out, the snow melts for a mile around.

*We're sharing,* she says inside your head. *Is that all right? I've never had anybody to share with.*

You spread your burning wings. The two of you go north and south and east and west, and wherever you land, it's spring.
! heart

== end_fifth | pic: e_fifth
The last piece of cold iron lies on the ice. She's free. No one is making her stay, and no one is making her go.

*I can choose?* says the small voice. *Then I'd like five more minutes, please.*

It takes eleven years. You and Vesper guard her in turns. Without the chain, her warmth doesn't leak away any longer. It *spreads*, a little farther each spring. Now and then, a dragon with stars on its wings comes shyly out of the snow, and asks if it's true. They had been hiding all along.

One night there are thirty of you around the lake. The shell goes *crack*.

"Good morning," you say. "Welcome to the Fifth Flight."
! fifth

== end_rook | pic: e_rook
"I can't fly," says Rook. "But she's hot air, isn't she? Mostly?" He is grinning, and his eyes are wet. "I'd like to go up one more time. And the old songs say *closer to the moon*."

He gathers the egg against his chest, and he jumps.

Down he goes. Down. Then the torn wing fills with golden light. It stretches. It *holds*. A black speck climbs up across the face of the moon, and there is a sound like the biggest bell in the world.

When he comes back, there's a small gold dragon riding on his head, and he has two whole wings.

"Did you see?" yells Rook. "Did you SEE?" For the rest of your lives, he never once shuts up about it.
! rook

== end_sun | pic: e_sun
For a moment nobody moves. A thousand years of not being friends is a hard thing to put down.

Then the Cinder general breathes out, and his fire is red. A Tide captain breathes beside him, blue as deep water. White fire comes from Gale, and green from Thorn. Last of all is Vesper's, black and silver and full of stars.

It all goes into the shell, and the shell sings.

She rises out of the light, as big as the morning. The ice on the lake turns to rain. All over the Shardlands, seeds that have been asleep for three hundred years wake up.

*Oh,* says Aurel, looking down at them all. *There are so* many *of you!* And she laughs, and that's what spring is.
! sun

== end_vote | pic: e_vote
It is the longest meeting in history. It lasts all night. There's shouting, and there's soup. Even Corvane gets a turn to speak, and people listen, because you make them.

Near dawn it's Aurel who settles it. *Couldn't I just visit?* she says.

And so that's what they do. The egg goes to each flight in turn: a month among the coral, a month in the clouds, a month by the lava, a month in the wood. In each place, they sing to her. In each place, they give her a little fire.

She hatches right on time, in the middle of an argument about whose turn it is. She already knows everybody's name.
! vote

== end_mercy | pic: e_mercy
Corvane kneels down on the ice. She is shaking. She puts her crowned head against the shell.

Nobody else can hear what the egg says to her. It takes only a moment. But the High Warden makes a sound as if something inside her has cracked, something that had been frozen for a very long time.

"She said *thank you*," Corvane whispers. "She said, *you must be so tired*."

Then the High Warden breathes out all the fire she has ever saved. It is a great deal. She had been keeping it for the end of the world.

Aurel hatches in her arms. Corvane never wears the crown again. She makes, it turns out, an excellent grandmother.
! mercy

== end_dream | pic: e_dream
"I've been here before," you say. "I've stood on this ice, and I've seen it end. I've seen the war. I've seen you in chains. I've been a hero, and I've been a coward. I've been *One*."

The egg goes very still.

*You remember?* says Aurel. *Nobody ever remembers.* The stars in the lake begin to turn. *I've been asleep such a long time, {name}. I was scared to hatch. I didn't know if it was a good world or a bad one. So I dreamed it, over and over, with someone in it who could choose. And I watched what you did.*

"All of that was *you*?"

*No,* she says. *All of that was you. I only wanted to see.* The shell splits from top to bottom, and there's light, and more light. *I think it's a good world. I think I'll come out now.*

And she wakes up.
! dream
`);
