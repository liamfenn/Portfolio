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
  summary: "Liam Fennell is a Staff Product Designer at Shopify, working somewhere between pixels and code on Shop. Previously, he designed interfaces for Bird, Plasticity, and others at OpenPurpose.",
  approach: [
    "My approach to design is rooted in minimalism. A lot can be done with very little. I’m especially drawn to mobile, where constraints force simplicity and leave room for novel interaction patterns.",
    "I thrive on working in tight, simple systems that make ideas easier to explore. Often, a useful pattern emerges while I’m working on a feature, and I look for ways to carry it into the rest of the product. Each addition should make the system clearer and the next idea easier to try.",
    "Lately, I’ve taken an interest in tooling that empowers designers to take ownership of code. I’m working with a portable design harness that makes design intent explicit in the repo, giving agents the constraints they need to maintain and evolve an interface autonomously.",
  ],
  references: "I believe good work starts with good references. I’m a serial collector of things that inspire me. Below are a few collections I return to often.",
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
