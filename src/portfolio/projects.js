import { r6Features } from './r6-features.js';

// The site and the static page builder share these routes and titles.
export const projects = [
  {
    name: 'KAYAZ R6 External',
    path: '/projects/r6',
    category: 'Rainbow Six Siege',
    kind: 'Source code for sale',
    description: 'Customize aim, ESP, radar and fully external model chams. Message me on Discord to buy the source code.',
    features: r6Features,
    sellSource: true,
    media: [
      { src: '/projects/r6/chams/lobby.webp', ratio: 1919 / 1079, alt: 'Pink model chams in the first-floor lobby' },
      { src: '/projects/r6/chams/kitchen.webp', alt: 'Blue model chams behind the kitchen corridor wall' },
      { src: '/projects/r6/chams/farmlands.webp', alt: 'Green model chams at several distances in the Farmlands camera view' },
      { src: '/projects/r6/chams/operator.webp', alt: 'Close-up of blue model chams on the operator screen' },
      { src: '/projects/r6/chams/corridor.webp', alt: 'Pink model chams in the security corridor' },
      { src: '/projects/r6/chams/exterior.webp', alt: 'Full-length view of light blue model chams outside' }
    ],
    earlierMedia: [
      { src: '/projects/r6int1.webp', ratio: 1600 / 1029, alt: 'Gold wireframe effect in the shooting range' },
      { src: '/projects/r6-gameplay.mp4', alt: 'R6 gameplay and character dances', video: true },
      { src: '/projects/r6-menu.png', alt: 'KAYAZ settings menu in the shooting range' },
      { src: '/projects/r6-skeleton.png', alt: 'Pink skeleton effect on the victory screen' },
      { src: '/projects/r6int2.webp', alt: 'Dark wireframe effect in the shooting range' }
    ]
  },
  {
    name: 'Omnis CS2 External',
    path: '/projects/cs2',
    category: 'Counter-Strike 2',
    kind: 'Open source',
    description: 'My open-source external project for Counter-Strike 2. The screenshot shows the loadout menu and an in-game skin preview.',
    link: 'https://github.com/wowksies/Omnis-CS2-External',
    media: [
      { src: '/projects/cs2.webp', ratio: 1600 / 898, alt: 'Omnis loadout menu and in-game skin preview' }
    ]
  }
];
