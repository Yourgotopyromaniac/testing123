const TITLE_W = ["78%", "62%", "85%", "70%", "56%", "80%"];
const BODY_W = [
  ["96%", "88%"],
  ["92%", "64%"],
  ["98%", "76%"],
  ["90%", "82%"],
];
const CODE_W = [
  "42%", "68%", "55%", "80%", "34%", "72%", "60%", "46%", "76%", "38%",
];

function Bar({ w, h = "0.55rem" }: { w: string; h?: string }) {
  return <span className="skeleton block" style={{ width: w, height: h }} />;
}

export function CaseRowSkeleton({ step }: { step: number }) {
  const body = BODY_W[step % BODY_W.length]!;

  return (
    <li
      className="step-in border-t border-hairline py-6"
      style={{ "--step": step } as React.CSSProperties}
    >
      <div className="flex items-start gap-4">
        <span className="mt-[0.2rem] w-[7.5rem] shrink-0 max-md:w-auto">
          <Bar w="4.5rem" h="0.5rem" />
        </span>
        <div className="min-w-0 flex-1 space-y-3">
          <Bar w={TITLE_W[step % TITLE_W.length]!} h="0.7rem" />
          <div className="space-y-2 pt-1">
            <Bar w={body[0]!} />
            <Bar w={body[1]!} />
          </div>
          <div className="border-l-2 border-hairline pl-3 pt-1">
            <Bar w="58%" />
          </div>
        </div>
      </div>
    </li>
  );
}

export function CaseListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <ul aria-hidden="true" className="mt-2 border-b border-hairline">
      {Array.from({ length: count }, (_, i) => (
        <CaseRowSkeleton key={i} step={i} />
      ))}
    </ul>
  );
}

export function CodeBlockSkeleton({ lines = 8 }: { lines?: number }) {
  return (
    <figure aria-hidden="true" className="border border-hairline bg-surface">
      <figcaption className="flex items-center justify-between gap-4 border-b border-hairline px-4 py-2.5">
        <Bar w="9rem" h="0.5rem" />
        <Bar w="2.5rem" h="0.5rem" />
      </figcaption>
      <div className="space-y-2.5 p-4">
        {Array.from({ length: lines }, (_, i) => (
          <Bar key={i} w={CODE_W[i % CODE_W.length]!} h="0.5rem" />
        ))}
      </div>
    </figure>
  );
}
