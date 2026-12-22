// Each section owns the settings and captures that appear together on the page.
export const r6Features = [
  {
    id: 'aimbot',
    name: 'Aimbot',
    groups: {
      'Aim settings': [
        ['Enable Aimbot'],
        ['Strength', '0–100'],
        ['Humanization', '0–100'],
        ['Arc', '0–100'],
        ['Sensitivity', '10–300 (100 = 1.0×)'],
        ['Custom aim key, including mouse buttons'],
        ['Unlock Y-Axis'],
        ['Aim Line']
      ],
      'Field of view': [
        ['FOV', '1–500 px'],
        ['FOV ring with custom RGBA color']
      ],
      'Target lock': [
        ['Locks onto the enemy closest to your crosshair and tracks that target while your aim key is held.']
      ]
    },
    media: [
      { src: '/projects/r6int3.webp', width: 1915, height: 928,
        alt: 'Field of view ring around the crosshair in the shooting range', caption: 'Field of view in the shooting range' }
    ]
  },
  {
    id: 'visuals',
    name: 'Visuals',
    groups: {
      Players: [
        ['Enable ESP'],
        ['4 box styles with custom color'],
        ['4 fill modes with two gradient colors'],
        ['Health Bar'],
        ['Operator Icon and Name'],
        ['Distance and Snapline'],
        ['Head Circle with custom color'],
        ['Direction with custom color'],
        ['Cone Length', '5–60'],
        ['Cone Width', '5–80']
      ],
      Skeleton: [
        ['External source'],
        ['Stick / Bones / Body styles'],
        ['Yams joint dots'],
        ['Thickness, Body Size and Head Size'],
        ['Custom skeleton color'],
        ['Show Bones'],
        ['Curved Limbs'],
        ['Outline'],
        ['Glow with custom color and size']
      ],
      Filters: [
        ['Team Check'],
        ['Dead Check'],
        ['Max Distance', '10–500 m'],
        ['ESP Lead', '0–3.0'],
        ['Box Smoothing', '0–95%']
      ]
    },
    media: [
      { src: '/projects/r6-skeleton.png', width: 1355, height: 1378,
        alt: 'Pink skeleton and joint markers on the victory screen', caption: 'Skeleton on the victory screen' },
      { src: '/projects/r6.webp', width: 1600, height: 899,
        alt: 'Player outlines and skeletons across several rooms during a match', caption: 'Player visuals in a match' }
    ]
  },
  {
    id: 'radar',
    name: 'Radar / Overlay',
    groups: {
      Radar: [
        ['Enable Radar'],
        ['Size', '160–700 px'],
        ['Range', '10–120 m'],
        ['Tilt', '20–90°'],
        ['Background Opacity', '0–100'],
        ['Turns With View'],
        ['Glow Outline'],
        ['Height Stems'],
        ['Operator Icons'],
        ['Health Ring'],
        ['Enemy, Your and Border colors']
      ],
      'Overlay and startup': [
        ['Watermark'],
        ['Stream Proof'],
        ['Intro On Load']
      ],
      'Optional radar map': [
        ['Map Dots with custom color'],
        ['Dot Size, Brightness and Height Shown'],
        ['Rescan Map']
      ]
    },
    media: [
      { src: '/projects/r6-menu.png', width: 1913, height: 1074,
        alt: 'KAYAZ radar settings and the radar map in the top left of the shooting range', caption: 'Radar and overlay settings' }
    ]
  },
  {
    id: 'chams',
    name: 'Chams',
    summary: 'Fully external custom model chams.',
    groups: {
      Appearance: [
        ['Flat / Gradient / Texture materials'],
        ['Body, Edge, Color 1 and Color 2 pickers'],
        ['Edge Falloff', '5–100'],
        ['Texture Size', '2–30'],
        ['Drift Speed', '0–100'],
        ['Opacity', '5–100'],
        ['Body Size and Head Size per material']
      ]
    },
    media: [
      { src: '/projects/r6/chams/lobby.webp', width: 1919, height: 1079,
        alt: 'Pink custom model chams in the first-floor lobby', caption: 'Pink chams in the lobby' },
      { src: '/projects/r6/chams/kitchen.webp', width: 1919, height: 1079,
        alt: 'Blue model chams behind the kitchen corridor wall', caption: 'Kitchen corridor' },
      { src: '/projects/r6/chams/farmlands.webp', width: 1918, height: 1078,
        alt: 'Green model chams at several distances in the Farmlands camera view', caption: 'Farmlands camera view' },
      { src: '/projects/r6/chams/exterior.webp', width: 1161, height: 1196,
        alt: 'Full-length view of light blue model chams outside', caption: 'Full model outdoors' },
      { src: '/projects/r6/chams/corridor.webp', width: 1915, height: 1074,
        alt: 'Pink model chams in the security corridor', caption: 'Security corridor' },
      { src: '/projects/r6/chams/operator.webp', width: 1919, height: 1079,
        alt: 'Close-up of blue model chams on the operator screen', caption: 'Operator close-up' }
    ]
  },
  {
    id: 'configs',
    name: 'Configs',
    groups: {
      'Saved configs': [
        ['Saved config list with double-click to load'],
        ['Custom config names']
      ],
      'Config controls': [
        ['Save / Load / Delete'],
        ['Two-click delete confirmation']
      ],
      Autosave: [
        ['Autosave every 5 seconds to the loaded config'],
        ['Active config']
      ]
    },
    media: [
      { src: '/projects/r6int2.webp', width: 1600, height: 932,
        alt: 'Original shooting range screenshot with dark wireframe models', caption: 'Original shooting range screenshot' },
      { src: '/projects/r6-gameplay.mp4', video: true, width: 1280, height: 720,
        alt: 'Original KAYAZ R6 gameplay recording', caption: 'Original gameplay clip · 0:29' }
    ]
  }
];
