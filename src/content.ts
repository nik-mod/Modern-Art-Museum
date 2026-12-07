export type Artwork = {
  image: { name: string; width: number; height: number; variants: readonly number[] };
  title: string;
  artist: string;
  date: string;
  alt: string;
  kind: string;
  source: string;
  credit: string;
};

export const artwork = {
  vermeer: {
    image: { name: 'vermeer', width: 1200, height: 1405, variants: [480, 800, 1200] },
    title: 'Girl with a Pearl Earring',
    artist: 'Johannes Vermeer',
    date: 'c. 1665',
    alt: 'A young woman in a blue and yellow headwrap glances over her shoulder.',
    kind: 'Painting',
    source: 'https://commons.wikimedia.org/wiki/File:Meisje_met_de_parel.jpg',
    credit: 'Mauritshuis, The Hague. Public domain, via Wikimedia Commons.',
  },
  monet: {
    image: { name: 'monet', width: 1600, height: 1540, variants: [540, 900, 1080, 1600] },
    title: 'Water Lilies',
    artist: 'Claude Monet',
    date: '1906',
    alt: 'Water lilies float among blue and green brushstrokes on a pond.',
    kind: 'Painting',
    source: 'https://commons.wikimedia.org/wiki/File:Claude_Monet_-_Water_Lilies_-_1933.1157_-_Art_Institute_of_Chicago.jpg',
    credit: 'Art Institute of Chicago. Open Access, CC0.',
  },
  redon: {
    image: { name: 'redon', width: 841, height: 1020, variants: [440, 841] },
    title: 'Closed Eyes',
    artist: 'Odilon Redon',
    date: '1890',
    alt: 'A figure with closed eyes tilts their head against a hazy blue backdrop.',
    kind: 'Painting',
    source: 'https://commons.wikimedia.org/wiki/File:Redon.yeux-clos.jpg',
    credit: 'Musée d’Orsay, Paris. Public domain, via Wikimedia Commons.',
  },
  cezanne: {
    image: { name: 'cezanne', width: 1400, height: 1121, variants: [560, 1400] },
    title: 'Still Life with Apples and Peaches',
    artist: 'Paul Cézanne',
    date: 'c. 1905',
    alt: 'Apples and peaches sit on a white plate beside a pitcher and rumpled cloth.',
    kind: 'Painting',
    source: 'https://www.nga.gov/artworks/45986-still-life-apples-and-peaches',
    credit: 'National Gallery of Art, Washington. Open Access, public domain.',
  },
  hokusai: {
    image: { name: 'hokusai', width: 1400, height: 941, variants: [560, 1400] },
    title: 'Under the Wave off Kanagawa',
    artist: 'Katsushika Hokusai',
    date: 'c. 1830–32',
    alt: 'A blue wave curls above three boats with Mount Fuji in the distance.',
    kind: 'Print',
    source: 'https://www.metmuseum.org/art/collection/search/45434',
    credit: 'The Metropolitan Museum of Art. Open Access, CC0.',
  },
  architecture: {
    image: { name: 'architecture', width: 1440, height: 1912, variants: [560, 1440] },
    title: 'Stairway in Stedelijk Museum Amsterdam',
    artist: 'Andy Li',
    date: '2024',
    alt: 'A staircase and landings inside the Stedelijk Museum Amsterdam.',
    kind: 'Photography',
    source: 'https://commons.wikimedia.org/wiki/File:Stairway_in_Stedelijk_Museum_Amsterdam_2024-12-04.jpg',
    credit: 'CC0, via Wikimedia Commons.',
  },
} satisfies Record<string, Artwork>;

export const heroPortrait: Artwork = {
  ...artwork.vermeer,
  image: { name: 'vermeer-portrait', width: 1120, height: 1762, variants: [480, 760, 1120] },
};

export const monetBrushwork: Artwork = {
  ...artwork.monet,
  image: { name: 'monet-brushwork', width: 1500, height: 854, variants: [600, 1000, 1500] },
  alt: 'Detail of Water Lilies with pink strokes on green lily pads and broad blue-green reflections.',
};

export const collection: Artwork[] = [artwork.vermeer, artwork.cezanne, artwork.hokusai, artwork.monet, artwork.redon];

export const exhibitions = [
  {
    slug: 'the-art-of-looking',
    title: 'The Art of Looking',
    artist: 'Johannes Vermeer',
    dates: '12 November 2026 – 14 March 2027',
    period: 'On view',
    gallery: 'Gallery 01',
    description: 'A single look can hold an entire room. An exhibition about attention, the painted gaze, and the space between the viewer and the work.',
    essay: [
      'The young woman in Vermeer’s painting seems to have turned just as we arrived. Against the dark background, a few small decisions hold our attention. The chin lifts, light catches her lower lip, and a pair of bright marks suggests a pearl.',
      'The exhibition begins with that brief encounter and invites a closer look. Moving between the whole image and isolated details, notice where your attention goes first, what it skips, and what becomes visible when you return.',
    ],
    art: artwork.vermeer,
  },
  {
    slug: 'water-and-light',
    title: 'Water and Light',
    artist: 'Claude Monet',
    dates: '3 December 2026 – 25 April 2027',
    period: 'On view',
    gallery: 'Gallery 02',
    description: 'At Giverny, Monet painted a garden until it became a way to think about time. Follow the changing light across the surface of his pond.',
    essay: [
      'The lilies establish a surface, while bands of blue and violet pull the eye downward into reflected sky. Without a horizon to steady the scene, we move between the pond’s depth and the undeniable physical surface of the painting.',
      'The exhibition draws attention to that negotiation. Seen from across the room, the colors gather into a shifting body of water. Up close, the same water comes apart into strokes laid over days and seasons. Both readings belong to the work.',
    ],
    art: artwork.monet,
  },
  {
    slug: 'the-inner-eye',
    title: 'The Inner Eye',
    artist: 'Odilon Redon',
    dates: '18 February – 30 May 2027',
    period: 'Forthcoming',
    gallery: 'Gallery 03',
    description: 'In Redon’s work, interrupted forms and drifting shadows give shape to experiences that resist description.',
    essay: [
      'A figure closes its eyes. The surrounding space gives few clues about where we are or what might come next. Redon turns this absence into an invitation: the image continues after its visible contours have dissolved.',
      'The exhibition takes the closed eye as a starting point for considering imagination as a kind of attention. Minute shifts in tone and pressure offer a vocabulary for the half-formed figures that appear at the edge of thought.',
    ],
    art: artwork.redon,
  },
];

export const events = [
  { day: '17', month: 'December', date: '2026-12-17', title: 'A Longer Look', type: 'Gallery conversation', time: '18:30', location: 'Gallery 01', description: 'Spend forty minutes with a single painting and compare what each of us noticed first.' },
  { day: '10', month: 'January', date: '2027-01-10', title: 'Drawing Reflections', type: 'Studio workshop', time: '14:00', location: 'Drawing studio', description: 'Use charcoal and erasers to draw water as a surface that both reflects and hides.' },
  { day: '21', month: 'February', date: '2027-02-21', title: 'Between Sleep and Seeing', type: 'Curator’s talk', time: '15:00', location: 'Gallery 03', description: 'An afternoon with Redon’s images and the unlikely figures that emerge from their shadow.' },
];

export const museum = {
  address: 'Museumkwartier',
  postcode: 'Amsterdam, Netherlands',
  hours: 'Daily, 10:00–18:00',
  email: 'hello@forma.example',
  maps: 'https://www.openstreetmap.org/search?query=Museumkwartier%2C%20Amsterdam',
};

export const admissions = [
  { name: 'Adult', price: 16 },
  { name: 'Student', price: 9 },
  { name: 'Under 18', price: 0 },
];
