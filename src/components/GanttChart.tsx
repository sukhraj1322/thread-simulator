import { GanttItem } from '@/types/os';
import { useEffect, useState } from 'react';

interface GanttChartProps {
  items: GanttItem[];
}

const fmt = (ms: number) => `${ms}ms`;

// Improved color palette: fewer, more distinct colors for better readability
const colors = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
  '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
];

export const GanttChart = ({ items }: GanttChartProps) => {
  const [play, setPlay] = useState(false);

  useEffect(() => {
    // Trigger the bar grow animation after mount or when items change
    setPlay(false);
    const t = setTimeout(() => setPlay(true), 50);
    return () => clearTimeout(t);
  }, [items]);

  // Error handling: Check for valid items
  if (!items || !Array.isArray(items) || items.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-muted-foreground">
        Run scheduler to see Gantt chart
      </div>
    );
  }

  // Validate each item more strictly
  const validItems = items.filter(item =>
    item &&
    typeof item.start === 'number' &&
    typeof item.end === 'number' &&
    item.start >= 0 &&
    item.end > item.start &&
    item.processId &&
    typeof item.processId === 'string' &&
    item.processName &&
    typeof item.processName === 'string'
  );

  if (validItems.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-red-500">
        Invalid data: Ensure processes have valid start/end times and IDs.
      </div>
    );
  }

  // Calculate max time and total for axis
  const maxTime = Math.max(...validItems.map(i => i.end));
  const total = Math.max(10, Math.ceil(maxTime / 10) * 10); // Round to nearest 10 for better axis

  return (
    <div className="space-y-6">
      <div className="relative p-6 rounded-2xl border border-border bg-gradient-to-b from-card/60 to-muted/5 overflow-visible">
        {/* Decorative grid */}
        <div className="absolute inset-0 opacity-8 pointer-events-none" style={{ backgroundSize: '28px 28px', backgroundImage: 'linear-gradient(90deg, rgba(0,0,0,0.03) 1px, transparent 1px), linear-gradient(rgba(0,0,0,0.03) 1px, transparent 1px)' }} />

        <div className="relative h-28">
          {validItems.map((item, i) => {
            const dur = item.end - item.start;
            const widthPct = (dur / total) * 100;
            const leftPct = (item.start / total) * 100;

            // Assign color from palette, cycling through
            const color = colors[i % colors.length];

            return (
              <div
                key={`${item.processId}-${i}`}
                aria-label={`${item.processName} from ${item.start} to ${item.end}`}
                className="absolute top-4 h-20 rounded-2xl"
                style={{ left: `${leftPct}%`, width: `${widthPct}%`, transition: 'left 400ms ease, width 600ms ease' }}
              >
                <div className="relative h-full rounded-2xl overflow-hidden shadow-lg" style={{ transformOrigin: 'left center', boxShadow: `0 4px 20px ${color}40` }}>
                  {/* Animated fill with gradient and glow */}
                  <div
                    className="absolute inset-0 rounded-2xl"
                    style={{
                      background: `linear-gradient(135deg, ${color}ff, ${color}cc 40%, ${color}88 70%, ${color}55)`,
                      border: `2px solid ${color}66`,
                      boxShadow: `inset 0 2px 10px ${color}40, 0 0 20px ${color}30`,
                      transform: play ? 'scaleX(1)' : 'scaleX(0)',
                      transformOrigin: 'left center',
                      transition: `transform 800ms cubic-bezier(.2,.9,.2,1) ${i * 100}ms`,
                    }}
                  />

                  {/* Animated stripes overlay */}
                  <div
                    className="absolute inset-0 rounded-2xl opacity-50"
                    style={{
                      backgroundImage: `linear-gradient(45deg, rgba(255,255,255,0.15) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.15) 50%, rgba(255,255,255,0.15) 75%, transparent 75%, transparent)`,
                      backgroundSize: '30px 30px',
                      animation: 'gantt-stripes 2s linear infinite',
                    }}
                  />

                  {/* Content overlay */}
                  <div className="relative z-20 h-full flex items-center justify-between px-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold text-white shadow-lg" style={{ backgroundColor: color, boxShadow: `0 2px 8px ${color}60` }}>
                        {item.processId}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white drop-shadow-md truncate">{item.processName}</div>
                        <div className="text-xs text-white/90 drop-shadow">{fmt(dur)}</div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end">
                      <div className="text-sm font-bold text-white drop-shadow">{fmt(item.end)}</div>
                      <div className="text-xs text-white/85 drop-shadow">{Math.round((item.end / maxTime) * 100)}%</div>
                    </div>
                  </div>

                  {/* Pulsing completion dot */}
                  <div className="absolute right-2 top-1/2 -translate-y-1/2">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm text-white shadow-xl" style={{ background: `radial-gradient(circle at 30% 30%, #ffffff80, ${color})`, animation: 'pulse 1.4s infinite', boxShadow: `0 0 15px ${color}60` }}>
                      ✓
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Axis */}
        <div className="mt-6 pt-6 border-t border-border">
          <div className="flex justify-between text-sm text-muted-foreground">
            {Array.from({ length: Math.floor(total / 10) + 1 }, (_, j) => j * 10).map(t => (
              <div key={t} className="flex flex-col items-center">
                <div className="w-px h-3 bg-border mb-2" />
                <span>{t}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend and summary */}
      <div className="flex items-center justify-between">
        <div className="flex gap-4 items-center flex-wrap">
          {validItems.map((it, idx) => {
            const color = colors[idx % colors.length];
            return (
              <div key={`legend-${it.processId}-${idx}`} className="flex items-center gap-2 text-sm group">
                <span className="w-4 h-4 rounded-full shadow-md transition-transform group-hover:scale-110" style={{ background: color, boxShadow: `0 0 8px ${color}50` }} />
                <span className="text-muted-foreground text-xs font-medium">{it.processName}</span>
              </div>
            );
          })}
        </div>

        <div className="text-sm text-muted-foreground bg-muted/50 px-3 py-1 rounded-full">
          Total: <strong className="text-foreground">{maxTime}ms</strong> · Processes: <strong className="text-foreground">{validItems.length}</strong>
        </div>
      </div>

      <style>{`
        @keyframes gantt-stripes { 0% { background-position: 0 0 } 100% { background-position: 30px 30px } }
        @keyframes pulse { 0% { transform: scale(0.9); opacity: 0.8; box-shadow: 0 0 10px currentColor } 50% { transform: scale(1.1); opacity: 1; box-shadow: 0 0 20px currentColor } 100% { transform: scale(0.9); opacity: 0.8; box-shadow: 0 0 10px currentColor } }
      `}</style>
    </div>
  );
};

