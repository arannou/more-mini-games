import type { GameDefinition } from '../types';
import iconUrl from './assets/icon.svg';
import pictureUrl from './assets/screenshot.jpg';

export const bowAndArrow: GameDefinition = {
  id: 'bow-and-arrow',
  title: 'Bow and arrow',
  synopsis: [
    'Take your bow and play through different levels, each with different targets.',
    'An arrow flies straight through every target in its path, so wait for the right moment: each arrow you save earns a bonus.',
  ],
  iconUrl,
  picture: {
    url: pictureUrl,
    alt: 'An archer on the left has shot an arrow through a row of red balloons. Eight are flat and falling, seven still float.',
    width: 1280,
    height: 720,
  },
  controls: [
    {
      title: 'With a mouse',
      steps: [
        'Right-click to load an arrow.',
        'Hold the left button to draw the bow.',
        'Keep holding and move up or down to move the archer.',
        'Release the left button to shoot, then load again.',
        'Press M or Escape to open the menu.',
      ],
    },
    {
      title: 'With a keyboard',
      steps: [
        'Press R to load an arrow.',
        'Hold Space to draw the bow.',
        'Hold the Up or Down arrow key to move the archer, even with the bow drawn.',
        'Release Space to shoot, then load again.',
        'Press M or Escape to open the menu.',
      ],
    },
    {
      title: 'On a touch screen',
      steps: [
        'Hold your phone sideways.',
        'Slide your left thumb up or down to move the archer.',
        'Tap the small Load button to load an arrow.',
        'Press and hold the big Shoot button to draw the bow.',
        'Release it to shoot, then load again.',
      ],
    },
  ],
  load: async () => (await import('./launch')).launch,
};
