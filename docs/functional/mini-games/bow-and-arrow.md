# Bow and arrow mini-game
This is a remake of the old game described below.

# Description of the original game
Bow and Arrow, created by John Di Troia in 1992 for Windows 3, is a mouse-controlled archery game combining target practice, precision shooting and a fantasy adventure.

1. Game interface and features
The game uses a simple, colorful 2D interface reminiscent of early Windows arcade games.

Its main features include:
- Archer character: A cartoon medieval archer positioned on the left side of the screen, equipped with a bow and arrows.
- Balloon targets: Colorful balloons appear across the playing field and serve as the primary shooting targets.
- Score counter: Displays the player's current score.
- High-score counter: Keeps track of the best score.
- Level indicator: Shows the current level number.
- Level description: Displays the name of the current challenge, such as Target Practice or More Target Practice.
- Arrow indicator: A row of small red indicators appears in the upper-right corner, representing the available ammunition.
- Simple graphics: Bright green backgrounds, colorful targets and cartoon-style character animations.
- Mouse-based gameplay: A two-button mouse is used to control the bow, aim and move the character.
The main window also includes traditional Windows menus: File, Options and Help.
2. Gameplay
The basic objective is to control the archer, load arrows, draw the bow and shoot targets.

Unlike many conventional shooting games, the player does not simply point and click. The bow requires a sequence of mouse actions:
1. Load an arrow.
2. Draw the bow by holding the mouse button.
3. Adjust the archer's vertical position if necessary.
4. Release the mouse button to fire.
5. Load another arrow before shooting again.
The challenge revolves around timing, positioning and making efficient use of the available ammunition.

Arrows can pass through multiple balloons, allowing a single well-timed shot to destroy several targets.
3. Levels and progression
The game begins with two introductory target-practice levels.
Level 1 – Target Practice

Beginner level
The first level introduces the basic shooting mechanics.
- Fifteen red balloons appear in a horizontal row near the top of the screen.
- The balloons gradually rise.
- The player must pop all fifteen balloons using fifteen arrows.
- Arrows can travel through multiple balloons in a single shot.
- Balloons that leave the top of the screen reappear at the bottom.
Main challenge: Learning to judge the arrow's trajectory and shoot at the right moment.

An effective strategy is to remain stationary and fire when the rising row of balloons is just below the arrow's trajectory.

Players receive bonus points for finishing with unused arrows. Running out of arrows before completing the objective ends the game.
Level 2 – More Target Practice
Intermediate level
The second level introduces a more demanding target arrangement.

Compared with Level 1:
- Balloons are scattered across different vertical positions.
- They no longer rise together in a straight horizontal line.
- Red and yellow balloons appear together.
- The player must shoot only the red balloons.
- Yellow balloons must be avoided.
Main challenge: Improving shooting precision and distinguishing between targets and objects that must not be hit.

This level requires more careful aiming because the targets are no longer conveniently aligned.
Subsequent adventure levels
After the two practice levels, the game introduces its fantasy adventure storyline.

The player sets out to find the Black Archer, described as the greatest archer in the land.

The documented challenges include:
Level / Challenge	Objective or theme
Bouncing Bubbles	Free butterflies.
Swamp	Deal with slime.
Bulls Eye	Hit the centre of a target.
Flaming Rocks	Face dangerous flaming obstacles.
Unfriendly Skies	Help a dove.
Strange Whirring Noise	Investigate a mysterious sound.
Dark Forest	Navigate a mysterious forest.
Marching Pyronians	Avoid creatures walking in fire.
Imprisoned	Encounter fairies in a meadow.
The full commercial version also included harpies, trolls, dragons and a final duel against the Black Archer.


4. Controls
The game is primarily controlled using a two-button mouse.
Input	Action
Right mouse button	Load an arrow.
Hold left mouse button	Draw the bow.
Move mouse up/down while holding left button	Walk up or down.
Release left mouse button	Shoot the arrow.
Space	Bring back the menu during a level.
F1	Display quick help.
F2	Start a new game.
F3	Pause the game.
Important shooting sequence
1. Right click
Load arrow
2. Hold left
Draw bow
3. Move
Adjust height
4. Release
Fire arrow
One important detail: the player must reload after every shot. If holding the left mouse button does not draw the bow, it usually means an arrow has not been loaded with the right mouse button.
5. Difficulty and scoring
The game progressively introduces more complex shooting situations.

Its difficulty comes from several elements:
- Limited ammunition.
- Moving targets.
- Different target heights.
- Objects that must be avoided.
- More demanding accuracy requirements.
- The need to manage character positioning while preparing a shot.
The score and high-score counters provide a simple incentive to improve performance and replay levels.
6. Overall characteristics
Feature	Description
Developer	John Di Troia
Release year	1992
Original platform	Windows 3
Genre	Arcade / Action / Fantasy
Perspective	2D side-view
Graphics	Colorful cartoon-style graphics
Main character	Medieval archer
Main weapon	Bow and arrows
Main targets	Balloons and various fantasy objects
Controls	Two-button mouse and keyboard shortcuts
Game mode	Single-player
Progression	Target practice followed by fantasy adventure
Version on Classic Reload	Abridged shareware edition

In summary: Bow and Arrow is more than a simple balloon-popping game. Its two introductory levels teach the player to master mouse-controlled archery, while the subsequent levels introduce a fantasy adventure with varied objectives and obstacles. Its distinctive combination of cartoon graphics, unusual mouse controls and progressive challenges makes it an interesting example of early-1990s Windows gaming.

# Differences for the remake

For our remake, we will get rid of the classic windows style and get more modern.
We could also add levels.
The controls must be compatible with smartphone controls (eventually 2 buttons to press with 1 or 2 thumbs)
On smartphones the game is played in landscape, and turns by itself when the phone is held upright. The thumb buttons lie over the playing area, slightly transparent, with no border at the bottom.

## Points
Each red balloon poped gives +5 points.
Poping a yellow balloon looses -30 points.
Popping a butterfly bubble is +30 points.
At the end of a level, a bonus is granted of +10 points for each remaining arrow in your bag.

## More info
Score cannot go under zero.
You loose if you are out of arrows.
You can shoot an arrow even if the previous one is still in the air.
When you succesfully complete a level, arrows are added to your bag up to 15.
A level is marked succeed after the last target animation is over.
No target ever overlap another.

## Targets
In level 1 and 2, red ballons move only up, at slow static speed. Once they reach the top, they are not visible for 2 seconds then appear again from the bottom, on the same X-axis.
In level 2, yellow ballons move with the same logic but at different speeds.
When a ballon is poped, it sprites becomes a flat ballon, narrow and wavy, that hangs vertically and slowly falls down.
In level 3, butterfly bubbles are gdoing up and down, bouncing on the top and bottom borders of the playing area. When the bubble is popped, the bubble disapear and the butterfly flies away in top-right diagonal. 
In level 4, slimes are movin from right to left at slow speed. When hit, they disappear.