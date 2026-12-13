export type DesignerQuote = { text: string; author: string; year?: number; source: string };

/**
 * Each line was checked against the page in `source`; the year is the publication the words come from.
 * Rams has no year because Vitsœ dates his principles only to "the late 1970s".
 */
export const DESIGNER_QUOTES: DesignerQuote[] = [
  { text: "Good design is as little design as possible. Less, but better.", author: "Dieter Rams", source: "https://www.vitsoe.com/us/about/good-design" },
  { text: "It is defined not by what is not there, but by the rightness of what is and the richness with which this is experienced", author: "John Pawson", year: 2021, source: "https://architizer.com/blog/inspiration/stories/the-art-of-minimalism/" },
  { text: "If a product is well designed, your body will already know how to use it. The design will dissolve into the behavior.", author: "Naoto Fukasawa", year: 2015, source: "https://interiordesign.net/designwire/5-questions-with-naoto-fukasawa/" },
  { text: "We should separate the concepts of emptiness and simplicity.", author: "Kenya Hara", year: 2019, source: "https://design-anthology.com/story/kenya-hara-conversation" },
  { text: "My desire for weightlessness, consciously or subconsciously, may be the underpinning of my creations.", author: "Shiro Kuramata", year: 1987, source: "https://www.meer.com/en/77436-reminiscing-the-legacy-of-shiro-kuramata" },
  { text: "Special is generally less useful than normal, and less rewarding in the long term.", author: "Jasper Morrison", year: 2006, source: "https://jaspermorrison.com/publications/essays/super-normal" },
  { text: "As a designer, I believe that we need to create things that last for a long period of time.", author: "Michael Anastassiades", year: 2020, source: "https://www.dezeen.com/2020/01/17/michael-anastassiades-interview-timeless-design-maison-objet/" },
];

export function quoteAttribution(quote: DesignerQuote) {
  return quote.year ? `${quote.author}, ${quote.year}` : quote.author;
}

/** Steps through the set so each load shows the next quote; a first visit (or unreadable storage) starts anywhere. */
export function nextQuoteIndex(previous: string | null, count: number, random = Math.random) {
  const index = previous === null || previous.trim() === "" ? Number.NaN : Number(previous);
  return Number.isInteger(index) && index >= 0 && index < count ? (index + 1) % count : Math.floor(random() * count);
}
