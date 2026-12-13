const systems = "I thrive on working in tight, simple systems that make ideas easier to explore.";
const mobile = "I’m especially drawn to mobile, where constraints force simplicity and leave room for novel interaction patterns.";
const collector = "I believe good work starts with good references. I’m a serial collector of things that inspire me.";

export type PortfolioBioPart = { text: string; href?: string };

export const PORTFOLIO_INTRO_PARTS: PortfolioBioPart[] = [{ text: `I’m a minimalist. ${systems} ${mobile}` }];

export const PORTFOLIO_PROFILE = {
  name: "Liam Fennell",
  title: "Staff Product Designer",
  employer: "Shopify",
  employerUrl: "https://shopify.com",
  product: "Shop",
  productUrl: "https://shop.com/",
  startedAt: "2025-07",
  location: "Atlanta, Georgia, United States",
  timezone: "America/New_York",
  website: "https://www.fennell.cv",
  email: "info@fennell.cv",
  intro: PORTFOLIO_INTRO_PARTS.map(part => part.text).join(""),
  approach: [
    `My approach to design is rooted in minimalism. A lot can be done with very little. ${mobile}`,
    `${systems} Often, a useful pattern emerges while I’m working on a feature, and I look for ways to carry it into the rest of the product. Each addition should make the system clearer and the next idea easier to try.`,
  ],
  listening: "A little of what’s been in rotation lately.",
  references: `${collector} Below are a few collections I return to often.`,
  previous: { company: "OpenPurpose", url: "https://s.engineering", projects: [{ name: "Bird", url: "https://bird.com/" }, { name: "Plasticity", url: "https://plasticity.xyz/" }] },
  practice: { name: "Milk Tooth", url: "https://milktooth.studio", description: "A small creative practice and idea incubator.", availability: "Not open for new business." },
};

/** One linked paragraph feeds Home, the agent reader and machine exports. */
export function portfolioBioParts(profile = PORTFOLIO_PROFILE): PortfolioBioPart[] {
  return [
    { text: `I’m a ${profile.title} at ` }, { text: profile.employer, href: profile.employerUrl },
    { text: ", working somewhere between pixels and code on " }, { text: profile.product, href: profile.productUrl },
    { text: ". Previously, I spent time at " }, { text: profile.previous.company, href: profile.previous.url },
    { text: " where I designed interfaces for " },
    ...profile.previous.projects.flatMap((project, index) => [
      ...(index ? [{ text: ", " }] : []), { text: project.name, href: project.url },
    ]),
    { text: ", and others." },
  ];
}

export const CONTACT_LINKS = [
  { label: "Twitter", href: "https://x.com/liammm" },
  { label: "Instagram", href: "https://instagram.com/lliamfennell" },
  { label: "Cosmos", href: "https://cosmos.so/notliam" },
  { label: "Github", href: "https://github.com/lliamfennell" },
];

export const COSMOS_COLLECTIONS = [
  { title: "gfx", count: "252", image: "/images/cosmos/gfx.png" },
  { title: "attire", count: "235", image: "/images/cosmos/attire.png", inIntro: false },
  { title: "objects", count: "167", image: "/images/cosmos/objects.png" },
  { title: "interiors", count: "1.1k", image: "/images/cosmos/interiors.png", href: "https://www.cosmos.so/notliam/interiors1" },
  { title: "interface", count: "409", image: "/images/cosmos/interface.png" },
].map(collection => ({ ...collection, href: collection.href ?? `https://cosmos.so/notliam/${collection.title}` }));

/** Home folds the collections into the intro as inline links (770:16109); attire stays in the agent reader and exports. */
export const PORTFOLIO_REFERENCE_PARTS: PortfolioBioPart[] = [
  { text: `${collector} A few collections I return to often : ` },
  ...COSMOS_COLLECTIONS.filter(collection => collection.inIntro !== false).flatMap((collection, index) => [
    ...(index ? [{ text: ", " }] : []), { text: collection.title, href: collection.href },
  ]),
  { text: "." },
];
