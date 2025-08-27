'use client';

import * as React from 'react';
import { Pie, PieChart, ResponsiveContainer, Cell, Tooltip } from 'recharts';
import {
  ChartContainer,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import { CardDescription } from '../ui/card';

interface AnimalTypeDistributionChartProps {
  data: { type: string; count: number }[];
}

const chartConfig = {
  count: {
    label: 'Count',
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

export function AnimalTypeDistributionChart({
  data,
}: AnimalTypeDistributionChartProps) {
  return (
    <ChartContainer
      config={chartConfig}
      className="mx-auto aspect-square h-[250px]"
    >
      <ResponsiveContainer width="100%" height={250}>
        <PieChart>
          <Tooltip
            cursor={false}
            content={<ChartTooltipContent hideLabel indicator="dot" />}
          />
          <Pie
            data={data}
            dataKey="count"
            nameKey="type"
            innerRadius={60}
            strokeWidth={5}
            activeIndex={0}
            activeShape={({
              outerRadius = 0,
              ...props
            }) => (
              <g>
                <text x={props.cx} y={props.cy} dy={-5} textAnchor="middle" fill="hsl(var(--foreground))" className="text-lg font-bold">
                  {props.payload.type}
                </text>
                 <text x={props.cx} y={props.cy} dy={20} textAnchor="middle" fill="hsl(var(--muted-foreground))">
                  {props.payload.count} Animals
                </text>
              </g>
            )}
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={chartConfig[entry.type as keyof typeof chartConfig]?.color}
              />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
