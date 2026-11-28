"use client";

import type { LucideIcon } from "lucide-react";
import * as React from "react";
import { createPortal } from "react-dom";
import {
  Area,
  AreaChart,
  AreaRevealShape,
  type AreaRevealShapeProps,
  Line,
  LineChart,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from "recharts";

import { ChartTooltipCard } from "@/components/ui/chart-tooltip-card";
import { cn } from "@/lib/utils";

export interface SparklineProps extends React.ComponentProps<"div"> {
  /** Series to plot, oldest first. */
  data: number[];
  variant?: "area" | "line";
  /** Area fill: a plain gradient, or a dot grid that fades out toward the line. */
  fill?: "gradient" | "dots";
  /** Any CSS color. Defaults to the theme primary. */
  color?: string;
  curve?: "monotone" | "linear" | "step";
  strokeWidth?: number;
  /** Animate after hydration and when data changes. Respects reduced motion. */
  animate?: boolean;
  animationDuration?: number;
  /** One label per point (e.g. day names). Enables hover tooltips when set. */
  pointLabels?: string[];
  tooltipValueLabel?: string;
  tooltipTitle?: string;
  tooltipIcon?: LucideIcon;
  tooltipIconClassName?: string;
  showTooltip?: boolean;
}

type SparklinePoint = {
  i: number;
  y: number;
  label?: string;
};

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia(reducedMotionQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getReducedMotionSnapshot() {
  return window.matchMedia(reducedMotionQuery).matches;
}

function getReducedMotionServerSnapshot() {
  return true;
}

/** Area shape that masks the fill to a dot grid while keeping the stroke solid. */
function DotGridAreaShape({
  maskId,
  ...props
}: AreaRevealShapeProps & { maskId: string }) {
  return (
    <>
      <g mask={`url(#${maskId})`}>
        <AreaRevealShape {...props} stroke="none" />
      </g>
      <AreaRevealShape {...props} id={undefined} fill="none" />
    </>
  );
}

type SparklineTooltipBodyProps = {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: SparklinePoint }>;
  coordinate?: { x: number; y: number };
  valueLabel?: string;
  title?: string;
  icon?: LucideIcon;
  iconClassName?: string;
  anchorRef: React.RefObject<HTMLDivElement | null>;
};

function SparklineTooltipBody({
  active,
  payload,
  coordinate,
  valueLabel,
  title,
  icon: TooltipIcon,
  iconClassName,
  anchorRef,
}: SparklineTooltipBodyProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (
    !mounted ||
    !active ||
    !payload?.[0]?.payload ||
    !coordinate ||
    !anchorRef.current
  ) {
    return null;
  }

  const point = payload[0].payload;
  const rect = anchorRef.current.getBoundingClientRect();
  const x = rect.left + coordinate.x;
  const y = rect.top + coordinate.y;

  return createPortal(
    <div
      className="pointer-events-none"
      style={{
        position: "fixed",
        left: x,
        top: y,
        transform: "translate(-50%, calc(-100% - 10px))",
        zIndex: 9999,
      }}
    >
      <ChartTooltipCard
        icon={TooltipIcon}
        iconClassName={iconClassName}
        subtitle={point.label}
        title={title}
        value={point.y}
        valueLabel={valueLabel}
      />
    </div>,
    document.body,
  );
}

function Sparkline({
  data,
  variant = "area",
  fill = "gradient",
  color = "var(--primary)",
  curve = "monotone",
  strokeWidth = 1.5,
  animate = true,
  animationDuration = 500,
  pointLabels,
  tooltipValueLabel,
  tooltipTitle,
  tooltipIcon,
  tooltipIconClassName,
  showTooltip,
  className,
  ...props
}: SparklineProps) {
  const id = React.useId();
  const anchorRef = React.useRef<HTMLDivElement>(null);
  const reducedMotion = React.useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
  const animationActive = animate && !reducedMotion;
  const dots = variant === "area" && fill === "dots";
  const points = React.useMemo<SparklinePoint[]>(
    () =>
      data.map((y, i) => ({
        i,
        y,
        label: pointLabels?.[i],
      })),
    [data, pointLabels],
  );
  const margin = { top: 2, right: 0, bottom: 0, left: 0 };
  const tooltipEnabled =
    showTooltip ?? (pointLabels !== undefined && pointLabels.length > 0);

  const tooltip = tooltipEnabled ? (
    <RechartsTooltip
      allowEscapeViewBox={{ x: true, y: true }}
      content={(tooltipProps) => (
        <SparklineTooltipBody
          {...tooltipProps}
          anchorRef={anchorRef}
          icon={tooltipIcon}
          iconClassName={tooltipIconClassName}
          title={tooltipTitle}
          valueLabel={tooltipValueLabel}
        />
      )}
      cursor={{
        stroke: "var(--border)",
        strokeWidth: 1,
      }}
      isAnimationActive={false}
      wrapperStyle={{
        visibility: "hidden",
        pointerEvents: "none",
      }}
    />
  ) : null;

  const activeDot = tooltipEnabled
    ? { fill: color, r: 3, strokeWidth: 0 }
    : false;

  return (
    <div
      ref={anchorRef}
      data-slot="sparkline"
      className={cn("h-10 w-full overflow-visible", className)}
      {...props}
    >
      <ResponsiveContainer width="100%" height="100%">
        {variant === "line" ? (
          <LineChart data={points} margin={margin}>
            {tooltip}
            <Line
              activeDot={activeDot}
              type={curve}
              dataKey="y"
              stroke={color}
              strokeWidth={strokeWidth}
              dot={{
                fill: color,
                r: 2,
                strokeWidth: 0,
              }}
              isAnimationActive={animationActive}
              animationDuration={animationDuration}
              animationEasing="ease-out"
            />
          </LineChart>
        ) : (
          <AreaChart data={points} margin={margin}>
            {tooltip}
            <defs>
              <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor={color}
                  stopOpacity={dots ? 0.08 : 0.3}
                />
                <stop
                  offset="100%"
                  stopColor={color}
                  stopOpacity={dots ? 0.9 : 0}
                />
              </linearGradient>
              {dots ? (
                <>
                  <pattern
                    id={`${id}-dots`}
                    patternUnits="userSpaceOnUse"
                    width={4}
                    height={4}
                  >
                    <circle cx={2} cy={2} r={0.9} fill="#fff" />
                  </pattern>
                  <mask
                    id={`${id}-mask`}
                    maskUnits="userSpaceOnUse"
                    x={0}
                    y={0}
                    width="100%"
                    height="100%"
                  >
                    <rect
                      width="100%"
                      height="100%"
                      fill={`url(#${id}-dots)`}
                    />
                  </mask>
                </>
              ) : null}
            </defs>
            <Area
              activeDot={activeDot}
              type={curve}
              dataKey="y"
              stroke={color}
              strokeWidth={strokeWidth}
              fill={`url(#${id})`}
              fillOpacity={dots ? 1 : undefined}
              dot={false}
              isAnimationActive={animationActive}
              animationDuration={animationDuration}
              animationEasing="ease-out"
              shape={
                dots
                  ? (shapeProps: AreaRevealShapeProps) => (
                      <DotGridAreaShape {...shapeProps} maskId={`${id}-mask`} />
                    )
                  : undefined
              }
            />
          </AreaChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

export { Sparkline };
