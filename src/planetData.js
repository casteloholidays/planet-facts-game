/**
 * Planet data for the solar system.
 * 
 * - radius: visual radius in scene units
 * - distance: orbital distance from the Sun (scene units)
 * - orbitSpeed: radians per frame (scaled for visual effect)
 * - rotationSpeed: self-rotation speed
 * - color: base hex color for the material
 * - emissive: optional emissive hex color
 * - tilt: axial tilt in radians
 * - ringInner / ringOuter / ringColor: optional ring geometry
 * - facts: planet info for the UI panel
 */
const PLANET_DATA = [
  {
    name: 'Mercury',
    radius: 0.38,
    distance: 8,
    orbitSpeed: 0.0048,
    rotationSpeed: 0.005,
    color: 0xb0a090,
    tilt: 0.03,
    facts: {
      'Type': 'Terrestrial',
      'Diameter': '4,879 km',
      'Day Length': '59 Earth days',
      'Year Length': '88 Earth days',
      'Moons': '0',
      'Temperature': '-180°C to 430°C',
    },
  },
  {
    name: 'Venus',
    radius: 0.72,
    distance: 12,
    orbitSpeed: 0.0035,
    rotationSpeed: 0.002,
    color: 0xe8cda0,
    tilt: 3.09,
    facts: {
      'Type': 'Terrestrial',
      'Diameter': '12,104 km',
      'Day Length': '243 Earth days',
      'Year Length': '225 Earth days',
      'Moons': '0',
      'Temperature': '465°C (avg)',
    },
  },
  {
    name: 'Earth',
    radius: 0.76,
    distance: 16,
    orbitSpeed: 0.003,
    rotationSpeed: 0.01,
    color: 0x4488cc,
    emissive: 0x112244,
    tilt: 0.41,
    facts: {
      'Type': 'Terrestrial',
      'Diameter': '12,756 km',
      'Day Length': '24 hours',
      'Year Length': '365.25 days',
      'Moons': '1',
      'Temperature': '15°C (avg)',
    },
  },
  {
    name: 'Mars',
    radius: 0.53,
    distance: 20,
    orbitSpeed: 0.0024,
    rotationSpeed: 0.009,
    color: 0xc1440e,
    tilt: 0.44,
    facts: {
      'Type': 'Terrestrial',
      'Diameter': '6,792 km',
      'Day Length': '24h 37m',
      'Year Length': '687 Earth days',
      'Moons': '2',
      'Temperature': '-65°C (avg)',
    },
  },
  {
    name: 'Jupiter',
    radius: 2.2,
    distance: 28,
    orbitSpeed: 0.0013,
    rotationSpeed: 0.02,
    color: 0xd4a56a,
    tilt: 0.05,
    facts: {
      'Type': 'Gas Giant',
      'Diameter': '142,984 km',
      'Day Length': '9h 56m',
      'Year Length': '11.86 Earth years',
      'Moons': '95',
      'Temperature': '-110°C (cloud top)',
    },
  },
  {
    name: 'Saturn',
    radius: 1.8,
    distance: 36,
    orbitSpeed: 0.0009,
    rotationSpeed: 0.018,
    color: 0xe8d5a3,
    tilt: 0.47,
    ringInner: 2.4,
    ringOuter: 4.0,
    ringColor: 0xc8b080,
    facts: {
      'Type': 'Gas Giant',
      'Diameter': '120,536 km',
      'Day Length': '10h 42m',
      'Year Length': '29.46 Earth years',
      'Moons': '146',
      'Temperature': '-140°C (cloud top)',
    },
  },
  {
    name: 'Uranus',
    radius: 1.2,
    distance: 44,
    orbitSpeed: 0.0006,
    rotationSpeed: 0.012,
    color: 0x7ec8e3,
    tilt: 1.71,
    ringInner: 1.6,
    ringOuter: 2.2,
    ringColor: 0x88bbcc,
    facts: {
      'Type': 'Ice Giant',
      'Diameter': '51,118 km',
      'Day Length': '17h 14m',
      'Year Length': '84 Earth years',
      'Moons': '28',
      'Temperature': '-195°C (cloud top)',
    },
  },
  {
    name: 'Neptune',
    radius: 1.1,
    distance: 52,
    orbitSpeed: 0.0004,
    rotationSpeed: 0.011,
    color: 0x3355aa,
    tilt: 0.49,
    facts: {
      'Type': 'Ice Giant',
      'Diameter': '49,528 km',
      'Day Length': '16h 6m',
      'Year Length': '164.8 Earth years',
      'Moons': '16',
      'Temperature': '-200°C (cloud top)',
    },
  },
];

export default PLANET_DATA;
