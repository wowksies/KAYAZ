// The site and the static page builder share these routes and titles.
export const projects = [
  {
    name: 'KAYAZ R6 Ext/Int',
    path: '/projects/r6',
    category: 'Rainbow Six Siege',
    kind: 'Private access',
    description: 'The external build uses a driver for read-only access. I can adapt it into an internal build for features like character dances and chams.',
    access: '/external',
    media: [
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
