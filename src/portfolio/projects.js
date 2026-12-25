import { r6Features } from './r6-features.js';

// The site and the static page builder share these routes and titles.
export const projects = [
  {
    name: 'Type 1 HyperVisor',
    path: '/projects/hypervisor',
    category: 'Virtualization',
    kind: 'Bare metal',
    description: 'My hypervisor reads memory with Secure Boot, TPM 2.0 and HVCI enabled. Version 0.6.0 passed all 16 checks on Windows.',
    cover: {
      src: '/projects/hypervisor/boot.png', width: 1024, height: 768,
      alt: 'KAYAZ.XYZ v0.5.0 boot screen showing Secure Boot on and the hypervisor active'
    },
    test: {
      src: '/projects/hypervisor/windows-test.png', width: 1366, height: 768,
      alt: 'PowerShell reports 16 checks passed, 0 failed. Secure Boot is on, TPM 2.0 is ready, and HVCI and virtualization-based security are running.'
    }
  },
  {
    name: 'KAYAZ R6 External',
    path: '/projects/r6',
    category: 'Rainbow Six Siege',
    kind: 'Source code for sale',
    description: 'Customize aim, ESP, radar and fully external model chams. Message me on Discord to buy the source code.',
    cover: {
      src: '/projects/r6int1.webp', width: 1600, height: 1029,
      alt: 'Gold wireframe effect in the shooting range', caption: 'Original shooting range capture'
    },
    features: r6Features,
    sellSource: true
  },
  {
    name: 'Omnis CS2 External',
    path: '/projects/cs2',
    category: 'Counter-Strike 2',
    kind: 'Open source',
    description: 'My open-source external project for Counter-Strike 2. The screenshot shows the loadout menu and an in-game skin preview.',
    link: 'https://github.com/wowksies/Omnis-CS2-External',
    cover: { src: '/projects/cs2.webp', width: 1600, height: 898, alt: 'Omnis loadout menu and in-game skin preview' }
  }
];
