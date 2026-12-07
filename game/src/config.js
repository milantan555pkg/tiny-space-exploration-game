// Stellar Cartographer — configuration: the Kestrel system, its bodies, and the
// numbers that tune the game. All values here are the game's own design.

export const VIEW_W = 1280;
export const VIEW_H = 720;

// The star system is much larger than one screen; the camera follows the ship.
export const WORLD_W = 5200;
export const WORLD_H = 3600;

export const SHIP = {
  radius: 14,
  turnSpeed: 3.4, // radians per second
  thrust: 260, // px per second squared
  drag: 0.55, // velocity damping per second
  maxSpeed: 320,
  hull: 100,
  scanRange: 190, // px: how close you must be to survey a body
  collectRange: 150, // px: how close you must be to gather crystals
};

export const WIN_CRYSTALS = 40; // xenocrystals needed, with every site surveyed, to finish

// Six bodies worth reaching, each with its own look, resource and story line.
export const BODIES = [
  {
    id: 'ember',
    name: 'Ember Prime',
    kind: 'Desert world',
    color: '#e07840',
    dark: '#8a3d16',
    ring: false,
    x: 700, y: 620, radius: 92,
    resource: 'Xenocrystals',
    yield: 12,
    blurb: 'Glass dunes under a thin orange sky. Crystal veins glitter in the canyons.',
  },
  {
    id: 'tidewater',
    name: 'Tidewater',
    kind: 'Ocean world',
    color: '#3f8fd2',
    dark: '#17456e',
    ring: false,
    x: 2350, y: 420, radius: 104,
    resource: 'Xenocrystals',
    yield: 10,
    blurb: 'One endless sea. The crystals grow on the reefs just below the waves.',
  },
  {
    id: 'frostfall',
    name: 'Frostfall',
    kind: 'Ice world',
    color: '#bfe3f2',
    dark: '#5f8ba3',
    ring: true,
    x: 4300, y: 700, radius: 84,
    resource: 'Xenocrystals',
    yield: 8,
    blurb: 'A ringed ice giant moon. Frozen geysers vent crystal dust into orbit.',
  },
  {
    id: 'verdant',
    name: 'Verdant',
    kind: 'Jungle world',
    color: '#58b368',
    dark: '#1f5c2e',
    ring: false,
    x: 950, y: 2650, radius: 110,
    resource: 'Xenocrystals',
    yield: 10,
    blurb: 'Bioluminescent canopy. The flora itself stores the crystals like fruit.',
  },
  {
    id: 'shipyard',
    name: 'The Shipyard',
    kind: 'Derelict station',
    color: '#c9a227',
    dark: '#6e5510',
    ring: false,
    x: 2900, y: 2400, radius: 70,
    resource: 'Salvage',
    yield: 14,
    blurb: 'A dead orbital dock, dark for forty years. Its cargo bays are still full.',
  },
  {
    id: 'maw',
    name: 'The Maw',
    kind: 'Anomaly',
    color: '#a86ee0',
    dark: '#4d2a7d',
    ring: true,
    x: 4650, y: 2900, radius: 78,
    resource: 'Xenocrystals',
    yield: 16,
    blurb: 'Something bends light here. The readings make no sense, but the crystals do.',
  },
];

export const ASTEROID_COUNT = 26;
export const ASTEROID_MIN_R = 12;
export const ASTEROID_MAX_R = 34;

export const STAR_COUNT = 700;
export const NEBULA_COUNT = 7;
