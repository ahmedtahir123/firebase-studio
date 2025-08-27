'use client';

import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import type { WeightRecord } from '@/lib/types';
import { format, parseISO } from 'date-fns';
import {
  ChartContainer,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';

interface WeightProgressChartProps {
  data: WeightRecord[];
}

const chartConfig = {
  weight: {
    label: 'Weight (kg)',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;

export function WeightProgressChart({ data }: WeightProgressChartProps) {
  const chartData = data
    .map((record) => ({
      date: parseISO(record.date_recorded),
      weight: record.weight,
    }))
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  return (
    <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(tick) => format(tick, 'MMM yy')}
            tickLine={false}
            axisLine={false}
            padding={{ left: 20, right: 20 }}
          />
          <YAxis
            domain={['dataMin - 10', 'dataMax + 10']}
            tickLine={false}
            axisLine={false}
            tickFormatter={(tick) => `${tick}`}
          />
          <Tooltip
            cursor={{ stroke: 'hsl(var(--border))', strokeWidth: 2 }}
            content={<ChartTooltipContent indicator="dot" />}
          />
          <Line
            dataKey="weight"
            type="monotone"
            stroke="hsl(var(--primary))"
            strokeWidth={2}
            dot={{
              fill: 'hsl(var(--primary))',
              r: 4,
            }}
            activeDot={{
              r: 6,
            }}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
