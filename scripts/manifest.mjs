// Every image used on the page. Source: zillahatzmon.com (her own Framer CDN files)
// and 'ig:<post>/<n>' = media from her Instagram @studiozillahatzmon (post shortcode / slide),
// copied from IG_DIR. crop = [x, y, w, h] as fractions of the original.
// alt texts are plain descriptions of what is in each photo.
const F = 'https://framerusercontent.com/images/';
export const IMAGES = [
  // (1) Hotels
  { key: 'hotels-tray', src: F + 'SK3c3cfc1nmNikYlDkdDIJjXY8.jpeg', alt: 'Round wicker tray floating in a turquoise pool, with cut fruit, jars and linen napkins', focus: [0.5, 0.5] },
  { key: 'hotels-moongate', src: F + '9QRYz56gavhOm1lciKZuA80bwP8.jpeg', alt: 'Board-formed concrete interior seen through round moon-gate openings', focus: [0.5, 0.5] },
  { key: 'hotels-pool', src: F + 'yhwyLsuELvMIP2jnJ3DrtyS3x5I.jpeg', alt: 'Curved plunge pool with limestone walls, leaf shadows and dry hills beyond', focus: [0.5, 0.55] },
  { key: 'hotels-courtyard', src: F + 'MaOrHTl7hFuIMjxWBDjEG6ZW4WE.jpeg', alt: 'Shaded courtyard arcade with terracotta walls and a hanging black-and-white textile', focus: [0.5, 0.5] },
  { key: 'hotels-cove', src: F + 'M4CEE2AtvS0AhjNvq15OU8ZPAg.jpeg', alt: 'Small cove with golden sand, a gentle wave and leaning palms', focus: [0.5, 0.6] },
  { key: 'hotels-loungers', src: 'ig:DVx-PpCgljn/09.jpg', alt: 'Red cushioned sun loungers with a straw hat against terracotta walls and clay urns', focus: [0.5, 0.5] },
  { key: 'hotels-bedroom', src: F + 'MADjboIjdiQbnGd5wvd03RDxgJs.jpg', alt: 'Bedroom with lime-plastered walls, a low bed with white linen and a macramé wall hanging', focus: [0.5, 0.5] },
  // (2) SOOS Sound
  { key: 'soos-stack', src: F + 'JwKNjD4fCMzyKs37Pa4htbvCk4A.png', alt: 'Five glossy sculptural speakers stacked into a tower', focus: [0.5, 0.42] },
  { key: 'soos-concrete', src: F + 'hVihzFT19WGtSiDoaf2LTsrNI.png', alt: 'Round speaker on a stand beside a board-formed concrete wall', focus: [0.5, 0.45] },
  { key: 'soos-horns', src: 'ig:DaLNfEaghhr/02.jpg', crop: [0, 0.33, 1, 0.67], alt: 'Black-and-white close-up of two ribbed speaker horns and a curved stand', focus: [0.45, 0.5] },
  { key: 'soos-paris', src: 'ig:DehYNj_DFJs/12.jpg', alt: 'Two clear sculptural speakers on steel stands in a showroom with wooden floors', focus: [0.5, 0.5] },
  { key: 'soos-chair', src: 'ig:DehYNj_DFJs/05.jpg', alt: 'A clear speaker resting on a brushed-aluminium armchair', focus: [0.5, 0.6] },
  // (3) Miriam Merenfeld Jewelry
  { key: 'miriam-name', src: 'ig:DZsAnrIgkpR/05.jpg', alt: 'Silver chain with a drop pendant worn with a black camisole, marked Miriam Merenfeld Jewelry', focus: [0.12, 0.45] },
  { key: 'miriam-collage', src: F + 'R3CNB92xlpNxjkVFb7nqX3Krls.png', alt: 'Collage of nine jewelry photographs, each piece on its own coloured ground', focus: [0.5, 0.5] },
  { key: 'miriam-r', src: F + 'Rg9NaFLQRWRjzjOs89sxewAko.png', alt: 'Silver blackletter R charm on burgundy paper in a band of raking light', focus: [0.5, 0.5] },
  { key: 'miriam-tags', src: F + '0S2Ow92GE7SODYdcl0NXniYac.png', alt: 'Tag pendants on paired strands laid across dusty-blue paper', focus: [0.5, 0.5] },
  { key: 'miriam-chet', src: F + 'kzGy3mHjUiZkqHRGbpjsJSmtTVw.png', alt: 'Gold letter charm and a round gold disc on greige paper', focus: [0.5, 0.45] },
  { key: 'miriam-collarbone', src: F + '2T9ffNFzxiYptVhedsILqMfhQA.png', alt: 'Gold chain with a blackletter R charm at the collarbone, above a burgundy camisole', focus: [0.5, 0.45] },
  { key: 'miriam-love', src: F + '0bt1X5Fpl2NM4gJboN8s0yEexU.jpg', alt: 'Gold chain with letter charms worn over a sheer maroon top', focus: [0.5, 0.45] },
  // (4) LoveLab Antwerp
  { key: 'lovelab-blush', src: F + 'V4lPMdN6we7xf04qF1z6awgDLE.jpeg', alt: 'Double-cord bracelets running diagonally across blush paper', focus: [0.5, 0.5] },
  { key: 'lovelab-apricot', src: F + '4FLJYrAvYeieh85kctZTEpklZZ8.jpg', alt: 'Crimson cord with a bezel-set stone lying in apricot light', focus: [0.5, 0.5] },
  { key: 'lovelab-blue', src: F + 'yg3VzuA72SKPdEqdj88XZKI.png', alt: 'Four cords with set stones hanging on a powder-blue ground', focus: [0.5, 0.5] },
  { key: 'lovelab-butter', src: F + 'jlki7kiB3c3ZUkF5Sl4hwKuvA4I.png', alt: 'Black satin cord with two pear-shaped stones on butter yellow', focus: [0.5, 0.5] },
  { key: 'lovelab-wrist', src: F + 'dgqBNZF9OhPPH1HOj1AFY3Wis.png', alt: 'Three thin cord bracelets stacked on a freckled wrist', focus: [0.5, 0.5] },
  { key: 'lovelab-tee', src: F + '8BmnjAEqIh0doC8U5EGEIdUn534.png', alt: 'Hands crossed over a white T-shirt with the LoveLab Antwerp wordmark, a cord bracelet on the wrist', focus: [0.5, 0.5] },
  { key: 'lovelab-wide', src: F + 'vliA1VKQeveh7JiHPtP5p8hKUEg.jpeg', alt: 'Coloured cords running diagonally across a powder-blue ground', focus: [0.5, 0.5] },
  // (5) APOLLO
  { key: 'apollo-cafe', src: F + '4f4PS19Mjui4imugKIedzsdPcA.jpeg', alt: 'Street-side café table with flowers, magazines and a slice of roll cake', focus: [0.5, 0.6] },
  { key: 'apollo-glasses', src: F + 'aC076BBzJ9l6IqDccnHHcFZM.jpg', alt: 'Wine glasses and a spritz marked with the blue Apollo logo on a brushed-aluminium table', focus: [0.505, 0.62] },
  { key: 'apollo-rose', src: F + 'BtqMhhaS03Yba02sUWmDHxvZxw.jpeg', alt: 'Two glasses of rosé and a wine cooler on a round aluminium table in hard sun', focus: [0.5, 0.5] },
  { key: 'apollo-mesh', src: F + '1qaMvjIZvMUbvPokI8AATGeGRY.jpeg', alt: 'A glass of orange wine against a perforated metal wall in low sun', focus: [0.5, 0.5] },
  { key: 'apollo-table', src: 'ig:DYAdmpujujl/04.jpg', alt: 'Two glasses of white wine marked with the Apollo logo, salad and bread on an aluminium table under leaves', focus: [0.5, 0.55] },
  // Services
  { key: 'svc-strategy', src: F + 'sXiAPUfWNjEqarxJYs6nF47zFE.jpg', alt: 'A steel bowl of cut heirloom tomatoes', focus: [0.5, 0.5] },
  { key: 'svc-direction', src: F + '57bj1YisOrisCFCUftsHKqnhcw0.jpg', alt: 'Wine bar with tall bottle cabinets and wooden chairs in evening light', focus: [0.5, 0.5] },
  { key: 'svc-identity', src: F + 'U1zQ2oFKs3VHoWRLCSNYkYMXnKE.jpg', alt: 'Room with a sea painting, a sculptural wooden table and a leather sling chair', focus: [0.5, 0.5] },
  { key: 'svc-ai', src: F + 'HSf8z3nh3JcxsGeNoTGyJyCtGtI.jpg', alt: 'A full restaurant under stained-glass windows at night', focus: [0.5, 0.5] },
  { key: 'svc-content', src: F + 'q232aq3wHSvWtnFUAmzeKihk9J4.jpg', alt: 'A woman walking past glass and plants in a warmly lit interior', focus: [0.5, 0.5] },
  { key: 'svc-social', src: F + '4adM6Y5VP528ywXgg5MtxGkkBA.jpg', alt: 'Wine bottles chilling in a steel ice well beside stacked glasses', focus: [0.5, 0.5] },
  // About
  { key: 'about-studio', src: F + 'VyDX4JFOLEOWQGVSEOi5uv9Sdg.png', alt: 'Room with a sea painting, a sculptural wooden table and a leather sling chair, with the studio Zillah Atzmon wordmark', focus: [0.5, 0.5] },
  // Contact
  { key: 'contact-a', src: F + 'dJNEVjDitZL4BavPOs74QM1ng.jpg', alt: 'Sunlit room with a slim console table, a vase and a framed print', focus: [0.5, 0.5] },
  { key: 'contact-b', src: F + '8Xzj18IHgBtluiWrRSZjmJdqNy8.jpg', alt: 'Lunch table with bread, small plates and a silver cloche', focus: [0.5, 0.5] },
  { key: 'contact-c', src: F + 'oJyxfFqgbWeO1yzmlSiBpRaC3s.jpg', alt: 'Back of a T-shirt printed INHOUSE STUDIO, on an orange chair', focus: [0.5, 0.5] },
  { key: 'contact-d', src: F + 'X0kYAzOS0H0ogU0O9eovDphhtI.jpg', alt: 'Interior with a round white table and wire chairs by tall windows', focus: [0.5, 0.5] },
];

export const SVGS = [
  { key: 'badge', src: F + 'IlaY2ToDUf0bFtokSd1Ig0wlDA.svg' },
  { key: 'menu-dark', src: F + 'BBeq2KexwCpTfz9me5Sc9m4.svg' },
  { key: 'menu-light', src: F + 'iQL1uqn9MWp6w5cMYTtLHQ8HA.svg' },
];

export const FONTS = {
  quentin: 'https://framerusercontent.com/assets/p2dBGmCWm2JUEsFIVLN5DLHxI.woff2',
};

// Output widths for responsive images (never upscaled).
export const WIDTHS = [640, 1080, 1600, 2400];
