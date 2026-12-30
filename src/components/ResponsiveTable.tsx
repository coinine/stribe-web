import { useId, type CSSProperties, type ReactNode } from 'react';

export interface TableRowCell {
  content: ReactNode;
  mono?: boolean;
}

interface ResponsiveTableProps {
  caption: string;
  headers: string[];
  rows: TableRowCell[][];
}

export function ResponsiveTable({ caption, headers, rows }: ResponsiveTableProps) {
  const captionId = useId();

  const labelVars: CSSProperties = {};
  headers.forEach((h, idx) => {
    const varName = `--label-${idx + 1}`;
    (labelVars as Record<string, string>)[varName] = `"${h.replace(/"/g, '\\"')}"`;
  });

  return (
    <div
      tabIndex={0}
      role="region"
      aria-labelledby={captionId}
      className="table-wrapper custom-scroll"
    >
      <table style={labelVars}>
        <caption id={captionId}>{caption}</caption>
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header} scope="col">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, rowIdx) => (
            <tr key={rowIdx}>
              {cells.map((cell, cellIdx) =>
                cellIdx === 0 ? (
                  <th
                    key={cellIdx}
                    scope="row"
                    className={cell.mono ? 'font-mono text-[13px] tabular-nums' : ''}
                  >
                    {cell.content}
                  </th>
                ) : (
                  <td
                    key={cellIdx}
                    className={`text-[var(--ink-secondary)] ${
                      cell.mono ? 'font-mono text-[13px] text-[var(--ink-primary)] tabular-nums' : ''
                    }`}
                  >
                    {cell.content}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
