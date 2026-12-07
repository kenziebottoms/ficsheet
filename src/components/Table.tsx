import type { ReactNode } from "react";

type Props = {
  className?: string;
  headers: (string | ReactNode)[];
  onHeaderClick?: (headerIndex: number) => void;
  data: ReactNode[][];
}
const Table = ({
  className = '',
  headers,
  onHeaderClick = () => { },
  data,
}: Props) => {
  return <table className={`relative font-mono rounded-xl bg-zinc-950 border-b border-primary/50 ${className}`}>
    <thead className="sticky top-0 z-10 font-medium rounded-t-xl shadow-md">
      <tr className='rounded-t-xl bg-pink-900 from-30% via-80% to-90%'>
        {headers.map((header, headerIndex) => <th
          key={headerIndex}
          onClick={() => onHeaderClick(headerIndex)}
          className={[
            "whitespace-nowrap font-mono text-lg",
            headerIndex === 0 ? 'rounded-tl-xl' : '',
            (headerIndex % 2 === 0) ? "bg-pink-500/50" : "",
            headerIndex === headers.length - 1 ? 'rounded-tr-xl' : '',
          ].join(" ")}
        >
          {header}
        </th>)}
      </tr>
    </thead>
    <tbody className="font-normal rounded-b-xl">
      {data.map((row, rowIndex) => <tr
        key={rowIndex}
        className={[
          "border-x border-primary/50",
          (rowIndex + 1) % 4 === 0 ? 'bg-pink-700/20' : '',
          (rowIndex + 3) % 4 === 0 ? 'bg-orange-700/20' : '',
          rowIndex === data.length - 1 ? 'rounded-b-xl' : '',
        ].join(' ')}
      >
        {row.map((cell, cellIndex) => <td
          key={cellIndex}
          className={`${cellIndex % 2 === 0 ? "bg-pink-500/10" : ""} ${(cellIndex === 0 && rowIndex === data.length - 1) ? 'rounded-bl-xl' : ''}`}
        >
          {cell}
        </td>)}
      </tr>)}
    </tbody>
  </table>
}

export default Table