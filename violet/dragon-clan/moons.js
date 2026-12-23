// What happens in camp between missions.
// COUNCILS ask the player to decide something, once a moon. The format is the one in missions-1.js, except that the
// second part says when it can happen: two friends rivals young hatchling elder winter spring hungry rich hurt clan2
// {a} is the dragon it is about, and {b} is the other one.
window.COUNCILS = String.raw`
== c-quarrel | rivals
{a} and {b} are not speaking to each other. It is something about a fish. The whole camp has had to listen to them not speaking, very loudly, for three days.
* go | Send them to gather wood together
+ They come back after dark, covered in mud, laughing so hard that they cannot explain why. | bond
* go | Listen to both sides, and decide who is right
+ It takes all afternoon. It turns out that the fish was {L}'s. | fame+1
* go | Let them sort it out
+ They sort it out. There is a new hole in the den wall. | fame+1 bond-

== c-stranger | room
A stranger is sitting at the edge of camp. "I can hunt," says the stranger. "I can keep watch. I snore a bit. I would like to belong somewhere."
* go | Welcome them in
+ Everybody shuffles up to make room at the fire. | recruit
* go | Feed them, and wish them luck
+ They leave at dawn. There is a neat pile of herbs where they slept. | food-1 herbs+3 fame+1

== c-prank | young
Somebody has painted spots on {b} while {b} was asleep. {a} has paint on all four feet, and is looking at the sky.
* go | Make {a} clean it off
+ The cleaning turns into a water fight. Nobody is any cleaner, but they are friends now. | bond
* go | Paint everybody
+ By evening {clan} is the most colorful clan in the Shardlands. The dragons who come to stare bring presents. | gems+2 fame+1
* go | Laugh, and say nothing
+ {b} works it out in the end. Tomorrow, {a} will wake up with stripes. | fame+1

== c-trader | rich
A trader lands in camp with a creaking sack. He is a round old dragon with spectacles made of ice. "Everything half price!" he says. "Double price for smiling!"
* go | Buy the mystery bundle (6 gems)
+ It is wrapped in nine layers of leaves. Inside is something wonderful. | gems-6 item
* go | Buy a cart of dried fish (3 gems)
+ It smells terrible. It will last for ages. | gems-3 food+9
* go | Buy a bag of herbs (3 gems)
+ "Good for bites, burns and broken hearts," says the trader. | gems-3 herbs+4
* go | Just talk
+ He tells you all the gossip from six different clans, and leaves behind a cake. | food+1 fame+1

== c-training | young
{a} wants to be stronger *now*. Not next moon. Now. Today {he} tried to wrestle a tree. The tree won.
* go | Ask {b} to teach {him}
+ By sunset {a} can do the Twisting Claw. By midnight, so can everybody, because {he} will not stop showing them. | xpa+10 bond
* go | Tell {him} that being clever counts, too
+ {a} thinks about it. Then {a} asks the tree a riddle. | xpa+8
* go | Let {him} try the tree again
+ {a} loses again. But only just. | xpa+9

== c-nightnoise | any
There is a noise in the night. Scritch. Scritch. Scritch. It comes from behind the food store.
* wits | {a} will set a trap
+ In the morning there is a very embarrassed raccoon in it. The raccoon knows where some gems are buried. | gems+4
- In the morning {b} is in it.
* heart | {a} will leave out a snack
+ The snack is gone. In its place is a shiny stone. And the next night. And the next. | gems+3
- The snack is gone. So is the box that the snacks were in. | food-2
* might | {a} will charge at it
+ The noise turns out to be a fox with a sack. It drops the sack. | food+3
- The noise turns out to be the wall.

== c-star | any
A star falls, quite slowly, and lands in the next valley. {a} wants to go and look. {b} says that it is bad luck to touch a star.
* wing | Go now, before anyone else does
+ {a} is back before breakfast, with a stone that is still warm. | item
- The {rival} Clan got there first. They wave. | fame+1
* go | Watch from here, and make a wish
+ Nobody will say what they wished for. {a} and {b} both look at each other, and then look away quickly. | bond xpall+3

== c-rivalgift | clan2
Three {rival} dragons are standing outside the camp. They have brought a basket. "We thought," says one. "Well. We just thought."
* go | Invite them in for supper
+ They stay for supper, and for stories, and they do not leave until the moon goes down. | like+2 food-2 fame+1
* go | Give them a present in return (3 gems)
+ They turn the gems over and over in their claws. "Nobody has ever given us something back." | gems-3 like+3
* go | Take the basket, and check it for tricks
+ It is just a basket. It is full of plums. Now everybody feels a little silly. | food+4 like-1

== c-demand | any
A {rival} dragon stands on the high rock and shouts. "Your hunters scared our deer! You owe us food, or you owe us a fight!"
* heart | {a} will go out and talk
+ They talk until sunset. It ends with a new border, a fair one, and a song. | like+2 fame+2
- The talking turns into shouting. It is very good shouting. | like-1
* might | {a} will answer the challenge
+ It is over in three moves. {a} helps the other dragon up. "Same time next year?" | fame+3
- {a} loses, but bows so well that nobody minds. | hurt fame+1
* go | Pay them in food
+ They were expecting an argument. They go away quite confused. | food-3 like+2

== c-snowed | winter
It has snowed for six days. The den door is a white wall. Everyone is warm, and safe, and extremely bored.
* go | Hold a story contest
+ {a}'s story has a volcano, a princess and nine explosions. {b}'s has one small mouse. The mouse wins. | bond xpall+3
* go | Practice fighting, indoors
+ It is a very good practice. Nobody can say where the ceiling went. | xpall+5
* might | {a} will dig a way out
+ {a} comes up under a frozen deer. Supper! | food+5
- {a} digs for an hour, and comes up in the larder.

== c-flowers | spring
The first warm day. The hatchery is full of petals, and every dragon in the clan has stopped working and is lying on their back.
* go | Give everyone the day off
+ Somebody starts to sing. By evening nobody can remember what they used to be cross about. | bondall
* go | Spring cleaning
+ Behind the hearth stone there is a bag of gems. Nobody will admit to hiding it. | gems+4
* go | Plant the garden
+ Rows and rows of little green noses, all poking out of the ground. | herbs+4

== c-sick | hurt
{a} is hurt, and hates it. {a} has tried to escape from bed four times today.
* go | Give {him} a good dose of herbs (2 herbs)
+ It tastes like old boots. It works by morning. | herbs-2 heala
* go | Send {b} to keep {him} company
+ {b} brings a board game. They cheat, both of them, all night long. | bond xpa+4
* go | Tell {him} to rest
+ {a} rests. Loudly. | xpa+2

== c-elderstory | elder
"When I was young," says {a}, and every fledgling in the camp groans, and then every one of them creeps closer.
* go | Ask for the scary one
+ Nobody sleeps. But they all know, now, what to do if they ever meet a troll. | xpyoung+8
* go | Ask for the one about the treasure
+ "...and as far as I know," says {a}, "it is still there." There is a short silence. Then everybody runs for the door. | gems+6
* go | Ask what it was like
+ {a} looks at the fire for a while, and then tells you. It is better than any of the others. | xpall+3 fame+1

== c-hungry | hungry
The food store is empty. {a} has found one carrot. Everybody is looking at the carrot.
* wing | {a} will fly out to hunt, tonight
+ {a} comes back at dawn, exhausted, with a deer across {his} shoulders. | food+7
- {a} comes back at dawn with a second carrot. | food+1
* go | Trade for food (3 gems)
+ It is not a good price. It is a very good supper. | gems-3 food+7
* go | Ask the {rival} Clan for help
+ They grumble. But they come, with baskets, and they stay to make sure that everybody eats. | food+5 fame-1 like+1

== c-leaders | two
{a} has an idea. "Every clan in the old stories has a *thing*," {he} says. "What is our thing?"
* go | We are brave
+ {a} carves it over the den: WE GO FIRST. | fame+2 xpall+2
* go | We are clever
+ {a} carves it over the den: WE LOOK TWICE. | gems+3 xpall+2
* go | We are kind
+ {a} carves it over the den: THERE IS ROOM. | bondall
* go | We are hungry
+ {a} carves it over the den: IS IT SUPPER YET? Everybody agrees that it is perfect. | food+4

== c-map | two
{a} has found half of a map. {b} has found the other half. Neither of them wants to be the one who hands it over.
* go | Make them read it out loud, in turns
+ "Ten steps north," reads {a}. "Of the crooked pine," reads {b}. By lunchtime they are both holding the same shovel. | gems+6 bond
* wits | {a} will sneak a look at the other half
+ {a} pretends to admire the paper. {a} is back in an hour, with a box. | item
- {b} was pretending, too. Both halves are fakes.

== c-lullaby | hatchling
{a} will not go to sleep. {a} has not gone to sleep for two days. {b} is starting to walk into things.
* go | Everybody sings
+ It is the worst singing in the Shardlands. {a} falls asleep in the first verse. | bond
* go | Take {a} flying under the stars
+ {a} looks at the whole enormous sky, says "Oh," and closes both eyes. | xpa+8
* go | Let {a} stay up
+ {a} sits in the very middle of the council, wearing a serious expression. {He} has three suggestions. One of them is quite good. | gems+2 xpa+5
`;

// Small things that happen by themselves. They need no choice, and they change how two dragons feel.
window.MOMENTS = {
  good: ['{a} and {b} share a sunny rock all afternoon, and neither of them says a word.', '{a} saves the best bit of the fish for {b}.', '{b} has a bad dream. {a} stays up and keeps watch.', '{a} teaches {b} to skim stones across the water.', '{a} and {b} race to the top of the hill, and argue happily about who won.', '{a} finds a feather that is exactly the right color, and leaves it by {b}\'s nest.', '{b} laughs so hard at {a}\'s joke that it takes a glass of water to stop.', '{a} and {b} have made up a secret roar. Everybody can hear it.'],
  bad: ['{a} steps on {b}\'s tail. {b} says it was on purpose.', '{b} tells everyone about the time {a} got stuck in a barrel.', '{a} says that {b} snores. {b} says that {a} smells of fish.', '{a} and {b} both want the same nest. There is a lot of sighing.', '{b} beats {a} at claw-wrestling, and mentions it nine times.', '{a} eats the berry that {b} was saving.'],
  alone: ['{a} has learned to whistle, and will not stop.', '{a} spends the evening polishing one single claw.', '{a} has made friends with a beetle. The beetle is called Lord Crunch.', '{a} watches the clouds, and sees a dragon in every one of them.', '{a} finds an old bone, and is certain that it belonged to a giant.', '{a} sharpens every stick in the camp. Nobody asked {him} to.', '{a} is teaching {himself} to fly backward. Watch out.', '{a} talks in {his} sleep. Last night it was, "Not the cheese."'],
};

// What a dragon says when you look at its card.
window.THOUGHTS = {
  bold: ['Is anybody going to climb that? No? Then I will.', 'I could beat a bear. A small one. Fine, a medium one.', 'Send me. Whatever it is, send me.'],
  shy: ['It is quiet behind the larder. I like it there.', 'I said hello to somebody today. Out loud.', 'I will come. If I can stand at the back.'],
  curious: ['What is under that rock? What is under the thing under that rock?', 'I have eleven questions. Twelve, now.', 'Has anybody ever *tried* eating moss?'],
  grumpy: ['Too loud. Too bright. Too early.', 'I am not cross. This is my face.', 'Fine. But I am not going to enjoy it.'],
  funny: ['Why did the dragon cross the river? To get to the other tide!', 'I put a frog in the soup pot. Nobody has noticed.', 'I am very serious. Look at my serious nose.'],
  loyal: ['We look after our own. That is the whole rule.', 'I counted everybody at bedtime. Twice.', 'If you go, I go.'],
  dreamy: ['I think that cloud knows something.', 'Sorry, were you talking? There was a butterfly.', 'Last night I dreamed that there were two moons.'],
  proud: ['Did you see that landing? I can do it again, if you missed it.', 'My grandmother fought a whale. It was a draw.', 'These scales do not polish themselves.'],
  gentle: ['There is a spider in my nest. I have moved to a different nest.', 'Everybody is kind, if you wait long enough.', 'I have saved you a warm spot.'],
  sly: ['I know who took the honey. I am not going to say. Yet.', 'There are three ways into the {rival} camp. Four, now.', 'Interesting. Very interesting.'],
  young: ['When I am big I am going to be ENORMOUS.', 'I nearly flew today! I fell, but I fell *slowly*.', 'Is it a mission? Is it? Can I come?'],
  hatchling: ['Grr!', 'Again! Again!', 'Up?'],
  elder: ['In my day we had one fish between nine of us, and we were glad.', 'My wings are tired. My stories are not.', 'You remind me of somebody. She was trouble, too.'],
  hurt: ['Ow.', 'It only hurts when I breathe in. Or out.', 'I am completely fine. Please bring soup.'],
};
