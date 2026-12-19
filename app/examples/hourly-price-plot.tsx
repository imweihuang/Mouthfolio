"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { closedDay, type PriceBar, type timeScale } from "./asset-example";
import { formatClose, formatDay, shortDate, type Asset } from "./illustrative-views";
import { PlotLines, type PlotContents } from "./price-chart";

function postIndex(target: EventTarget | null) {
  const marker = target instanceof Element ? target.closest<HTMLElement>("[data-bar-index]") : null;
  return marker ? Number(marker.dataset.barIndex) : null;
}

export function PricePlot({ asset, bars, unit, scale, children }: {
  asset: Asset; unit: string; bars: PriceBar[]; scale: ReturnType<typeof timeScale>; children: PlotContents;
}) {
  const series = useRef<HTMLDivElement>(null);
  const [pointerIndex, setPointerIndex] = useState<number | null>(null);
  const [focusIndex, setFocusIndex] = useState<number | null>(null);
  const index = pointerIndex ?? focusIndex;
  const inspecting = index !== null;
  const last = bars.length - 1;
  const { x, ticks, nearest } = scale;
  const current = bars[index ?? last];
  const hour = String(current.hour).padStart(2, "0") + ":00";
  const date = shortDate(current.date);
  const daily = asset === "ANT";
  const endOfPeriod = !daily && current === bars[last] && current.hour === 0;
  const ranges = daily && bars.every(bar => bar.low !== undefined && bar.high !== undefined);
  const floor = Math.min(...bars.map(bar => bar.low ?? bar.close));
  const peak = Math.max(...bars.map(bar => bar.high ?? bar.close));

  useEffect(() => {
    if (!inspecting) return;
    function clear() { setPointerIndex(null); setFocusIndex(null); }
    function escape(event: globalThis.KeyboardEvent) { if (event.key === "Escape") clear(); }
    function outside(event: globalThis.PointerEvent) {
      if (event.target instanceof Node && !series.current?.contains(event.target)) clear();
    }
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
    };
  }, [inspecting]);

  function inspectPointer(event: PointerEvent<HTMLDivElement>) {
    const marker = postIndex(event.target);
    if (marker !== null) {
      setPointerIndex(null);
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const fraction = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    setPointerIndex(nearest(fraction));
  }

  function step(event: KeyboardEvent<HTMLDivElement>) {
    let next = index ?? last;
    switch (event.key) {
      case "ArrowLeft": case "ArrowDown": next--; break;
      case "ArrowRight": case "ArrowUp": next++; break;
      case "Home": next = 0; break;
      case "End": next = last; break;
      default: return;
    }
    event.preventDefault();
    setPointerIndex(null);
    setFocusIndex(Math.max(0, Math.min(last, next)));
  }

  return <div ref={series} className="mf-hourly-series" data-daily={daily || undefined} data-inspecting={inspecting || undefined}>
    <PlotLines x={x} bounds={daily ? [Math.min(floor, 75), peak] : undefined} closes={bars.map(bar => bar.close)} inspectedClose={inspecting ? current.close : undefined} plotProps={{
      onPointerMove: event => { if (event.pointerType !== "touch") inspectPointer(event); },
      onPointerDown: event => { setFocusIndex(null); inspectPointer(event); },
      onPointerLeave: event => { if (event.pointerType !== "touch") setPointerIndex(null); },
      onPointerCancel: () => setPointerIndex(null),
      onFocus: event => {
        if (event.target.matches(":focus-visible")) {
          setPointerIndex(null);
          setFocusIndex(postIndex(event.target) === null ? last : null);
        }
      },
      onBlur: event => {
        setFocusIndex(null);
        if (!event.currentTarget.contains(event.relatedTarget)) setPointerIndex(null);
      },
    }}>{(x, y) => {
      const left = x(index ?? last) + "%", top = y(current.close) + "%";
      return <>
        {daily && <div aria-hidden="true" className="mf-offer" style={{ top: y(83) + "%" }}><span>IPO $83</span></div>}
        <div className="mf-price-scrubber" role="slider" tabIndex={0} onKeyDown={step}
          aria-label={asset + (daily ? " daily closing price" : " hourly closing price")} aria-valuemin={1} aria-valuemax={bars.length}
          aria-valuenow={(index ?? last) + 1} aria-valuetext={formatDay(current.date) + ", " + hour + " UTC, " + formatClose(current.close) + " " + unit +
            (ranges ? ", day low " + formatClose(current.low!) + ", high " + formatClose(current.high!) : "")} />
        {inspecting && <div className="mf-crosshair" aria-hidden="true">
          <span className="mf-crosshair-vertical" style={{ left, top }} />
          <span className="mf-crosshair-point" style={{ left, top }} />
          <span className="mf-crosshair-price" style={{ top }}>{formatClose(current.close)}</span>
          <time className="mf-crosshair-date" dateTime={current.date} data-range={ranges || undefined}
            style={ranges ? undefined : { left: `clamp(0px, calc(${left} - 7.5ch), calc(100% - 15ch))` }}>{endOfPeriod ? shortDate(closedDay(current.date)) : date} {ranges
              ? <>· Low {formatClose(current.low!)} · High {formatClose(current.high!)}</>
              : endOfPeriod ? "close" : hour}</time>
        </div>}
        {children(x, y)}
      </>;
    }}</PlotLines>
    <div className="mf-price-range">{ticks.map(({ date, label, left }) =>
      <span key={date} data-date={date} data-start={left === 0 || undefined} style={{ left: left + "%" }}>{label}</span>)}</div>
  </div>;
}
