"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { DailyClose } from "./asset-example";
import { examples, formatClose, formatDay, type Asset } from "./illustrative-views";
import { PlotLines, type PlotContents } from "./price-chart";

function postIndex(target: EventTarget | null) {
  const marker = target instanceof Element ? target.closest<HTMLElement>("[data-bar-index]") : null;
  return marker ? Number(marker.dataset.barIndex) : null;
}

export function DailyPricePlot({ asset, bars, children }: {
  asset: Asset; bars: DailyClose[]; children: PlotContents;
}) {
  const series = useRef<HTMLDivElement>(null);
  const [pointerIndex, setPointerIndex] = useState<number | null>(null);
  const [focusIndex, setFocusIndex] = useState<number | null>(null);
  const index = pointerIndex ?? focusIndex;
  const inspecting = index !== null;
  const last = bars.length - 1;
  const current = bars[index ?? last];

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
      setPointerIndex(marker);
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const fraction = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    setPointerIndex(Math.round(fraction * last));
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

  return <div ref={series} className="mf-daily-series" data-inspecting={inspecting || undefined}>
    <PlotLines closes={bars.map(bar => bar.close)} inspectedClose={inspecting ? current.close : undefined} plotProps={{
      onPointerMove: event => { if (event.pointerType !== "touch") inspectPointer(event); },
      onPointerDown: event => { setFocusIndex(null); inspectPointer(event); },
      onPointerLeave: event => { if (event.pointerType !== "touch") setPointerIndex(null); },
      onPointerCancel: () => setPointerIndex(null),
      onFocus: event => {
        if (event.target.matches(":focus-visible")) {
          setPointerIndex(null);
          setFocusIndex(postIndex(event.target) ?? last);
        }
      },
      onBlur: event => {
        setFocusIndex(null);
        if (!event.currentTarget.contains(event.relatedTarget)) setPointerIndex(null);
      },
    }}>{(x, y) => {
      const left = x(index ?? last) + "%", top = y(current.close) + "%";
      return <>
        <div className="mf-price-scrubber" role="slider" tabIndex={0} onKeyDown={step}
          aria-label={asset + " daily closing price"} aria-valuemin={1} aria-valuemax={bars.length}
          aria-valuenow={(index ?? last) + 1} aria-valuetext={formatDay(current.date) + ", " + formatClose(current.close) + " " + examples[asset].unit} />
        {inspecting && <div className="mf-crosshair" aria-hidden="true">
          <span className="mf-crosshair-vertical" style={{ left }} />
          <span className="mf-crosshair-horizontal" style={{ top }} />
          <span className="mf-crosshair-point" style={{ left, top }} />
          <span className="mf-crosshair-price" style={{ top }}>{formatClose(current.close)}</span>
          <time className="mf-crosshair-date" dateTime={current.date}
            style={{ left: `clamp(0px, calc(${left} - 6.25ch), calc(100% - 12.5ch))` }}>{formatDay(current.date)}</time>
        </div>}
        {children(x, y)}
      </>;
    }}</PlotLines>
    <div className="mf-price-range"><span>{formatDay(bars[0].date)}</span><span>{formatDay(bars[last].date)}</span></div>
  </div>;
}
