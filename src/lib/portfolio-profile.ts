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
  summary: "Liam Fennell has been a Staff Product Designer at Shopify since July 2025, working on Shop. Previously, he worked at OpenPurpose, designing interfaces for Bird, Plasticity, and others.",
  approach: [
    "My approach to design is rooted in minimalism. I believe a lot can be done with very little. Most of my time is spent in a 393 × 852 px viewport. I’m drawn to mobile because its constraints force clarity: fewer distractions, simpler decisions, and room for novel interactions and moments of delight where they matter most.",
    "I like building and extending tight, simple systems that make ideas easier to explore and refine. This usually starts at the feature level: something clicks, a useful pattern emerges, and it becomes a foundation to build on. I’m always looking for ways to cut noise and reduce the steps between an idea and something I can try.",
    "Lately, I’ve been exploring how design principles can live in a codebase, limiting design drift and making iteration more efficient. I’m working on a portable design harness that plugs into a repo, reads its design system and architecture, and helps me prototype quickly and find inconsistencies.",
  ],
  previous: { company: "OpenPurpose", url: "https://s.engineering", projects: [{ name: "Bird", url: "https://bird.com/" }, { name: "Plasticity", url: "https://plasticity.xyz/" }] },
  practice: { name: "Milk Tooth", url: "https://milktooth.studio", description: "A small creative practice and idea incubator.", availability: "Not open for new business." },
};

export const CONTACT_LINKS = [
  { label: "Twitter", href: "https://x.com/liammm" },
  { label: "Instagram", href: "https://instagram.com/lliamfennell" },
  { label: "Cosmos", href: "https://cosmos.so/notliam" },
  { label: "Github", href: "https://github.com/lliamfennell" },
];

export const COSMOS_COLLECTIONS = [
  { title: "gfx", count: "252", image: "/images/cosmos/gfx.png" },
  { title: "attire", count: "1.1k", image: "/images/cosmos/attire.png" },
  { title: "objects", count: "167", image: "/images/cosmos/objects.png" },
  { title: "interiors", count: "235", image: "/images/cosmos/interiors.png" },
  { title: "interface", count: "409", image: "/images/cosmos/interface.png" },
].map(collection => ({ ...collection, href: `https://cosmos.so/notliam/${collection.title}` }));
