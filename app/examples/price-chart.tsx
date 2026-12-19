import type { HTMLAttributes, ReactNode } from "react";
const price = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
export type PlotContents = (x: (i: number) => number, y: (price: number) => number) => ReactNode;

export function PlotLines({ closes, x, children, plotProps, inspectedClose, bounds = closes }: {
  closes: number[]; bounds?: number[]; x: (i: number) => number; children: PlotContents; plotProps?: HTMLAttributes<HTMLDivElement>; inspectedClose?: number;
}) {
  const min = Math.min(...bounds), max = Math.max(...bounds);
  const target = Math.max((max - min) / 4, 0.01);
  const scale = 10 ** Math.floor(Math.log10(target));
  const step = ([1, 2, 2.5, 5, 10].find(n => n * scale >= target) ?? 10) * scale;
  const floor = Math.floor(min / step) * step;
  const ceiling = Math.max(floor + step, Math.ceil(max / step) * step);
  const y = (v: number) => (ceiling - v) * 100 / (ceiling - floor);
  const ticks = Array.from({ length: Math.round((ceiling - floor) / step) + 1 }, (_, i) => ceiling - i * step);
  const points = closes.map((v, i) => x(i).toFixed(2) + "," + y(v).toFixed(2));
  return <div {...plotProps} className="mf-price-plot">
      {ticks.map(v => <div key={v} className="mf-price-grid" style={{ top: y(v) + "%" }} aria-hidden="true"><span hidden={inspectedClose !== undefined && Math.abs(y(v) - y(inspectedClose)) < 15}>{price.format(v)}</span></div>)}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <polyline points={points.join(" ")} vectorEffect="non-scaling-stroke" />
      </svg>
      {children(x, y)}
    </div>;
}
