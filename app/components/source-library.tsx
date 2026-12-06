"use client";

import { journeyUrl, type JourneyContext } from "../../lib/navigation";
import { ResearchLink } from "./research-link";

type SourceRow = { id: string; title: string; published: string; available: string };

export function SourceLibrary({ path, context, receipts }: {
  path: string; context: JourneyContext; receipts: SourceRow[];
}) {
  return <section id="sources" aria-labelledby="sources-title">
    <div className="section-heading"><div>
      <p className="eyebrow">Evidence library</p>
      <h2 id="sources-title">Source receipts</h2>
    </div></div>
    <details className="source-library" open>
      <summary>Browse {receipts.length} source receipts</summary>
      {receipts.map(({ id, title, published, available }) => (
        <article className="source-row" key={id}>
          <div><h3>{title}</h3><p>Published {published} · available {available}</p></div>
          <ResearchLink href={journeyUrl(path, context, id)} scroll={false} data-receipt={id}>
            Open receipt <span aria-hidden="true">↗</span>
          </ResearchLink>
        </article>
      ))}
    </details>
  </section>;
}
