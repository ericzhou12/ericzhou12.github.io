"use client";

import { useEffect, useRef, useState } from "react";

type Color = "base" | "rl" | "soft" | "sft" | "other" | "alt" | "good" | "bad" | "muted";
type Bar = { name: string; full: string; color: Color; value: number; text: string };
type Point = { name: string; color: Color; value: number; text: string };

type BarsPanel = {
  type: "bars";
  label: string;
  top: number | null;
  groups: { name: string; bars: Bar[] }[];
};
type LinesPanel = {
  type: "lines";
  label: string;
  x: string[];
  xlabel: string;
  unit: string;
  top?: number;
  series: { name: string; color: Color; values: number[]; texts: string[] }[];
};
type RowsPanel = {
  type: "rows";
  mark: "bar" | "dots";
  label: string;
  low: number;
  high: number;
  unit: string;
  legend?: [string, Color][];
  rows: { name: string; detail?: string; side?: string; points: Point[] }[];
};
type StackPanel = {
  type: "stack";
  label: string;
  rows: { name: string; parts: { name: string; color: Color; value: number }[] }[];
};
export type Panel = BarsPanel | LinesPanel | RowsPanel | StackPanel;

type TipLine = [text: string, color?: Color];
type Tip = { x: number; y: number; lines: TipLine[] };
type TipProps = {
  onPointerMove: (event: React.PointerEvent) => void;
  onPointerLeave: () => void;
};
// Builds the pointer handlers for one mark; the lines may depend on where the pointer is.
type Hover = (lines: TipLine[] | ((event: React.PointerEvent) => TipLine[])) => TipProps;

const paint = (color: Color) => `var(--chart-${color})`;

function steps(low: number, high: number, wanted = 4) {
  if (!(high > low)) return [low];
  const size = 10 ** Math.floor(Math.log10((high - low) / wanted));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * size).find((s) => (high - low) / s <= wanted + 1) ?? size * 10;
  const out: number[] = [];
  for (let value = Math.ceil(low / step) * step; value <= high + 1e-9; value += step) {
    out.push(+value.toFixed(6));
  }
  return out;
}

function Bars({ panel, width, hover }: { panel: BarsPanel; width: number; hover: Hover }) {
  const named = panel.groups.length > 1;
  const height = 232;
  const top = 22;
  const base = height - (named ? 38 : 22);
  const count = panel.groups.reduce((sum, group) => sum + group.bars.length, 0);
  const slots = count + (panel.groups.length - 1) * 0.7 + 0.6;
  const wide = Math.min(58, (width / slots) * 0.74);
  const pitch = Math.min(width / slots, wide / 0.74);
  const limit = (panel.top ?? Math.max(...panel.groups.flatMap((g) => g.bars.map((b) => b.value)))) || 1;
  const marks: React.ReactNode[] = [];
  let x = (width - slots * pitch) / 2 + pitch * 0.3;

  for (const group of panel.groups) {
    const start = x;
    for (const bar of group.bars) {
      const tall = Math.max(1, (bar.value / limit) * (base - top));
      const left = x + (pitch - wide) / 2;
      const y = base - tall;
      const r = Math.min(4, tall);
      const head = named ? `${panel.label}, ${group.name.toLowerCase()}` : panel.label;
      marks.push(
        <g key={`${group.name}-${bar.name}`}>
          <path
            className="mark"
            fill={paint(bar.color)}
            d={`M${left},${base}V${y + r}Q${left},${y} ${left + r},${y}H${left + wide - r}Q${left + wide},${y} ${left + wide},${y + r}V${base}Z`}
            {...hover([[head], [`${bar.full}: ${bar.text}`, bar.color]])}
          />
          <text x={left + wide / 2} y={y - 6} textAnchor="middle">
            {bar.text}
          </text>
          {named ? null : (
            <text x={left + wide / 2} y={base + 16} textAnchor="middle">
              {bar.name}
            </text>
          )}
        </g>,
      );
      x += pitch;
    }
    if (named) {
      marks.push(
        <text key={group.name} x={(start + x) / 2} y={base + 16} textAnchor="middle">
          {group.name}
        </text>,
      );
    }
    x += pitch * 0.7;
  }

  return (
    <svg viewBox={`0 0 ${width} ${height}`} height={height}>
      {marks}
      <line className="grid" x1={0} x2={width} y1={base} y2={base} />
    </svg>
  );
}

function Lines({ panel, width, hover }: { panel: LinesPanel; width: number; hover: Hover }) {
  const [picked, setPicked] = useState(-1);
  const height = 250;
  const left = 44;
  const right = 14;
  const top = 14;
  const base = height - 44;
  const high = panel.top ?? Math.max(...panel.series.flatMap((line) => line.values)) * 1.12;
  const ticks = steps(0, high);
  const limit = Math.max(high, ticks[ticks.length - 1]) || 1;
  const at = (index: number) => left + ((width - left - right) * (index + 0.5)) / panel.x.length;
  const up = (value: number) => base - (value / limit) * (base - top);
  const only = panel.series.length === 1 ? panel.series[0] : null;

  const tip = hover((event) => {
    const box = event.currentTarget.getBoundingClientRect();
    const raw = Math.floor(((event.clientX - box.left) / box.width) * panel.x.length);
    const index = Math.max(0, Math.min(panel.x.length - 1, raw));
    setPicked(index);
    return [
      [`${panel.xlabel}: ${panel.x[index]}`],
      ...panel.series.map((line): TipLine => [`${line.name}: ${line.texts[index]}`, line.color]),
    ];
  });

  return (
    <svg viewBox={`0 0 ${width} ${height}`} height={height}>
      {ticks.map((value) => (
        <g key={value}>
          <line className="grid" x1={left} x2={width - right} y1={up(value)} y2={up(value)} />
          <text className="quiet" x={left - 8} y={up(value) + 4} textAnchor="end">
            {value}
            {panel.unit}
          </text>
        </g>
      ))}
      {panel.x.map((name, index) => (
        <text key={name} className="quiet" x={at(index)} y={base + 18} textAnchor="middle">
          {name}
        </text>
      ))}
      <text className="quiet" x={(left + width - right) / 2} y={height - 4} textAnchor="middle">
        {panel.xlabel}
      </text>
      {picked >= 0 ? <line className="grid" x1={at(picked)} x2={at(picked)} y1={top} y2={base} /> : null}
      {panel.series.map((line) => (
        <g key={line.name}>
          <path
            fill="none"
            stroke={paint(line.color)}
            strokeWidth={2}
            d={line.values.map((value, index) => `${index ? "L" : "M"}${at(index)},${up(value)}`).join("")}
          />
          {line.values.map((value, index) => (
            <circle
              key={index}
              cx={at(index)}
              cy={up(value)}
              r={index === picked ? 6 : 4}
              fill={paint(line.color)}
              stroke="var(--bg)"
              strokeWidth={1.5}
            />
          ))}
        </g>
      ))}
      {only?.texts.map((text, index) => (
        <text key={index} x={at(index) + 8} y={up(only.values[index]) - 8}>
          {text}
        </text>
      ))}
      <rect
        className="hit"
        x={left}
        y={top}
        width={width - left - right}
        height={base - top}
        onPointerMove={tip.onPointerMove}
        onPointerLeave={() => {
          setPicked(-1);
          tip.onPointerLeave();
        }}
      />
    </svg>
  );
}

function Rows({ panel, width, hover }: { panel: RowsPanel; width: number; hover: Hover }) {
  const bar = panel.mark === "bar";
  // On a narrow column a row's name goes on a line of its own above its mark.
  const tight = width < 440;
  const pitch = (bar ? 34 : 32) + (tight ? 16 : 0);
  const top = 4;
  const foot = bar ? 4 : 26;
  const longest = Math.max(...panel.rows.map((row) => row.name.length));
  const sided = panel.rows.some((row) => row.side);
  const aside = sided && !tight ? Math.max(...panel.rows.map((row) => (row.side ?? "").length)) * 6.4 + 14 : 0;
  const names = tight ? (bar ? 0 : 16) : Math.min(width * 0.5, longest * 7 + 18);
  const right = (bar ? 46 : 24) + aside;
  const drop = tight ? 8 : 0;
  const height = top + panel.rows.length * pitch + foot;
  const at = (value: number) => names + ((width - names - right) * (value - panel.low)) / (panel.high - panel.low);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} height={height}>
      {bar
        ? null
        : steps(panel.low, panel.high).map((value) => (
            <g key={value}>
              <line className="grid" x1={at(value)} x2={at(value)} y1={top} y2={height - foot} />
              <text className="quiet" x={at(value)} y={height - 8} textAnchor="middle">
                {value}
                {panel.unit}
              </text>
            </g>
          ))}
      {panel.rows.map((row, index) => {
        const y = top + index * pitch + pitch / 2 + drop;
        const spots = row.points.map((point) => at(point.value));
        // Two dots at one value have no line between them, so they part.
        const tied = Math.max(...spots) - Math.min(...spots) < 3;
        return (
          <g key={row.name} className="row">
            {tight ? (
              <text x={0} y={y - 16}>
                {row.name}
              </text>
            ) : (
              <text x={names - 10} y={y + 4} textAnchor="end">
                {row.name}
              </text>
            )}
            {bar ? (
              <>
                <rect
                  className="mark"
                  x={names}
                  y={y - 10}
                  width={Math.max(1, spots[0] - names)}
                  height={20}
                  rx={3}
                  fill={paint(row.points[0].color)}
                />
                <text x={spots[0] + 8} y={y + 4}>
                  {row.points[0].text}
                </text>
              </>
            ) : (
              <>
                <line
                  x1={Math.min(...spots)}
                  x2={Math.max(...spots)}
                  y1={y}
                  y2={y}
                  stroke="var(--line)"
                  strokeWidth={3}
                  strokeLinecap="round"
                />
                {row.points.map((point, place) => (
                  <circle
                    key={point.name}
                    className="mark"
                    cx={spots[place]}
                    cy={tied ? y + (place ? 6 : -6) : y}
                    r={5}
                    fill={paint(point.color)}
                    stroke="var(--bg)"
                    strokeWidth={1.5}
                  />
                ))}
              </>
            )}
            {row.side ? (
              <text className="quiet" x={width} y={tight ? y - 16 : y + 4} textAnchor="end">
                {row.side}
              </text>
            ) : null}
            <rect
              className="hit"
              x={0}
              y={y - drop - pitch / 2}
              width={width}
              height={pitch}
              {...hover([
                [row.name],
                ...row.points.map((point): TipLine => [`${point.name}: ${point.text}`, point.color]),
                ...(row.detail ? [[row.detail] as TipLine] : []),
              ])}
            />
          </g>
        );
      })}
    </svg>
  );
}

function Stack({ panel, width, hover }: { panel: StackPanel; width: number; hover: Hover }) {
  const pitch = 46;
  const names = Math.min(110, width * 0.3);

  return (
    <svg viewBox={`0 0 ${width} ${panel.rows.length * pitch}`} height={panel.rows.length * pitch}>
      {panel.rows.map((row, index) => {
        const total = row.parts.reduce((sum, part) => sum + part.value, 0) || 1;
        const y = index * pitch + 8;
        let x = names;
        return (
          <g key={row.name}>
            <text x={names - 10} y={y + 19} textAnchor="end">
              {row.name}
            </text>
            {row.parts.map((part) => {
              const wide = ((width - names) * part.value) / total;
              const left = x;
              x += wide;
              return (
                <g key={part.name}>
                  <rect
                    className="mark"
                    x={left + 1}
                    y={y}
                    width={Math.max(0, wide - 2)}
                    height={30}
                    rx={3}
                    fill={paint(part.color)}
                    {...hover([[row.name], [`${part.name}: ${part.value} of ${total}`, part.color]])}
                  />
                  {wide > 14 ? (
                    <text
                      x={left + wide / 2}
                      y={y + 19}
                      textAnchor="middle"
                      style={{ fill: part.color === "muted" ? "var(--fg)" : "#ffffff", pointerEvents: "none" }}
                    >
                      {part.value}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

// A panel in words, for a reader who cannot see it.
function spoken(panel: Panel) {
  const parts =
    panel.type === "bars"
      ? panel.groups.flatMap((g) => g.bars.map((b) => `${g.name ? `${g.name}, ` : ""}${b.full} ${b.text}`))
      : panel.type === "lines"
        ? panel.series.map((l) => `${l.name}: ${l.texts.map((t, i) => `${panel.x[i]}: ${t}`).join(", ")}`)
        : panel.type === "rows"
          ? panel.rows.map((r) => `${r.name}: ${r.points.map((p) => `${p.name} ${p.text}`).join(", ")}`)
          : panel.rows.map((r) => `${r.name}: ${r.parts.map((p) => `${p.name} ${p.value}`).join(", ")}`);
  return `${panel.label}. ${parts.join("; ")}.`;
}

// Only the series a reader cannot name from the marks alone get a legend entry.
function legendOf(panels: Panel[]) {
  const seen = new Map<string, Color>();
  for (const panel of panels) {
    const marks: [string, Color][] =
      panel.type === "bars"
        ? panel.groups.length > 1
          ? panel.groups.flatMap((g) => g.bars.map((b): [string, Color] => [b.full, b.color]))
          : []
        : panel.type === "lines"
          ? panel.series.length > 1
            ? panel.series.map((l): [string, Color] => [l.name, l.color])
            : []
          : panel.type === "rows"
            ? (panel.legend ??
              (panel.mark === "dots"
                ? panel.rows.flatMap((r) => r.points.map((p): [string, Color] => [p.name, p.color]))
                : []))
            : panel.rows.flatMap((r) => r.parts.map((p): [string, Color] => [p.name, p.color]));
    marks.forEach(([name, color]) => seen.set(name, color));
  }
  return [...seen];
}

function Plot({ panel, full, hover }: { panel: Panel; full: boolean; hover: Hover }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="plot" style={full ? { gridColumn: "1 / -1" } : undefined}>
      <div className="chart-note mb-1.5">{panel.label}</div>
      {width >= 40 ? (
        <div role="img" aria-label={spoken(panel)}>
          {panel.type === "bars" ? <Bars panel={panel} width={width} hover={hover} /> : null}
          {panel.type === "lines" ? <Lines panel={panel} width={width} hover={hover} /> : null}
          {panel.type === "rows" ? <Rows panel={panel} width={width} hover={hover} /> : null}
          {panel.type === "stack" ? <Stack panel={panel} width={width} hover={hover} /> : null}
        </div>
      ) : null}
    </div>
  );
}

export function Chart({ panels, caption }: { panels: Panel[]; caption: string }) {
  const [tip, setTip] = useState<Tip | null>(null);
  const legend = legendOf(panels);
  // Named groups of bars and a line chart's axis title need more room than a pair of bars.
  const roomy = panels.some((p) => p.type === "lines" || (p.type === "bars" && p.groups.length > 1));

  const hover: Hover = (lines) => ({
    onPointerMove: (event) =>
      setTip({
        x: Math.min(event.clientX + 14, window.innerWidth - 270),
        y: event.clientY + 18,
        lines: typeof lines === "function" ? lines(event) : lines,
      }),
    onPointerLeave: () => setTip(null),
  });

  return (
    <figure className="chart">
      {legend.length > 0 ? (
        <div className="chart-legend">
          {legend.map(([name, color]) => (
            <span key={name}>
              <i className="swatch" style={{ background: paint(color) }} />
              {name}
            </span>
          ))}
        </div>
      ) : null}
      <div className={roomy ? "plots plots-roomy" : "plots"}>
        {panels.map((panel) => (
          <Plot
            key={panel.label}
            panel={panel}
            full={panel.type === "rows" || panel.type === "stack" || panels.length === 1}
            hover={hover}
          />
        ))}
      </div>
      <figcaption>{caption}</figcaption>
      {tip ? (
        <div className="chart-tip" style={{ left: tip.x, top: tip.y }}>
          {tip.lines.map(([text, color], index) => (
            <div key={text} className={index === 0 ? "font-semibold" : undefined}>
              {color ? <i className="swatch" style={{ background: paint(color) }} /> : null}
              {text}
            </div>
          ))}
        </div>
      ) : null}
    </figure>
  );
}
