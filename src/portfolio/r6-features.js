// Group labels and optional values for the project’s feature list.
export const r6Features = [
  {
    name: 'Aimbot',
    groups: {
      'Aim settings': [
        ['Enable Aimbot'],
        ['Strength', '0–100'],
        ['Humanization', '0–100'],
        ['Arc', '0–100'],
        ['Sensitivity', '10–300 (100 = 1.0×)'],
        ['Custom aim key, including mouse buttons'],
        ['Unlock Y-axis'],
        ['Aim line']
      ],
      'Field of view': [
        ['FOV', '1–500 px'],
        ['FOV ring with a custom RGBA color']
      ],
      'Target lock': [
        ['Hold the aim key to lock onto the enemy closest to your crosshair. The lock tracks that target until you release the key.']
      ]
    }
  },
  {
    name: 'Visuals',
    groups: {
      Players: [
        ['Enable ESP'],
        ['4 box styles with custom color'],
        ['4 fill modes with two gradient colors'],
        ['Health bar'],
        ['Operator icon and name'],
        ['Distance and snapline'],
        ['Head circle with custom color'],
        ['Direction with custom color'],
        ['Cone length', '5–60'],
        ['Cone width', '5–80']
      ],
      Skeleton: [
        ['Internal / External source'],
        ['Stick, Bones and Body styles'],
        ['Yams joint dots'],
        ['Thickness, body size and head size'],
        ['Custom skeleton color'],
        ['Show bones'],
        ['Curved limbs'],
        ['Outline'],
        ['Glow with custom color and size']
      ],
      Filters: [
        ['Team check'],
        ['Dead check'],
        ['Max distance', '10–500 m'],
        ['ESP lead', '0–3.0'],
        ['Box smoothing', '0–95%']
      ]
    }
  },
  {
    name: 'Radar / Overlay',
    groups: {
      Radar: [
        ['Enable radar'],
        ['Size', '160–700 px'],
        ['Range', '10–120 m'],
        ['Tilt', '20–90°'],
        ['Background opacity', '0–100'],
        ['Turns with view'],
        ['Glow outline'],
        ['Height stems'],
        ['Operator icons'],
        ['Health ring'],
        ['Colors for enemies, yourself and the border']
      ],
      'Overlay and startup': [
        ['Watermark'],
        ['Stream Proof'],
        ['Intro on load']
      ],
      'Optional radar map': [
        ['Map dots with custom color'],
        ['Dot size, brightness and height shown'],
        ['Rescan map']
      ]
    }
  },
  {
    name: 'Chams',
    groups: {
      Models: [
        ['Enable Chams'],
        ['Outline'],
        ['Custom .obj model selection'],
        ['Use Model Color with a custom color picker'],
        ['Refresh Models'],
        ['Pose With Skeleton'],
        ['Model facing', '0–359°']
      ],
      Visibility: [
        ['Vis Check dims models behind walls.'],
        ['Show Hidden In Colour with a custom color picker'],
        ['Test every', '4–50 cm']
      ],
      Appearance: [
        ['Flat, Gradient and Texture materials'],
        ['Body, Edge, Color 1 and Color 2 pickers'],
        ['Edge falloff', '5–100'],
        ['Texture size', '2–30'],
        ['Drift speed', '0–100'],
        ['Opacity', '5–100'],
        ['Separate body and head sizes for each material']
      ]
    }
  },
  {
    name: 'Configs',
    groups: {
      'Saved configs': [
        ['Name each config and save it to the list.'],
        ['Double-click a saved config to load it.']
      ],
      'Config controls': [
        ['Save, load and delete configs.'],
        ['Click Delete twice to confirm removal.']
      ],
      Autosave: [
        ['The active config is marked “(loaded)”.'],
        ['Changes save to the loaded config every 5 seconds.']
      ]
    }
  }
];
