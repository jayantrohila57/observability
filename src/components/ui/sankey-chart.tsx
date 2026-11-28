"use client";

import * as React from "react";
import {
  type SankeyNode as RechartsSankeyNode,
  Sankey,
  type SankeyLinkProps,
  type SankeyNodeProps,
} from "recharts";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface SankeyChartNode {
  name: string;
  /**
   * Any CSS color. Roots cycle the palette when omitted.
   * Other nodes inherit from their strongest incoming link.
   * Fan-in links use the source color; fan-out into leaves uses the target color.
   */
  color?: string;
}

export interface SankeyChartLink {
  /** Node name or index into `nodes`. */
  source: number | string;
  /** Node name or index into `nodes`. */
  target: number | string;
  value: number;
}

export interface SankeyChartProps
  extends Omit<
    React.ComponentProps<typeof ChartContainer>,
    "config" | "children"
  > {
  nodes: SankeyChartNode[];
  links: SankeyChartLink[];
  valueFormatter?: (value: number) => string;
  /** Append each node's share of the total flow to its label, e.g. "Writing · 18%". */
  showShares?: boolean;
  /** Append each node's total flow count to its label, e.g. "Writing · 42". */
  showNodeValues?: boolean;
  showTooltip?: boolean;
  nodeWidth?: number;
  /** Vertical gap between nodes in the same column. */
  nodePadding?: number;
  /** Fill opacity of the links. Hovered links are drawn at double this, up to 1. */
  linkOpacity?: number;
  /** "outside" reserves a margin and puts labels left of sources and right of targets; "inside" draws them over the flow. */
  labelPosition?: "outside" | "inside";
  /** Palette cycled through source nodes without a color. Defaults to chart-1 through chart-5. */
  colors?: string[];
  /**
   * `justify` pulls every sink to the last column (often breaks workflow Sankeys).
   * Prefer `left` for status-style flows.
   */
  align?: "left" | "justify";
  /** When false, keeps `nodes` order within each column. */
  sort?: boolean;
  verticalAlign?: "justify" | "top";
}

const DEFAULT_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

/** Approximate rendered width of a text-xs string, for reserving label margins. */
const CHAR_WIDTH = 6.4;
const LABEL_GAP = 8;

interface ResolvedNode {
  name: string;
  color: string;
  isLeaf: boolean;
  incomingFlow: number;
  outgoingFlow: number;
  incomingLinkCount: number;
  outgoingLinkCount: number;
  /** Share of the total flow, as a fraction. */
  share: number;
  /** Which side of the node bar the label is drawn on. */
  side: "left" | "right";
  /** Label text next to the node, share included. */
  label: string;
  /** Absolute flow count (second line when `showNodeValues`). */
  flowCountLabel: string;
  shareLabel: string;
}

interface ResolvedLink {
  source: number;
  target: number;
  value: number;
}

function round(n: number) {
  if (!Number.isFinite(n)) {
    return 0;
  }
  return Math.round(n * 1000) / 1000;
}

function countAt(counts: number[], index: number): number {
  return counts[index] ?? 0;
}

function bumpCount(counts: number[], index: number, by: number) {
  counts[index] = countAt(counts, index) + by;
}

function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

/** Fan-out from one hub: target color. Fan-in or default: source color. */
function resolveLinkColor(source: ResolvedNode, target: ResolvedNode): string {
  if (
    target.isLeaf &&
    source.outgoingLinkCount > 1 &&
    target.incomingLinkCount === 1
  ) {
    return target.color;
  }
  return source.color;
}

function SankeyChart({
  nodes,
  links,
  valueFormatter = (value) => formatNumber(value),
  showShares = true,
  showNodeValues = false,
  showTooltip = true,
  nodeWidth = 12,
  nodePadding = 16,
  linkOpacity = 0.25,
  labelPosition = "outside",
  colors = DEFAULT_COLORS,
  align = "left",
  sort = false,
  verticalAlign = "justify",
  className,
  ...props
}: SankeyChartProps) {
  const palette = colors.length ? colors : DEFAULT_COLORS;
  const hoverOpacity = Math.min(1, linkOpacity * 2);

  const { data, margin, config } = React.useMemo(() => {
    const indexByName = new Map(nodes.map((node, index) => [node.name, index]));
    const resolveIndex = (ref: number | string) =>
      typeof ref === "number"
        ? Number.isInteger(ref) && ref >= 0 && ref < nodes.length
          ? ref
          : -1
        : (indexByName.get(ref) ?? -1);

    const resolvedLinks: ResolvedLink[] = links
      .map((link) => ({
        source: resolveIndex(link.source),
        target: resolveIndex(link.target),
        value: link.value,
      }))
      .filter(
        (link) =>
          link.source >= 0 &&
          link.target >= 0 &&
          link.source !== link.target &&
          Number.isFinite(link.value) &&
          link.value > 0,
      );

    const incoming = nodes.map(() => 0);
    const outgoing = nodes.map(() => 0);
    const incomingLinkCount = nodes.map(() => 0);
    const outgoingLinkCount = nodes.map(() => 0);
    const strongestSource = nodes.map<number | null>(() => null);
    const strongestValue = nodes.map(() => 0);
    for (const link of resolvedLinks) {
      bumpCount(outgoing, link.source, link.value);
      bumpCount(incoming, link.target, link.value);
      bumpCount(outgoingLinkCount, link.source, 1);
      bumpCount(incomingLinkCount, link.target, 1);
      if (link.value > countAt(strongestValue, link.target)) {
        strongestValue[link.target] = link.value;
        strongestSource[link.target] = link.source;
      }
    }

    const isRoot = nodes.map((_, index) => incoming[index] === 0);
    const isLeaf = nodes.map((_, index) => outgoing[index] === 0);
    const values = nodes.map((_, index) =>
      Math.max(countAt(incoming, index), countAt(outgoing, index)),
    );
    const total = values.reduce(
      (sum, value, index) => (isRoot[index] ? sum + value : sum),
      0,
    );

    // Roots cycle through the palette; everything else inherits its strongest source.
    const resolvedColors: (string | undefined)[] = nodes.map(() => undefined);
    let paletteIndex = 0;
    nodes.forEach((node, index) => {
      if (node.color) resolvedColors[index] = node.color;
      else if (isRoot[index])
        resolvedColors[index] = palette[paletteIndex++ % palette.length];
    });
    const colorOf = (index: number, seen: Set<number>): string => {
      const known = resolvedColors[index];
      if (known) return known;
      const source = strongestSource[index] ?? null;
      if (source !== null && !seen.has(index)) {
        seen.add(index);
        const inherited = colorOf(source, seen);
        resolvedColors[index] = inherited;
        return inherited;
      }
      const picked = palette[paletteIndex++ % palette.length];
      const fallback = picked ?? palette[0] ?? DEFAULT_COLORS[0];
      resolvedColors[index] = fallback;
      return fallback;
    };

    const resolvedNodes: ResolvedNode[] = nodes.map((node, index) => {
      const nodeValue = countAt(values, index);
      const share = total > 0 ? nodeValue / total : 0;
      const flowCountLabel =
        showNodeValues && nodeValue > 0 ? formatNumber(nodeValue) : "";
      const shareLabel = showShares
        ? formatNumber(share, {
            format: "percent",
            maximumFractionDigits: 0,
          })
        : "";
      const side: ResolvedNode["side"] =
        labelPosition === "outside"
          ? isRoot[index] && !isLeaf[index]
            ? "left"
            : "right"
          : isLeaf[index] && !isRoot[index]
            ? "left"
            : "right";
      return {
        name: node.name,
        color: colorOf(index, new Set()),
        isLeaf: isLeaf[index] ?? false,
        incomingFlow: countAt(incoming, index),
        outgoingFlow: countAt(outgoing, index),
        incomingLinkCount: countAt(incomingLinkCount, index),
        outgoingLinkCount: countAt(outgoingLinkCount, index),
        share,
        side,
        label: node.name,
        flowCountLabel,
        shareLabel,
      };
    });

    const labelWidth = (node: ResolvedNode) =>
      Math.ceil(
        Math.max(
          node.label.length * CHAR_WIDTH,
          node.flowCountLabel.length * 8.2,
          (node.shareLabel.length + 2) * CHAR_WIDTH,
        ),
      ) + LABEL_GAP;
    const widest = (predicate: (index: number) => boolean) =>
      resolvedNodes.reduce(
        (max, node, index) =>
          predicate(index) && countAt(values, index) > 0
            ? Math.max(max, labelWidth(node))
            : max,
        0,
      );
    const margin =
      labelPosition === "outside"
        ? {
            top: 4,
            bottom: 4,
            left: widest((index) => resolvedNodes[index]?.side === "left"),
            right: widest((index) => resolvedNodes[index]?.side === "right"),
          }
        : { top: 4, bottom: 4, left: 4, right: 4 };

    const config = Object.fromEntries(
      resolvedNodes.map((node) => [
        slugify(node.name),
        { label: node.name, color: node.color },
      ]),
    ) satisfies ChartConfig;

    return {
      data: { nodes: resolvedNodes, links: resolvedLinks },
      margin,
      config,
    };
  }, [nodes, links, palette, showNodeValues, showShares, labelPosition]);

  const renderNode = React.useCallback(
    (props: SankeyNodeProps) => {
      const { x, y, width, height, payload } = props;
      const node = payload as unknown as RechartsSankeyNode & ResolvedNode;
      if (!(height > 0) || !(width > 0) || !Number.isFinite(x)) return null;
      const radius = Math.min(3, width / 2, height / 2);
      const labelInside = labelPosition === "inside";
      const labelX = labelInside
        ? round(x + width / 2)
        : round(node.side === "left" ? x - LABEL_GAP : x + width + LABEL_GAP);
      return (
        <g data-slot="sankey-node">
          <rect
            x={round(x)}
            y={round(y)}
            width={round(width)}
            height={round(height)}
            rx={round(radius)}
            fill={node.color}
          />
          <text
            x={labelX}
            y={round(y + height / 2)}
            textAnchor={
              labelInside ? "middle" : node.side === "left" ? "end" : "start"
            }
            dominantBaseline="middle"
            className={cn(
              labelInside
                ? "text-[10px] font-medium fill-background"
                : "text-xs",
            )}
          >
            {labelInside ? (
              node.label
            ) : (
              <>
                <tspan className="fill-foreground text-xs font-medium">
                  {node.label}
                </tspan>
                {node.flowCountLabel ? (
                  <tspan
                    className="fill-foreground text-sm font-semibold tabular-nums"
                    dy="1.3em"
                    x={labelX}
                  >
                    {node.flowCountLabel}
                  </tspan>
                ) : null}
                {node.shareLabel ? (
                  <tspan
                    className="fill-muted-foreground text-xs tabular-nums"
                    dy={node.flowCountLabel ? "2.55em" : "1.15em"}
                    x={labelX}
                  >
                    {node.shareLabel}
                  </tspan>
                ) : null}
              </>
            )}
            {labelInside && node.flowCountLabel ? (
              <tspan className="fill-background/90 text-[11px] font-semibold tabular-nums">
                {" "}
                {node.flowCountLabel}
              </tspan>
            ) : null}
            {labelInside && node.shareLabel ? (
              <tspan className="fill-background/80 tabular-nums">
                {" "}
                {node.shareLabel}
              </tspan>
            ) : null}
          </text>
        </g>
      );
    },
    [labelPosition],
  );

  const renderLink = React.useCallback(
    (props: SankeyLinkProps) => {
      const {
        sourceX,
        sourceY,
        sourceControlX,
        targetX,
        targetY,
        targetControlX,
        linkWidth,
        payload,
      } = props;
      const source = payload.source as RechartsSankeyNode & ResolvedNode;
      const target = payload.target as RechartsSankeyNode & ResolvedNode;
      const linkColor = resolveLinkColor(source, target);
      const half = Math.max(linkWidth, 0.5) / 2;
      const top = (yValue: number) => round(yValue - half);
      const bottom = (yValue: number) => round(yValue + half);
      const d = [
        `M${round(sourceX)},${top(sourceY)}`,
        `C${round(sourceControlX)},${top(sourceY)} ${round(targetControlX)},${top(targetY)} ${round(targetX)},${top(targetY)}`,
        `L${round(targetX)},${bottom(targetY)}`,
        `C${round(targetControlX)},${bottom(targetY)} ${round(sourceControlX)},${bottom(sourceY)} ${round(sourceX)},${bottom(sourceY)}`,
        "Z",
      ].join(" ");
      return (
        <path
          data-slot="sankey-link"
          d={d}
          fill={linkColor}
          fillOpacity={linkOpacity}
          stroke="none"
          className="transition-[fill-opacity] duration-150 hover:[fill-opacity:var(--sankey-link-hover-opacity)]"
          style={
            {
              "--sankey-link-hover-opacity": hoverOpacity,
            } as React.CSSProperties
          }
        />
      );
    },
    [linkOpacity, hoverOpacity],
  );

  return (
    <ChartContainer
      data-slot="sankey-chart"
      config={config}
      className={cn(
        "block aspect-auto w-full min-w-0 [&_.recharts-responsive-container]:!h-full [&_.recharts-responsive-container]:!w-full",
        className,
      )}
      {...props}
    >
      <Sankey
        align={align}
        data={data}
        linkCurvature={0.5}
        margin={margin}
        node={renderNode}
        nodePadding={nodePadding}
        nodeWidth={nodeWidth}
        link={renderLink}
        sort={sort}
        verticalAlign={verticalAlign}
      >
        {showTooltip ? (
          <ChartTooltip
            cursor={false}
            content={
              <ChartTooltipContent
                hideLabel
                formatter={(value, name, item) => {
                  // Links carry resolved source/target nodes; nodes carry their own meta.
                  const raw = item.payload as
                    | Record<string, unknown>
                    | undefined;
                  const source = raw?.source as
                    | (RechartsSankeyNode & ResolvedNode)
                    | undefined;
                  const target = raw?.target as
                    | (RechartsSankeyNode & ResolvedNode)
                    | undefined;
                  const isLink =
                    typeof source === "object" && typeof target === "object";
                  const label = isLink
                    ? `${source.name} → ${target.name}`
                    : String(raw?.name ?? name);
                  const color =
                    isLink && source && target
                      ? resolveLinkColor(source, target)
                      : (raw?.color as string | undefined);
                  return (
                    <div className="flex w-full items-center gap-2">
                      <span
                        className="size-2 shrink-0 rounded-[2px]"
                        style={{ backgroundColor: color }}
                      />
                      <span className="text-muted-foreground flex-1">
                        {label}
                      </span>
                      <span className="font-mono font-medium tabular-nums">
                        {valueFormatter(Number(value))}
                      </span>
                    </div>
                  );
                }}
              />
            }
          />
        ) : null}
      </Sankey>
    </ChartContainer>
  );
}

export { SankeyChart };
