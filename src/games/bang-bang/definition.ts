import type { GameDefinition } from '../types';
import iconUrl from './assets/icon.svg';
import pictureUrl from './assets/screenshot.jpg';

export const bangBang: GameDefinition = {
  id: 'bang-bang',
  title: 'Bang! Bang!',
  synopsis: [
    'Two cannons, Red and Green, face each other across the hills. Take turns with a friend on the same device and be the first to hit the other cannon.',
    'One direct hit is enough, so watch where each shell lands and correct your aim. Be careful: you can also hit your own cannon.',
  ],
  iconUrl,
  picture: {
    url: pictureUrl,
    alt: 'A red cannon on the left has fired a shell over green hills, towards a green cannon on the right. The fire control is below.',
    width: 1280,
    height: 720,
  },
  hasHighScores: false,
  controls: [
    {
      title: 'With a mouse',
      steps: [
        'Click plus or minus to set the angle of your cannon and the velocity of the shell.',
        'Click 0.1, 1 or 10 to choose how much each click changes them.',
        'Click Fire! to shoot, then let the other player take their turn.',
      ],
    },
    {
      title: 'On a touch screen',
      steps: [
        'Hold your phone sideways.',
        'Tap plus or minus to set the angle of your cannon and the velocity of the shell.',
        'Tap 0.1, 1 or 10 to choose how much each tap changes them.',
        'Tap Fire! to shoot, then pass the phone to the other player.',
      ],
    },
  ],
  load: async () => (await import('./launch')).launch,
};
