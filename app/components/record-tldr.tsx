import type { ReceiptSummary } from "../../contracts/types.v0.3";
import { readerDate } from "../../lib/reader-context";

// ASOF-authored summary text is separate from source excerpts and attributed views.
export function RecordTldr({ summary, details = false }: { summary?: ReceiptSummary | null; details?: boolean }) {
  if (!summary) return null;
  const framingCopy =
    summary.framing === "summary_from_asof_capture"
      ? "Based on an ASOF capture."
      : "Based on the source at capture time.";
  return (
    <section className="record-tldr" aria-label="Summary">
      <div className="tldr-heading">
        <strong>Summary</strong>
        <span>AI-authored · AI-reviewed</span>
      </div>
      <p>{summary.text}</p>
      <p className="tldr-context">
        {framingCopy} Open the original source for full context.
      </p>
      <dl className="tldr-dates">
        <dt>Source captured</dt>
        <dd>
          <time dateTime={summary.capture_observed_at} title={summary.capture_observed_at}>
            {readerDate(summary.capture_observed_at)} UTC
          </time>
        </dd>
        <dt>Summary available</dt>
        <dd>
          <time dateTime={summary.available_at} title={summary.available_at}>
            {readerDate(summary.available_at)} UTC
          </time>
        </dd>
      </dl>
      {details ? (
        <details>
          <summary>Summary identity</summary>
          <p>{summary.id}</p>
          <p>Version: {summary.version_id}</p>
        </details>
      ) : null}
    </section>
  );
}
