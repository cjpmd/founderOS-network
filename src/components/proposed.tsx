/**
 * Marks something from the CfE operating model papers (UoD-ENT-2026-001/002)
 * that isn't part of the agreed CfE relaunch proposal (27 July 2026) yet.
 */
export function Proposed() {
  return (
    <span className="proposed" title="Proposed: from the CfE operating model, not yet agreed">
      Proposed
    </span>
  );
}

export function ProposedNote({ className = "" }: { className?: string }) {
  return (
    <p className={`text-sm ${className}`}>
      <span className="proposed ml-0">Proposed</span> marks ideas from the Centre for Entrepreneurship operating model
      papers that aren&apos;t yet part of the agreed relaunch plan.
    </p>
  );
}
