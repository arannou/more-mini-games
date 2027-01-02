# Right Garage mini-game

This is a remake of the Lumosity game Train of Thought. In the remake, cars drive to their
garages instead of trains to stations.

## Sources

When they differ, the first source in this list wins.

1. The owner's answers of 2027-01-02, in the
   [decisions](../../decisions/2027-01-02-right-garage.md).
2. The owner's game description (PDF, in French), received on 2027-01-02.
3. The Lumosity help pages on [levels and scores](https://help.lumosity.com/hc/en-us/articles/12838545894807-Train-of-Thought)
   and [controls](https://help.lumosity.com/hc/en-us/articles/204342300-How-do-I-direct-the-trains-in-Train-of-Thought),
   and [Lumosity's article on the game](https://lumosity.com/en/blog/train-of-thought-a-closer-look-at-lumositys-most-popular-game),
   used to check and complete the PDF.

The PDF and Lumosity describe trains, tracks, switches and stations. Here they are cars,
roads, junctions and garages. The rules are the same.

## Concept

Cars of different colors enter a road network and move by themselves. The player guides
each one to the garage of its color by changing the junctions. The player never controls a
car directly.

The game trains divided attention, concentration, anticipation, quick decisions and working
memory. Its core is watching several cars at the same time.

## Words used

- A **round** is one game on one level, from the first car to the last.
- A **mistake** is a car that arrives at the wrong garage.

## Gameplay

### Network

The network is made of roads, junctions and garages. Cars enter it, pass through junctions
and end at a garage. There is one entrance, each garage is reached by exactly one
route, and a new network is generated for each round.

### Cars

Each car has a color that sets its destination. It moves by itself, and several cars can
be on the network together.

### Junctions

A junction sends cars in one of two directions. Clicking or tapping it changes the direction,
which stays until the next click. The change must be made before a car reaches the junction;
after that, it only affects the following cars.

### Two-color cars

From level 8, some cars and garages have two colors. The car must go to the garage with
the same combination.

## Score and mistakes

- A car that reaches its garage is worth 100 points, multiplied by the level.
- A mistake gives no points and takes none away.
- Good play makes the cars arrive more often. A mistake slows the arrivals for a while.

The PDF limits the number of mistakes without saying what happens beyond the limit. On
Lumosity, the limit decides whether the player moves up a level, and the help page mentions
no early end. The remake does the same: the round always continues to its last car, but the
next level stays locked.

## Levels

There are 14 levels. The PDF gives the allowed mistakes, and says that the number of cars
and their pace increase. The owner approved the numbers of garages and cars. Lumosity's article
mentions 14 garages at most.

| Level | Garages                      | Cars                | Mistakes allowed |
| ----- | ---------------------------- | ------------------- | ---------------- |
| 1     | 3                            | 15                  | 3                |
| 2-10  | One more per level, up to 12 | 5 more per level    | 3                |
| 11    | 13                           | 65                  | 2                |
| 12    | 14                           | 70                  | 2                |
| 13    | 14                           | 75                  | 1                |
| 14    | 14                           | 75, 80, 85, then 90 | 1, to go up      |

The PDF says "first levels" for three mistakes. Applying this up to level 10 is our reading.

The player starts at level 1 and can choose any unlocked level. They never lose a level, and
their progress is kept on the device.

Level 14 has sublevels, with up to 90 cars. On Lumosity, a round with one mistake or none
moves the player up a sublevel, and four or more mistakes reduce the cars in the next round.
The remake has the four sublevels above: one mistake or none moves the player up, and four or
more move them down.

## Course of a round

1. **Setup**: the network appears with its garages and junctions.
2. **Arrival**: a car enters with its color.
3. **Preparation**: the player finds its garage and sets the junctions on its way.
4. **Movement**: the car advances and passes through the junctions.
5. **Validation**: the car reaches its garage, or the wrong one.
6. **New arrivals**: other cars enter while the player handles those already there.
7. **End**: the result shows the score, the mistakes and whether the next level is reached.

## Information shown during a round

| Information      | Use                                    |
| ---------------- | -------------------------------------- |
| Level            | Know the difficulty and the multiplier |
| Score            | Follow the points                      |
| Mistakes         | Compare with the number allowed        |
| Cars remaining   | Know how far the end of the round is   |

The score of each round is recorded for the high scores.

## Sounds

A sound plays when a junction changes, when a car reaches its garage and when it reaches the
wrong one. A short jingle plays when a level is completed.

## Differences for the remake

- Cars and garages replace trains and stations.
- The pictures, sounds and networks are made for this project, not copied from Lumosity.
- A color-blind mode, off by default, adds a symbol to each color. The player turns it on in
  the settings of the collection.
- The game is playable on a smartphone, in landscape, as the other games are.
- In a web browser, the game is played with the mouse. It cannot be played with a keyboard.

## Stories

- [MG-032](../../specifications/features/backlog/MG-032-guide-cars-to-their-garages.md):
  guide cars to their garages.
- [MG-033](../../specifications/features/backlog/MG-033-progress-through-car-levels.md):
  progress through the levels.
- [MG-034](../../specifications/features/backlog/MG-034-guide-two-color-cars.md): guide
  two-color cars.
- [MG-035](../../specifications/features/backlog/MG-035-adapt-the-pace-of-the-cars.md):
  adapt the pace of the cars.
- [MG-036](../../specifications/features/backlog/MG-036-play-level-14-sublevels.md):
  play the sublevels of level 14.
- [MG-037](../../specifications/features/backlog/MG-037-hear-car-and-junction-sounds.md):
  hear sound effects.
- [MG-038](../../specifications/features/backlog/MG-038-turn-on-color-blind-mode.md):
  turn on the color-blind mode.
