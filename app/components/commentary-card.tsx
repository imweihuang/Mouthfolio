"use client";

import type { AttributedView } from "../../contracts/types";
import type { commentaryReading } from "../../lib/commentary";
import { journeyUrl, voiceUrl, type JourneyContext } from "../../lib/navigation";
import { readerDate } from "../../lib/reader-context";
import { ResearchLink } from "./research-link";

type Lead = NonNullable<ReturnType<typeof commentaryReading>> | { kind: "view-label" | "mention"; text: string };

export type CommentaryCardData = {
  voiceId: string;
  voiceName: string;
  receiptId: string;
  publishedAt: string;
  title: string | null;
  originalUrl: string | null;
  viewCount: number;
  mentionCount: number;
  lead: Lead;
  contextViews: Pick<AttributedView, "version_id" | "statement" | "conditions" | "horizon">[];
};

function CardLead({ lead }: { lead: Lead }) {
  switch (lead.kind) {
    case "summary":
      return (
        <div className="commentary-summary" aria-label="Summary">
          <p className="commentary-disclosure">Summary · AI-authored · AI-reviewed</p>
          <p className="commentary-summary-text">{lead.text}</p>
          <p className="commentary-capture">
            {lead.framing === "summary_from_asof_capture"
              ? "Based on an ASOF capture."
              : "Based on the source at capture time."}{" "}
            <span>
              Captured {readerDate(lead.capturedAt)} UTC · summary available {readerDate(lead.availableAt)} UTC.
            </span>
          </p>
        </div>
      );
    case "excerpt":
      return (
        <div className="commentary-excerpt">
          <p className="commentary-disclosure">Source excerpt</p>
          <p className="commentary-summary-text">{lead.text}</p>
        </div>
      );
    case "mention":
      return <p className="commentary-mention"><span>Named {lead.text}</span>. No attributed view in this record.</p>;
    default:
      return <p className={lead.kind === "view" ? "attributed-statement commentary-summary-text" : "attributed-statement"}>{lead.text}</p>;
  }
}

export function CommentaryTimeline({ cards, path, context, start }: {
  cards: CommentaryCardData[]; path: string; context: JourneyContext; start?: number;
}) {
  return <ol className="commentary-timeline" start={start}>{cards.map(card => {
    const { voiceId, voiceName, receiptId, publishedAt, title, originalUrl, viewCount, mentionCount, lead, contextViews } = card;
    const readable = lead.kind !== "mention" && lead.kind !== "view-label";
    return <li key={JSON.stringify([voiceId, receiptId])}>
      <article className={`commentary-card ${viewCount ? "commentary-record" : "mention-record"}${readable ? "" : " commentary-compact-mention"}`}
        data-commentary-card="" data-voice={voiceId} data-source-receipt={receiptId}>
        <div className="record-meta">
          <ResearchLink href={voiceUrl(voiceId, context)}>{voiceName}</ResearchLink>
          <time dateTime={publishedAt}>{readerDate(publishedAt)}</time>
        </div>
        <div className="commentary-type-labels">
          {viewCount ? <span>{viewCount} attributed {viewCount === 1 ? "view" : "views"}</span> : null}
          {mentionCount ? (
            <span>
              {mentionCount} {mentionCount === 1 ? "mention" : "mentions"}
              {readable && !viewCount ? " · no attributed view in this record" : ""}
            </span>
          ) : null}
        </div>
        {title !== null ? <h3 className="commentary-source-title">{title}</h3> : null}
        <CardLead lead={lead}/>
        {contextViews.length ? <details className="commentary-context"><summary>Attributed views and context</summary>
          <ul className="commentary-statements">{contextViews.map(view => <li key={view.version_id}>
            {view.statement !== lead.text ? <p className="attributed-statement">{view.statement}</p> : null}
            {view.conditions || view.horizon ? <dl>
              {view.conditions ? <><dt>Conditions</dt><dd>{view.conditions}</dd></> : null}
              {view.horizon ? <><dt>Horizon</dt><dd>{view.horizon}</dd></> : null}
            </dl> : null}
          </li>)}</ul>
        </details> : null}
        <div className="commentary-source-actions">
          <ResearchLink
            prefetch={false}
            scroll={false}
            data-receipt={receiptId}
            href={journeyUrl(path, context, receiptId)}
          >
            {readable ? "Source & context" : "Available source"} <span aria-hidden="true">↗</span>
          </ResearchLink>
          {originalUrl ? (
            <a href={originalUrl} target="_blank" rel="noreferrer noopener">
              Original source <span aria-hidden="true">↗</span>
            </a>
          ) : null}
        </div>
      </article>
    </li>;
  })}</ol>;
}
