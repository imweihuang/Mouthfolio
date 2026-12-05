import type { Coverage, Observation } from "../../contracts/types";
import type { Receipt } from "../../lib/contract";
import type { JourneyContext } from "../../lib/navigation";
import { notebookAdditions } from "../../lib/reader-context";
import { EvidenceNotebook } from "./source-dialogs";

export { SourceInspector } from "./source-dialogs";

export function EvidenceContext({ receipts, observations, context, ...props }: {
  receipts: Receipt[]; observations: Observation[]; companyName: string; context: JourneyContext;
  coverage: Coverage; synthetic: boolean; path: string;
}) {
  const additions = notebookAdditions(receipts, observations, context.asOf);
  return <EvidenceNotebook {...props} context={context} additions={additions} hasObservations={observations.length > 0}/>;
}
