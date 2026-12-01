import { useMemo } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useTheme } from '@/features/theme/theme-context';
import { format } from 'date-fns';
import type { DailyStat } from '@/types/domain';

/** Reads design tokens at render time so the chart follows the light/dark theme. */
function useTokens() {
  const { resolved } = useTheme();
  return useMemo(() => {
    const css = getComputedStyle(document.documentElement);
    const v = (name: string) => css.getPropertyValue(name).trim();
    return { accent: v('--accent'), accentText: v('--accent-text'), ink2: v('--ink'), rule: v('--rule'), muted: v('--ink-muted'), raised: v('--paper-raised'), ink: v('--ink') };
    // `resolved` is the dependency: tokens change when the theme does.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolved]);
}

export function PerformanceChart({ data }: { data: DailyStat[] }) {
  const t = useTokens();
  const totals = data.reduce((acc, d) => ({ views: acc.views + d.views, likes: acc.likes + d.likes }), { views: 0, likes: 0 });

  return (
    <figure>
      <figcaption className="sr-only">
        Reads and likes per day over the last {data.length} days: {totals.views} reads and {totals.likes} likes in total.
      </figcaption>
      <div className="h-64 w-full" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
            <CartesianGrid stroke={t.rule} vertical={false} />
            <XAxis
              dataKey="day"
              tickFormatter={(d: string) => format(new Date(d), 'MMM d')}
              tick={{ fill: t.muted, fontSize: 11, fontFamily: 'var(--font-mono)' }}
              axisLine={{ stroke: t.ink }}
              tickLine={false}
              minTickGap={24}
            />
            <YAxis allowDecimals={false} tick={{ fill: t.muted, fontSize: 11, fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} />
            <Tooltip
              labelFormatter={(d) => format(new Date(String(d)), 'MMMM d')}
              contentStyle={{ background: t.raised, border: `1px solid ${t.rule}`, borderRadius: 0, fontSize: 12, color: t.ink }}
            />
            <Area type="monotone" dataKey="views" name="Reads" stroke={t.accentText} fill={t.accent} fillOpacity={0.55} strokeWidth={2} />
            <Area type="monotone" dataKey="likes" name="Likes" stroke={t.ink2} fill={t.ink2} fillOpacity={0.06} strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 flex gap-5 font-sans text-xs text-ink-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full border border-ink bg-accent" aria-hidden="true" /> Reads <strong className="text-ink numerals">{totals.views}</strong>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-ink" aria-hidden="true" /> Likes <strong className="text-ink numerals">{totals.likes}</strong>
        </span>
      </div>
    </figure>
  );
}
