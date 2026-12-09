import Image from "next/image";
import { InspectableText } from "@/components/design-inspector";
import { COSMOS_COLLECTIONS } from "@/lib/portfolio-profile";

export function PortfolioCollections() {
  return <ul className="portfolio-collections text-bodySans" aria-label="Cosmos collections">
    {COSMOS_COLLECTIONS.map(collection => <li key={collection.title}>
      <a className="hover-surface" href={collection.href} target="_blank" rel="noreferrer" aria-label={`${collection.title} collection on Cosmos`}>
        <span className="portfolio-collection-image"><Image src={collection.image} alt="" fill sizes="32px" /></span>
        <span className="portfolio-collection-copy"><span className="portfolio-collection-title"><InspectableText>{collection.title}</InspectableText></span><span className="portfolio-collection-count" aria-hidden="true"><InspectableText>{collection.count}</InspectableText></span></span>
      </a>
    </li>)}
  </ul>;
}
