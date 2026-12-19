import { useMemo } from 'react';
import { PAL } from '../art/sprites';

type Props = {
  rows: string[];
  size?: number;
  className?: string;
  label?: string;
  palette?: Record<string, string>;
};

/** Renders a tiny ASCII pixel grid as a crisp SVG (horizontal runs merged). */
export default function PixelArt({ rows, size = 32, className, label, palette = PAL }: Props) {
  const { rects, w, h } = useMemo(() => {
    const out: { x: number; y: number; w: number; fill: string }[] = [];
    rows.forEach((row, y) => {
      let x = 0;
      while (x < row.length) {
        const ch = row[x];
        const fill = palette[ch];
        if (!fill) { x++; continue; }
        let run = 1;
        while (x + run < row.length && row[x + run] === ch) run++;
        out.push({ x, y, w: run, fill });
        x += run;
      }
    });
    return { rects: out, w: Math.max(...rows.map((r) => r.length)), h: rows.length };
  }, [rows, palette]);

  return (
    <svg
      className={className}
      viewBox={`0 0 ${w} ${h}`}
      width={size}
      height={(size * h) / w}
      shapeRendering="crispEdges"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {rects.map((r) => (
        <rect key={`${r.x}-${r.y}`} x={r.x} y={r.y} width={r.w} height={1} fill={r.fill} />
      ))}
    </svg>
  );
}
