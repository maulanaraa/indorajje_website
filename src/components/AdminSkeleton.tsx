export function AdminTableSkeletonRows({
  cols = 6,
  rows = 5,
}: {
  cols?: number;
  rows?: number;
}) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rIdx) => (
        <tr key={`sk-${rIdx}`} className="animate-pulse">
          {Array.from({ length: cols }).map((__, cIdx) => (
            <td key={`sk-${rIdx}-${cIdx}`} className="px-4 py-4">
              <div className="h-3.5 w-full max-w-[140px] rounded bg-slate-200/80" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
