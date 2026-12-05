"use client";

import type { ReactNode } from "react";
import { journeyUrl, voiceUrl, type JourneyContext } from "../../lib/navigation";
import { readerDate } from "../../lib/reader-context";
import { ResearchLink } from "./research-link";

type CommentaryCardProps = {
  voiceId: string;
  voiceName: string;
  receiptId: string;
  publishedAt: string;
  title: string | null;
  originalUrl: string | null;
  viewCount: number;
  mentionCount: number;
  readable: boolean;
  path: string;
  context: JourneyContext;
  children: ReactNode;
};

export function CommentaryCard({
  voiceId, voiceName, receiptId, publishedAt, title, originalUrl, viewCount, mentionCount, readable, path, context, children,
}: CommentaryCardProps) {
  return <li>
    <article className={`commentary-card ${viewCount ? "commentary-record" : "mention-record"}${readable ? "" : " commentary-compact-mention"}`}
      data-commentary-card="" data-voice={voiceId} data-source-receipt={receiptId}>
      <div className="record-meta">
        <ResearchLink href={voiceUrl(voiceId, context)}>{voiceName}</ResearchLink>
        <time dateTime={publishedAt}>{readerDate(publishedAt)}</time>
      </div>
      <div className="commentary-type-labels">
        {viewCount ? <span>{viewCount} attributed {viewCount === 1 ? "view" : "views"}</span> : null}
        {mentionCount ? <span>{mentionCount} {mentionCount === 1 ? "mention" : "mentions"}{readable && !viewCount ? " · no attributed view in this record" : ""}</span> : null}
      </div>
      {title !== null ? <h3 className="commentary-source-title">{title}</h3> : null}
      {children}
      <div className="commentary-source-actions">
        <ResearchLink prefetch={false} scroll={false} data-receipt={receiptId} href={journeyUrl(path, context, receiptId)}>{readable ? "Source & context" : "Available source"} <span aria-hidden="true">↗</span></ResearchLink>
        {originalUrl ? <a href={originalUrl} target="_blank" rel="noreferrer noopener">Original source <span aria-hidden="true">↗</span></a> : null}
      </div>
    </article>
  </li>;
}
