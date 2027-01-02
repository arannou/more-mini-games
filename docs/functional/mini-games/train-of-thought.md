# Train of Thought mini-game

This is a remake of the Lumosity game described below.

## Sources

When they differ, the first source in this list wins.

1. The owner's game description (PDF, in French), received on 2027-01-02.
2. The Lumosity help pages on [levels and scores](https://help.lumosity.com/hc/en-us/articles/12838545894807-Train-of-Thought)
   and [controls](https://help.lumosity.com/hc/en-us/articles/204342300-How-do-I-direct-the-trains-in-Train-of-Thought),
   and [Lumosity's article on the game](https://lumosity.com/en/blog/train-of-thought-a-closer-look-at-lumositys-most-popular-game),
   used to check and complete the PDF.

Neither source gives every rule. What is marked **suggested** below comes from us and waits
for the owner's answers in the [decisions](../../decisions/2027-01-02-train-of-thought.md).

## Concept

Trains of different colors enter a railway network and move by themselves. The player guides
each one to the station of its color by changing the switches. The player never controls a
train directly.

The game trains divided attention, concentration, anticipation, quick decisions and working
memory. Its core is watching several trains at the same time.

## Words used

- A **round** is one game on one level, from the first train to the last.
- A **mistake** is a train that arrives at the wrong station.

## Gameplay

### Network

The network is made of tracks, switches and stations. Trains enter it, pass through switches
and end at a station. Suggested: there is one entrance, each station is reached by exactly
one route, and a new network is generated for each round.

### Trains

Each train has a color that sets its destination. It moves by itself, and several trains can
be on the network together.

### Switches

A switch sends trains in one of two directions. Clicking or tapping it changes the direction,
which stays until the next click. The change must be made before a train reaches the switch;
after that, it only affects the following trains.

### Two-color trains

From level 8, some trains and stations have two colors. The train must go to the station with
the same combination.

## Score and mistakes

- A train that reaches its station is worth 100 points, multiplied by the level.
- A mistake gives no points and takes none away.
- Good play makes the trains arrive more often. A mistake slows the arrivals for a while.

The PDF limits the number of mistakes without saying what happens beyond the limit. On
Lumosity, the limit decides whether the player moves up a level, and the help page mentions
no early end. Suggested: do the same, so the round always continues to its last train.

## Levels

There are 14 levels. The PDF gives the allowed mistakes, and says that the number of trains
and their pace increase. The numbers of stations and trains are suggested. Lumosity's article
mentions 14 stations at most.

| Level | Stations (suggested)         | Trains (suggested)  | Mistakes allowed |
| ----- | ---------------------------- | ------------------- | ---------------- |
| 1     | 3                            | 15                  | 3                |
| 2-10  | One more per level, up to 12 | 5 more per level    | 3                |
| 11    | 13                           | 65                  | 2                |
| 12    | 14                           | 70                  | 2                |
| 13    | 14                           | 75                  | 1                |
| 14    | 14                           | 75, 80, 85, then 90 | 1, to go up      |

The PDF says "first levels" for three mistakes. Applying this up to level 10 is our reading.

Level 14 has sublevels, with up to 90 trains. On Lumosity, a round with one mistake or none
moves the player up a sublevel, and four or more mistakes reduce the trains in the next round.
The four sublevels above are suggested.

## Course of a round

1. **Setup**: the network appears with its stations and switches.
2. **Arrival**: a train enters with its color.
3. **Preparation**: the player finds its station and sets the switches on its way.
4. **Movement**: the train advances and passes through the switches.
5. **Validation**: the train reaches its station, or the wrong one.
6. **New arrivals**: other trains enter while the player handles those already there.
7. **End**: the result shows the score, the mistakes and whether the next level is reached.

## Information shown during a round

| Information      | Use                                    |
| ---------------- | -------------------------------------- |
| Level            | Know the difficulty and the multiplier |
| Score            | Follow the points                      |
| Mistakes         | Compare with the number allowed        |
| Trains remaining | Know how far the end of the round is   |

## Differences for the remake

- The pictures, sounds and networks are made for this project, not copied from Lumosity.
- A symbol goes with each color, so that the game does not depend on color alone.
- The game is playable on a smartphone, in landscape, as the other games are.

## Stories

- [MG-032](../../specifications/features/backlog/MG-032-guide-trains-to-their-stations.md):
  guide trains to their stations.
- [MG-033](../../specifications/features/backlog/MG-033-progress-through-train-of-thought-levels.md):
  progress through the levels.
- [MG-034](../../specifications/features/backlog/MG-034-guide-two-color-trains.md): guide
  two-color trains.
- [MG-035](../../specifications/features/backlog/MG-035-adapt-the-pace-of-the-trains.md):
  adapt the pace of the trains.
- [MG-036](../../specifications/features/backlog/MG-036-play-train-of-thought-level-14.md):
  play the sublevels of level 14.
