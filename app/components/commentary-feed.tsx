import type { AttributedView, Mention, Voice } from "../../contracts/types";
import type { Receipt } from "../../lib/contract";
import { commentaryGroups, commentaryReading, commentaryContextViews, selectCommentary } from "../../lib/commentary";
import type { CommentaryKind, CommentaryOrder } from "../../lib/commentary";
import { companySectionUrl, journeyUrl } from "../../lib/navigation";
import type { JourneyContext } from "../../lib/navigation";
import { overviewCommentary } from "../../lib/overview-commentary";
import { CommentaryTimeline, type CommentaryCardData } from "./commentary-card";
import { ResearchLink } from "./research-link";
import "./commentary.css";

export type CommentaryFeedProps = {
  views: readonly AttributedView[];
  mentions: readonly Mention[];
  voices: readonly Voice[];
  receipts: readonly Receipt[];
  companyName: string;
  context: JourneyContext;
  path: string;
  scopedVoiceId?: string;
  preview?: boolean;
};

const kinds: { value: CommentaryKind; label: string }[] = [
  { value: "all", label: "All" }, { value: "views", label: "Views" }, { value: "mentions", label: "Mentions" },
];
const orders: { value: CommentaryOrder; label: string }[] = [
  { value: "readable", label: "Notes first" }, { value: "newest", label: "Newest first" }, { value: "oldest", label: "Oldest first" },
];

export function CommentaryFeed({ views, mentions, voices, receipts, companyName, context, path, scopedVoiceId, preview = false }: CommentaryFeedProps) {
  const groups = commentaryGroups(views, mentions, receipts);
  const voice = scopedVoiceId ?? context.commentaryVoice ?? "all";
  const kind: CommentaryKind = context.commentaryKind === "views" || context.commentaryKind === "mentions" ? context.commentaryKind : "all";
  const order: CommentaryOrder = context.commentaryOrder === "oldest" ? "oldest" : context.commentaryOrder === "newest" ? "newest" : "readable";
  const selected = preview ? overviewCommentary(groups, { companyName, voice, kind }) : selectCommentary(groups, { voice, kind, order, scopedVoiceId, companyName });
  const readingFirst = !preview && order === "readable";
  const mainCards: CommentaryCardData[] = [];
  const archiveCards: CommentaryCardData[] = [];
  const voiceNames = new Map(voices.map(item => [item.id, item.name]));
  const activeVoices = new Set(groups.map(group => group.voiceId));
  const filterHref = (updates: Partial<JourneyContext>) => journeyUrl(path, { ...context, ...updates });
  for (const group of selected) {
    const reading = commentaryReading(group, companyName);
    const voiceName = voiceNames.get(group.voiceId);
    const hideTitle = !reading && group.receipt?.title === `${voiceName} on ${companyName}`;
    const inTimeline = readingFirst ? Boolean(reading) : mainCards.length < 20;
    const cards = inTimeline ? mainCards : archiveCards;
    const lead: CommentaryCardData["lead"] = reading ?? (group.views.length
      ? { kind: "view-label", text: group.views[0].statement }
      : { kind: "mention", text: companyName });
    cards.push({
      voiceId: group.voiceId, voiceName: voiceName ?? "Voice unavailable", receiptId: group.receiptId,
      publishedAt: group.publishedAt, title: hideTitle ? null : group.receipt?.title ?? "Source title unavailable",
      originalUrl: group.receipt?.url ?? null, viewCount: group.views.length, mentionCount: group.mentions.length, lead,
      contextViews: preview ? [] : commentaryContextViews(group, lead.text).map(({ version_id, statement, conditions, horizon }) =>
        ({ version_id, statement, conditions, horizon })),
    });
  }
  return (
    <section
      id="commentary"
      className={`commentary-feed${preview ? " commentary-preview" : ""}`}
      aria-labelledby="commentary-title"
    >
      <span id="views" className="commentary-anchor" />
      <span id="mentions" className="commentary-anchor" />
      <div className="section-heading">
        <div>
          <h2 id="commentary-title">What people are saying</h2>
        </div>
        {preview ? (
          <ResearchLink href={companySectionUrl(context, "commentary")}>
            All commentary <span aria-hidden="true">↗</span>
          </ResearchLink>
        ) : null}
      </div>
      <p className="section-intro">
        {preview
          ? "Selected company notes from the available archive. These are individual sources, not a consensus."
          : "Read the available notes, or browse every dated source. A mention alone does not establish a stance."}
      </p>
      {!preview ? (
        <div className="commentary-controls">
          {!scopedVoiceId ? (
            <nav className="commentary-filter" aria-label="Filter commentary by voice">
              <span className="commentary-filter-label">Voice</span>
              <ResearchLink
                scroll={false}
                href={filterHref({ commentaryVoice: "all" })}
                aria-current={voice === "all" ? "true" : undefined}
              >
                All voices
              </ResearchLink>
              {voices
                .filter(item => activeVoices.has(item.id))
                .map(item => (
                  <ResearchLink
                    scroll={false}
                    key={item.id}
                    href={filterHref({ commentaryVoice: item.id })}
                    aria-current={voice === item.id ? "true" : undefined}
                  >
                    {item.name}
                  </ResearchLink>
                ))}
            </nav>
          ) : null}
          <div className="commentary-control-row">
            <nav className="commentary-filter" aria-label="Filter commentary by type">
              <span className="commentary-filter-label">Type</span>
              {kinds.map(item => (
                <ResearchLink
                  scroll={false}
                  key={item.value}
                  href={filterHref({ commentaryKind: item.value })}
                  aria-current={kind === item.value ? "true" : undefined}
                >
                  {item.label}
                </ResearchLink>
              ))}
            </nav>
            <nav className="commentary-filter commentary-order" aria-label="Order commentary">
              <span className="commentary-filter-label">Read</span>
              {orders.map(item => (
                <ResearchLink
                  scroll={false}
                  key={item.value}
                  href={filterHref({ commentaryOrder: item.value })}
                  aria-current={order === item.value ? "true" : undefined}
                >
                  {item.label}
                </ResearchLink>
              ))}
            </nav>
          </div>
        </div>
      ) : null}
      {!preview ? (
        <p className="commentary-result-count" role="status">
          {selected.length} {selected.length === 1 ? "source card" : "source cards"}
          {scopedVoiceId ? ` for ${voiceNames.get(scopedVoiceId) ?? "this voice"}` : ""} ·{" "}
          {readingFirst
            ? `${mainCards.length} with readable notes · ${archiveCards.length} in the compact archive`
            : `${order === "newest" ? "newest" : "oldest"} publication first`}
          {kind !== "all" ? ". Matching cards retain all their views and mentions." : "."}
        </p>
      ) : null}
      {selected.length ? (
        <>
          {mainCards.length ? (
            <CommentaryTimeline cards={mainCards} path={path} context={context} />
          ) : (
            <p className="empty-inline">
              No readable company notes are available for these filters. Archived source records remain below.
            </p>
          )}
          {archiveCards.length ? (
            <details className="commentary-more" key={JSON.stringify([voice, kind, order, context.asOf])}>
              <summary>
                {readingFirst
                  ? `Browse ${archiveCards.length} more archived source cards`
                  : `Show ${archiveCards.length} more source cards`}
              </summary>
              <CommentaryTimeline
                cards={archiveCards}
                path={path}
                context={context}
                start={mainCards.length + 1}
              />
            </details>
          ) : null}
        </>
      ) : (
        <p className="empty-inline">
          {preview
            ? "No readable company notes are available in this selection. Open All commentary to browse the source archive."
            : "No eligible commentary matches these filters. This does not establish that the voice said nothing."}
        </p>
      )}
    </section>
  );
}
