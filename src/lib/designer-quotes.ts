export type DesignerQuote = { text: string; author: string; year?: number; source: string };

type Quote = Omit<DesignerQuote, "author">;

/**
 * Every line is verbatim from the page in `source` (trimmed only at sentence edges) and in the designer's own words.
 * `year` is when the words were published; it's left off where the source gives none, as with Rams's principles.
 * Mostly about restraint, the essential and the ordinary, with a few more abstract lines.
 */
const QUOTES_BY_DESIGNER: Record<string, Quote[]> = {
  "Dieter Rams": [
    { text: "Less, but better – because it concentrates on the essential aspects, and the products are not burdened with non-essentials.", source: "https://www.vitsoe.com/us/about/good-design" },
    { text: "To use design to impress, to polish things up, to make them chic, is no design at all.", year: 1976, source: "https://www.vitsoe.com/us/voice/design-by-vitsoe" },
    { text: "Simplicity is the key to excellence.", source: "https://www.vitsoe.com/us/about/good-design" },
    { text: "When we concentrate on the essential elements in design, when we omit all superfluous elements, we find forms become: quiet, comfortable, understandable and, most importantly, long lasting.", year: 1976, source: "https://www.vitsoe.com/us/voice/design-by-vitsoe" },
    { text: "Nothing must be arbitrary or left to chance.", source: "https://www.vitsoe.com/us/about/good-design" },
    { text: "In a room where the proportions are noticed we feel better and we think differently.", year: 1976, source: "https://www.vitsoe.com/us/voice/design-by-vitsoe" },
  ],
  "John Pawson": [
    { text: "It is defined not by what is not there, but by the rightness of what is and the richness with which this is experienced", year: 1996, source: "https://architizer.com/blog/inspiration/stories/the-art-of-minimalism/" },
    { text: "Novelty as an end in itself is over-rated.", year: 2004, source: "https://johnpawson.com/johnpawson-writings-minimalism" },
    { text: "I find the essential and get the design down to a point where you can’t add or subtract from it.", source: "https://www.kinfolk.com/stories/john-pawson/" },
    { text: "Profound — and pleasurable — experience is located in ordinary experience: in the taking of a shower or the preparation of food.", year: 2004, source: "https://johnpawson.com/johnpawson-writings-minimalism" },
    { text: "The point is not to be distracting, so you can really enjoy the space.", year: 2023, source: "https://www.azuremagazine.com/article/john-pawson-interview/" },
    { text: "Minimalism is not a manifesto for living spartanly.", year: 2004, source: "https://johnpawson.com/johnpawson-writings-minimalism" },
    { text: "I am interested in the sort of light that makes you see and experience something differently.", year: 2009, source: "https://johnpawson.com/johnpawson-writings-light" },
    { text: "The only universal measure is whether space feels comfortable and right to the people who use it.", year: 2004, source: "https://johnpawson.com/johnpawson-writings-minimalism" },
  ],
  "Naoto Fukasawa": [
    { text: "If a product is well designed, your body will already know how to use it. The design will dissolve into the behavior.", year: 2015, source: "https://interiordesign.net/designwire/5-questions-with-naoto-fukasawa/" },
    { text: "The design should be anonymous.", year: 2015, source: "https://interiordesign.net/designwire/5-questions-with-naoto-fukasawa/" },
    { text: "Texture is very important because life is a surface.", year: 2015, source: "https://interiordesign.net/designwire/5-questions-with-naoto-fukasawa/" },
    { text: "Texture should be honest and humble.", year: 2015, source: "https://interiordesign.net/designwire/5-questions-with-naoto-fukasawa/" },
    { text: "My challenge is to edit our lifestyle for the better.", year: 2015, source: "https://interiordesign.net/designwire/5-questions-with-naoto-fukasawa/" },
    { text: "I see the world as still incomplete.", year: 2015, source: "https://interiordesign.net/designwire/5-questions-with-naoto-fukasawa/" },
    { text: "I’m not trying to challenge anything.", year: 2015, source: "https://interiordesign.net/designwire/5-questions-with-naoto-fukasawa/" },
  ],
  "Kenya Hara": [
    { text: "We should separate the concepts of emptiness and simplicity.", year: 2019, source: "https://design-anthology.com/story/kenya-hara-conversation" },
    { text: "The purpose of design is to search for an essential quality in things.", source: "https://www.wallpaper.com/design-interiors/who-is-kenya-hara" },
    { text: "Behind every aspect of Japanese art is the concept of emptiness.", year: 2019, source: "https://design-anthology.com/story/kenya-hara-conversation" },
    { text: "The emptiness is a fantastic way to communicate something that we can’t achieve directly.", year: 2019, source: "https://design-anthology.com/story/kenya-hara-conversation" },
    { text: "In an empty teahouse, the guest and the host use empty tools, empty tea cups, empty decorations and are able to use their own imagination.", year: 2019, source: "https://design-anthology.com/story/kenya-hara-conversation" },
    { text: "MUJI is a way of thinking to create a counter concept of everything.", year: 2019, source: "https://design-anthology.com/story/kenya-hara-conversation" },
  ],
  "Jasper Morrison": [
    { text: "Special is generally less useful than normal, and less rewarding in the long term.", year: 2006, source: "https://jaspermorrison.com/publications/essays/super-normal" },
    { text: "There are better ways to design than putting a big effort into making something look special.", year: 2006, source: "https://jaspermorrison.com/publications/essays/super-normal" },
    { text: "If we thought form less important we might develop a sensibility for other qualities in an object.", year: 1991, source: "https://jaspermorrison.com/publications/essays/the-unimportance-of-form" },
    { text: "In fact a certain lack of noticeability has become a requirement.", year: 2006, source: "https://jaspermorrison.com/publications/essays/super-normal" },
    { text: "The character of objects with no particular parentage is quite often more appealing than the character of “pedigree” objects", year: 1996, source: "https://jaspermorrison.com/publications/essays/immaculate-conception-objects-without-author" },
    { text: "Avoiding the issue of form altogether may provide a truer solution.", year: 1991, source: "https://jaspermorrison.com/publications/essays/the-unimportance-of-form" },
  ],
  "Shiro Kuramata": [
    { text: "My desire for weightlessness, consciously or subconsciously, may be the underpinning of my creations.", year: 1987, source: "https://www.meer.com/en/77436-reminiscing-the-legacy-of-shiro-kuramata" },
    { text: "My strongest desire is to be free of gravity, free of bondage. I want to float.", source: "https://www.meer.com/en/77436-reminiscing-the-legacy-of-shiro-kuramata" },
    { text: "Glass as a material, has neither smell nor taste.", year: 1981, source: "https://www.meer.com/en/77436-reminiscing-the-legacy-of-shiro-kuramata" },
  ],
  "Michael Anastassiades": [
    { text: "As a designer, I believe that we need to create things that last for a long period of time.", year: 2020, source: "https://www.dezeen.com/2020/01/17/michael-anastassiades-interview-timeless-design-maison-objet/" },
    { text: "I think we have enough things.", year: 2020, source: "https://www.dezeen.com/2020/01/17/michael-anastassiades-interview-timeless-design-maison-objet/" },
    { text: "I’m not saying that everything I produce will be timeless but at least I’m conscious of it.", year: 2020, source: "https://www.dezeen.com/2020/01/17/michael-anastassiades-interview-timeless-design-maison-objet/" },
    { text: "Nothing in this world is new, not even ideas; everything has been done before historically.", year: 2020, source: "https://www.dezeen.com/2020/01/17/michael-anastassiades-interview-timeless-design-maison-objet/" },
    { text: "I’m not thinking that I’m going to change the world.", year: 2020, source: "https://www.dezeen.com/2020/01/17/michael-anastassiades-interview-timeless-design-maison-objet/" },
    { text: "Can an object become more beautiful as it ages?", source: "https://www.hermanmiller.com/en_au/stories/why-magazine/object-thought/" },
  ],
};

/** Deals one quote per designer per round, so consecutive loads change designer while the set is balanced. */
export function interleaveQuotes(groups: Record<string, Quote[]>): DesignerQuote[] {
  const rounds = Math.max(...Object.values(groups).map(quotes => quotes.length));
  return Array.from({ length: rounds }, (_, round) => Object.entries(groups).flatMap(([author, quotes]) => quotes[round] ? [{ author, ...quotes[round] }] : [])).flat();
}

export const DESIGNER_QUOTES = interleaveQuotes(QUOTES_BY_DESIGNER);

export function quoteAttribution(quote: DesignerQuote) {
  return quote.year ? `${quote.author}, ${quote.year}` : quote.author;
}

/** Steps through the set so each load shows the next quote; a first visit (or unreadable storage) starts anywhere. */
export function nextQuoteIndex(previous: string | null, count: number, random = Math.random) {
  const index = previous === null || previous.trim() === "" ? Number.NaN : Number(previous);
  return Number.isInteger(index) && index >= 0 && index < count ? (index + 1) % count : Math.floor(random() * count);
}
