'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  ChartContainer,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import type { AnimalType } from '@/lib/types';

interface LivestockValueChartProps {
  data: { type: AnimalType; value: number }[];
}

const chartConfig = {
  value: {
    label: 'Value (PKR)',
  },
   cow: {
    label: 'Cows',
    color: 'hsl(var(--chart-1))',
  },
  goat: {
    label: 'Goats',
    color: 'hsl(var(--chart-2))',
  },
  sheep: {
    label: 'Sheep',
    color: 'hsl(var(--chart-3))',
  },
  camel: {
    label: 'Camels',
    color: 'hsl(var(--chart-4))',
  },
} satisfies ChartConfig;

export function LivestockValueChart({ data }: LivestockValueChartProps) {
  return (
    <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
      <ResponsiveContainer width="100%" height={350}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ right: 10, left: 10 }}
        >
          <CartesianGrid horizontal={false} />
          <YAxis
            dataKey="type"
            type="category"
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            className="capitalize"
          />
          <XAxis 
            dataKey="value" 
            type="number" 
            hide
          />
          <Tooltip 
            cursor={{ fill: 'hsl(var(--muted))' }}
            content={<ChartTooltipContent />} 
           />
          <Bar dataKey="value" layout="vertical" radius={5}>
            {data.map((entry) => (
                <Cell key={entry.type} fill={chartConfig[entry.type]?.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
// This needs to be imported for the chart to work, even if not directly used.
import { Cell } from 'recharts';