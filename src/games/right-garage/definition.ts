import type { GameDefinition } from '../types';
import iconUrl from './assets/icon.svg';
import pictureUrl from './assets/screenshot.jpg';

export const rightGarage: GameDefinition = {
  id: 'right-garage',
  title: 'Right Garage',
  synopsis: [
    'Cars drive into town one after the other, and each one wants the garage of its own color.',
    'You cannot steer them, but you can change the junctions on their way. Look ahead: several cars are on the road at the same time.',
  ],
  iconUrl,
  picture: {
    url: pictureUrl,
    alt: 'Roads seen from above lead from a tunnel to a red, a blue and a yellow garage. Cars are on their way, and round signs with an arrow show the direction of the two junctions.',
    width: 1280,
    height: 720,
  },
  controls: [
    {
      title: 'With a mouse',
      steps: [
        'Click a junction to change its direction. The arrow shows where cars will go.',
        'Change it before a car reaches it: after that, only the next cars follow the new direction.',
        'Click Menu to pause or quit.',
      ],
    },
    {
      title: 'On a touch screen',
      steps: [
        'Hold your phone sideways.',
        'Tap a junction to change its direction. The arrow shows where cars will go.',
        'Change it before a car reaches it: after that, only the next cars follow the new direction.',
        'Tap Menu to pause or quit.',
      ],
    },
  ],
  load: async () => (await import('./launch')).launch,
};
