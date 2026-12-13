export type DesignerQuote = { text: string; author: string; year?: number; source: string };

/**
 * Every line is verbatim from the page in `source` (trimmed only at sentence edges) and in the designer's own words.
 * `year` is when the words were published; it's left off where the source gives none, as with Rams's principles.
 * Mostly about restraint and the essential, with a few more abstract lines. Ordered so consecutive loads change designer.
 */
export const DESIGNER_QUOTES: DesignerQuote[] = [
  { text: "Less, but better – because it concentrates on the essential aspects, and the products are not burdened with non-essentials.", author: "Dieter Rams", source: "https://www.vitsoe.com/us/about/good-design" },
  { text: "It is defined not by what is not there, but by the rightness of what is and the richness with which this is experienced", author: "John Pawson", year: 1996, source: "https://architizer.com/blog/inspiration/stories/the-art-of-minimalism/" },
  { text: "If a product is well designed, your body will already know how to use it. The design will dissolve into the behavior.", author: "Naoto Fukasawa", year: 2015, source: "https://interiordesign.net/designwire/5-questions-with-naoto-fukasawa/" },
  { text: "We should separate the concepts of emptiness and simplicity.", author: "Kenya Hara", year: 2019, source: "https://design-anthology.com/story/kenya-hara-conversation" },
  { text: "Special is generally less useful than normal, and less rewarding in the long term.", author: "Jasper Morrison", year: 2006, source: "https://jaspermorrison.com/publications/essays/super-normal" },
  { text: "My desire for weightlessness, consciously or subconsciously, may be the underpinning of my creations.", author: "Shiro Kuramata", year: 1987, source: "https://www.meer.com/en/77436-reminiscing-the-legacy-of-shiro-kuramata" },
  { text: "As a designer, I believe that we need to create things that last for a long period of time.", author: "Michael Anastassiades", year: 2020, source: "https://www.dezeen.com/2020/01/17/michael-anastassiades-interview-timeless-design-maison-objet/" },
  { text: "Simplicity is the key to excellence.", author: "Dieter Rams", source: "https://www.vitsoe.com/us/about/good-design" },
  { text: "The design should be anonymous.", author: "Naoto Fukasawa", year: 2015, source: "https://interiordesign.net/designwire/5-questions-with-naoto-fukasawa/" },
  { text: "I find the essential and get the design down to a point where you can’t add or subtract from it.", author: "John Pawson", source: "https://www.kinfolk.com/stories/john-pawson/" },
  { text: "There are better ways to design than putting a big effort into making something look special.", author: "Jasper Morrison", year: 2006, source: "https://jaspermorrison.com/publications/essays/super-normal" },
  { text: "The purpose of design is to search for an essential quality in things.", author: "Kenya Hara", source: "https://www.wallpaper.com/design-interiors/who-is-kenya-hara" },
  { text: "I think we have enough things.", author: "Michael Anastassiades", year: 2020, source: "https://www.dezeen.com/2020/01/17/michael-anastassiades-interview-timeless-design-maison-objet/" },
  { text: "My strongest desire is to be free of gravity, free of bondage. I want to float.", author: "Shiro Kuramata", source: "https://www.meer.com/en/77436-reminiscing-the-legacy-of-shiro-kuramata" },
  { text: "Nothing must be arbitrary or left to chance.", author: "Dieter Rams", source: "https://www.vitsoe.com/us/about/good-design" },
  { text: "Texture should be honest and humble.", author: "Naoto Fukasawa", year: 2015, source: "https://interiordesign.net/designwire/5-questions-with-naoto-fukasawa/" },
  { text: "The point is not to be distracting, so you can really enjoy the space.", author: "John Pawson", year: 2023, source: "https://www.azuremagazine.com/article/john-pawson-interview/" },
  { text: "In fact a certain lack of noticeability has become a requirement.", author: "Jasper Morrison", year: 2006, source: "https://jaspermorrison.com/publications/essays/super-normal" },
  { text: "The emptiness is a fantastic way to communicate something that we can’t achieve directly.", author: "Kenya Hara", year: 2019, source: "https://design-anthology.com/story/kenya-hara-conversation" },
  { text: "Nothing in this world is new, not even ideas; everything has been done before historically.", author: "Michael Anastassiades", year: 2020, source: "https://www.dezeen.com/2020/01/17/michael-anastassiades-interview-timeless-design-maison-objet/" },
  { text: "Glass as a material, has neither smell nor taste.", author: "Shiro Kuramata", year: 1981, source: "https://www.meer.com/en/77436-reminiscing-the-legacy-of-shiro-kuramata" },
  { text: "I see the world as still incomplete.", author: "Naoto Fukasawa", year: 2015, source: "https://interiordesign.net/designwire/5-questions-with-naoto-fukasawa/" },
  { text: "Avoiding the issue of form altogether may provide a truer solution.", author: "Jasper Morrison", year: 1991, source: "https://jaspermorrison.com/publications/essays/the-unimportance-of-form" },
  { text: "Can an object become more beautiful as it ages?", author: "Michael Anastassiades", source: "https://www.hermanmiller.com/en_au/stories/why-magazine/object-thought/" },
];

export function quoteAttribution(quote: DesignerQuote) {
  return quote.year ? `${quote.author}, ${quote.year}` : quote.author;
}

/** Steps through the set so each load shows the next quote; a first visit (or unreadable storage) starts anywhere. */
export function nextQuoteIndex(previous: string | null, count: number, random = Math.random) {
  const index = previous === null || previous.trim() === "" ? Number.NaN : Number(previous);
  return Number.isInteger(index) && index >= 0 && index < count ? (index + 1) % count : Math.floor(random() * count);
}
