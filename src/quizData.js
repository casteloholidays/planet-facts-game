/**
 * Quiz questions for each planet.
 * Each planet has an array of question objects with:
 *   - question: the quiz question text
 *   - options: array of 4 answer strings
 *   - correct: index (0-3) of the correct answer
 *   - fact: a fun fact shown after answering
 */
const QUIZ_DATA = {
  Mercury: [
    {
      question: 'Mercury is the closest planet to the Sun. How long does one orbit take?',
      options: ['88 Earth days', '365 Earth days', '24 Earth days', '687 Earth days'],
      correct: 0,
      fact: 'Mercury zips around the Sun in just 88 Earth days — the fastest orbit in our solar system!',
    },
    {
      question: 'What is Mercury\'s surface temperature range?',
      options: ['-180°C to 430°C', '-50°C to 100°C', '0°C to 200°C', '-280°C to 530°C'],
      correct: 0,
      fact: 'With almost no atmosphere to trap heat, Mercury swings wildly between -180°C at night and 430°C during the day.',
    },
    {
      question: 'How many moons does Mercury have?',
      options: ['1', '2', '0', '3'],
      correct: 2,
      fact: 'Mercury and Venus are the only two planets in our solar system with zero moons.',
    },
    {
      question: 'Mercury is the smallest planet in our solar system. What is its diameter?',
      options: ['12,756 km', '4,879 km', '6,792 km', '3,475 km'],
      correct: 1,
      fact: 'At just 4,879 km in diameter, Mercury is only slightly larger than Earth\'s Moon.',
    },
    {
      question: 'How long is one day (sunrise to sunrise) on Mercury?',
      options: ['24 hours', '59 Earth days', '176 Earth days', '10 Earth hours'],
      correct: 2,
      fact: 'A single solar day on Mercury lasts 176 Earth days — two full Mercury years!',
    },
    {
      question: 'What type of planet is Mercury?',
      options: ['Gas Giant', 'Ice Giant', 'Terrestrial', 'Dwarf Planet'],
      correct: 2,
      fact: 'Mercury is a terrestrial (rocky) planet with a massive iron core making up about 75% of its radius.',
    },
  ],

  Venus: [
    {
      question: 'Venus is often called Earth\'s "twin." Why?',
      options: ['Same number of moons', 'Similar size and mass', 'Same atmosphere', 'Identical orbit'],
      correct: 1,
      fact: 'Venus is nearly the same size as Earth (95% of Earth\'s diameter) and 82% of Earth\'s mass.',
    },
    {
      question: 'What makes Venus the hottest planet in the solar system?',
      options: ['It\'s closest to the Sun', 'Runaway greenhouse effect', 'Volcanic eruptions', 'Solar winds'],
      correct: 1,
      fact: 'Despite being farther from the Sun than Mercury, Venus\'s thick CO₂ atmosphere traps heat at a scorching 465°C!',
    },
    {
      question: 'Venus rotates in which direction compared to most planets?',
      options: ['Same direction', 'Opposite direction (retrograde)', 'It doesn\'t rotate', 'Sideways'],
      correct: 1,
      fact: 'Venus spins backwards (retrograde rotation), meaning the Sun rises in the west and sets in the east.',
    },
    {
      question: 'How long is a day on Venus compared to its year?',
      options: ['Day is shorter', 'Day is longer', 'They are equal', 'Venus has no day cycle'],
      correct: 1,
      fact: 'A Venusian day (243 Earth days) is actually longer than its year (225 Earth days)!',
    },
    {
      question: 'What is Venus\'s atmosphere primarily made of?',
      options: ['Nitrogen', 'Oxygen', 'Carbon dioxide', 'Hydrogen'],
      correct: 2,
      fact: 'Venus\'s atmosphere is 96.5% carbon dioxide with clouds of sulfuric acid — not a great vacation spot!',
    },
    {
      question: 'How many moons does Venus have?',
      options: ['0', '1', '2', '4'],
      correct: 0,
      fact: 'Venus is one of only two planets (along with Mercury) that has no natural satellites at all.',
    },
  ],

  Earth: [
    {
      question: 'What percentage of Earth\'s surface is covered by water?',
      options: ['50%', '71%', '85%', '60%'],
      correct: 1,
      fact: 'About 71% of Earth\'s surface is water, which is why it\'s often called the "Blue Planet."',
    },
    {
      question: 'Earth\'s atmosphere is primarily composed of which gas?',
      options: ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Argon'],
      correct: 2,
      fact: 'Earth\'s atmosphere is 78% nitrogen and 21% oxygen — the oxygen we breathe is actually the minority!',
    },
    {
      question: 'How old is Earth approximately?',
      options: ['2.5 billion years', '4.5 billion years', '6.5 billion years', '1 billion years'],
      correct: 1,
      fact: 'Earth formed about 4.54 billion years ago from the solar nebula — and life appeared within its first billion years.',
    },
    {
      question: 'What is Earth\'s only natural satellite?',
      options: ['Phobos', 'Titan', 'The Moon', 'Europa'],
      correct: 2,
      fact: 'The Moon is about 1/4 the size of Earth and is thought to have formed from a giant impact 4.5 billion years ago.',
    },
    {
      question: 'What is the diameter of Earth?',
      options: ['10,200 km', '12,756 km', '15,300 km', '8,900 km'],
      correct: 1,
      fact: 'Earth\'s diameter is 12,756 km at the equator, but slightly less pole-to-pole because it bulges at the equator.',
    },
    {
      question: 'Earth is the densest planet in the solar system. True or false?',
      options: ['True', 'False', 'Only the densest rocky planet', 'Second densest'],
      correct: 0,
      fact: 'Earth has an average density of 5.51 g/cm³, making it the densest planet in our entire solar system!',
    },
  ],

  Mars: [
    {
      question: 'Why is Mars called the "Red Planet"?',
      options: ['Red clouds', 'Iron oxide (rust) on its surface', 'Red oceans', 'Volcanic lava'],
      correct: 1,
      fact: 'Mars gets its red colour from iron oxide (rust) in its soil — the entire planet is basically rusty!',
    },
    {
      question: 'What is the tallest volcano in the solar system, found on Mars?',
      options: ['Mount Everest', 'Olympus Mons', 'Mauna Kea', 'Tharsis Montes'],
      correct: 1,
      fact: 'Olympus Mons is about 21.9 km high — nearly 2.5 times the height of Mount Everest!',
    },
    {
      question: 'How many moons does Mars have?',
      options: ['0', '1', '2', '4'],
      correct: 2,
      fact: 'Mars has two small, irregularly shaped moons: Phobos and Deimos, named after the Greek gods of fear and terror.',
    },
    {
      question: 'A year on Mars is approximately how long?',
      options: ['365 Earth days', '500 Earth days', '687 Earth days', '900 Earth days'],
      correct: 2,
      fact: 'A Martian year is 687 Earth days — nearly two Earth years!',
    },
    {
      question: 'What is the average temperature on Mars?',
      options: ['-65°C', '15°C', '-140°C', '0°C'],
      correct: 0,
      fact: 'Mars is cold! The average temperature is -65°C, although it can range from -140°C to 20°C.',
    },
    {
      question: 'Mars has the largest canyon system in the solar system. What is it called?',
      options: ['Grand Canyon', 'Valles Marineris', 'Hellas Basin', 'Ares Vallis'],
      correct: 1,
      fact: 'Valles Marineris is over 4,000 km long and up to 7 km deep — dwarfing Earth\'s Grand Canyon.',
    },
  ],

  Jupiter: [
    {
      question: 'Jupiter is the largest planet. How many Earths could fit inside it?',
      options: ['About 500', 'About 1,300', 'About 100', 'About 5,000'],
      correct: 1,
      fact: 'Jupiter is so massive that about 1,300 Earths could fit inside it by volume!',
    },
    {
      question: 'What is Jupiter\'s Great Red Spot?',
      options: ['A volcano', 'A massive storm', 'A crater', 'A continent'],
      correct: 1,
      fact: 'The Great Red Spot is a gigantic storm that has been raging for at least 350 years — it\'s bigger than Earth!',
    },
    {
      question: 'How long is a day on Jupiter?',
      options: ['24 hours', '10 hours', '48 hours', '9 hours 56 minutes'],
      correct: 3,
      fact: 'Jupiter has the shortest day of all planets at just 9 hours 56 minutes, despite being the largest!',
    },
    {
      question: 'How many known moons does Jupiter have (approximately)?',
      options: ['12', '27', '95', '50'],
      correct: 2,
      fact: 'Jupiter has at least 95 known moons! The four largest (Io, Europa, Ganymede, Callisto) were discovered by Galileo in 1610.',
    },
    {
      question: 'What type of planet is Jupiter?',
      options: ['Terrestrial', 'Ice Giant', 'Gas Giant', 'Dwarf Planet'],
      correct: 2,
      fact: 'Jupiter is a gas giant primarily made of hydrogen and helium — it has no solid surface!',
    },
    {
      question: 'Which of Jupiter\'s moons is considered most likely to harbour life?',
      options: ['Io', 'Callisto', 'Ganymede', 'Europa'],
      correct: 3,
      fact: 'Europa has a subsurface ocean beneath its icy crust that may contain more water than all of Earth\'s oceans combined.',
    },
  ],

  Saturn: [
    {
      question: 'What are Saturn\'s rings primarily made of?',
      options: ['Rock and dust', 'Ice and rock particles', 'Gas', 'Liquid metal'],
      correct: 1,
      fact: 'Saturn\'s rings are made of billions of particles of ice and rock, ranging from tiny grains to house-sized chunks.',
    },
    {
      question: 'Saturn is less dense than water. What does this mean?',
      options: ['It would sink slowly', 'It would float', 'It would dissolve', 'It would freeze the water'],
      correct: 1,
      fact: 'Saturn\'s average density is just 0.687 g/cm³ — less than water! If you had a big enough bathtub, it would float.',
    },
    {
      question: 'How many known moons does Saturn have?',
      options: ['62', '83', '146', '27'],
      correct: 2,
      fact: 'Saturn has 146 known moons — the most of any planet! Its largest moon, Titan, is bigger than Mercury.',
    },
    {
      question: 'What is unique about Saturn\'s moon Titan?',
      options: ['It has rings', 'It has a thick atmosphere and liquid lakes', 'It is volcanic', 'It orbits backwards'],
      correct: 1,
      fact: 'Titan is the only moon with a substantial atmosphere and has lakes of liquid methane and ethane on its surface.',
    },
    {
      question: 'How long does it take Saturn to orbit the Sun?',
      options: ['11.86 years', '29.46 years', '84 years', '165 years'],
      correct: 1,
      fact: 'Saturn takes 29.46 Earth years to complete one orbit — so a Saturn year is nearly three Earth decades!',
    },
    {
      question: 'How fast do winds blow on Saturn?',
      options: ['Up to 500 km/h', 'Up to 1,800 km/h', 'Up to 200 km/h', 'Up to 100 km/h'],
      correct: 1,
      fact: 'Saturn has among the fastest winds in the solar system, reaching up to 1,800 km/h at the equator!',
    },
  ],

  Uranus: [
    {
      question: 'What makes Uranus unique among the planets?',
      options: ['It has no rings', 'It rotates on its side', 'It has no moons', 'It\'s the smallest gas planet'],
      correct: 1,
      fact: 'Uranus has an extreme axial tilt of 98° — it essentially rolls around the Sun on its side!',
    },
    {
      question: 'What gives Uranus its blue-green colour?',
      options: ['Water oceans', 'Methane in the atmosphere', 'Copper deposits', 'Reflected light from its rings'],
      correct: 1,
      fact: 'Methane in Uranus\'s upper atmosphere absorbs red light and reflects blue-green light back to us.',
    },
    {
      question: 'What type of planet is Uranus?',
      options: ['Gas Giant', 'Terrestrial', 'Ice Giant', 'Rocky Planet'],
      correct: 2,
      fact: 'Uranus is an "ice giant" — its mantle is made of water, methane, and ammonia ices rather than hydrogen gas.',
    },
    {
      question: 'How many rings does Uranus have?',
      options: ['0', '5', '13', '7'],
      correct: 2,
      fact: 'Uranus has 13 known rings. They are very faint and dark, unlike Saturn\'s bright, icy rings.',
    },
    {
      question: 'How long is a year on Uranus?',
      options: ['29 Earth years', '84 Earth years', '165 Earth years', '12 Earth years'],
      correct: 1,
      fact: 'Uranus takes 84 Earth years to orbit the Sun — a single season on Uranus lasts 21 years!',
    },
    {
      question: 'How many known moons does Uranus have?',
      options: ['5', '15', '28', '62'],
      correct: 2,
      fact: 'Uranus has 28 known moons, all named after characters from the works of Shakespeare and Alexander Pope.',
    },
  ],

  Neptune: [
    {
      question: 'Neptune has the strongest winds in the solar system. How fast can they reach?',
      options: ['800 km/h', '1,200 km/h', '2,100 km/h', '500 km/h'],
      correct: 2,
      fact: 'Neptune\'s winds can reach a staggering 2,100 km/h — the fastest in the solar system!',
    },
    {
      question: 'How was Neptune discovered?',
      options: ['Telescope observation', 'Mathematical prediction', 'Space probe', 'Accident'],
      correct: 1,
      fact: 'Neptune was predicted mathematically before it was seen! Its gravity was affecting Uranus\'s orbit, leading astronomers to find it in 1846.',
    },
    {
      question: 'How long does it take Neptune to orbit the Sun?',
      options: ['84 years', '164.8 years', '248 years', '30 years'],
      correct: 1,
      fact: 'Neptune takes 164.8 Earth years to orbit the Sun — it completed its first full orbit since discovery in 2011!',
    },
    {
      question: 'What is Neptune\'s largest moon?',
      options: ['Nereid', 'Proteus', 'Triton', 'Despina'],
      correct: 2,
      fact: 'Triton is Neptune\'s largest moon and orbits in the opposite direction — it was likely captured from the Kuiper Belt.',
    },
    {
      question: 'What gives Neptune its vivid blue colour?',
      options: ['Water', 'Methane', 'Nitrogen', 'Helium'],
      correct: 1,
      fact: 'Like Uranus, methane in Neptune\'s atmosphere absorbs red light, but Neptune appears a more vivid blue due to an unknown atmospheric component.',
    },
    {
      question: 'What is the average temperature on Neptune\'s cloud tops?',
      options: ['-100°C', '-150°C', '-200°C', '-250°C'],
      correct: 2,
      fact: 'Neptune\'s cloud tops average -200°C, making it one of the coldest places in the solar system.',
    },
  ],
};

export default QUIZ_DATA;
