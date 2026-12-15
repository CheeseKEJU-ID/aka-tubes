import { useState } from 'react';
import { BarChart3, LineChart as LineChartIcon } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { cn } from '../../lib/cn';
import type { BenchmarkRow } from '../../types/lcs';
import { formatMs } from '../../utils/formatters';
import { EmptyState } from '../common/EmptyState';

interface BenchmarkChartProps {
  rows: BenchmarkRow[];
  height?: number;
  readOnlyControls?: boolean;
}

interface ChartPoint {
  inputSize: number;
  sizeLabel: string;
  iterativeTimeMs: number;
  recursiveTimeMs: number | null;
  lcsLength: number;
  speedupRatio: number | null;
}

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: ChartPoint }>;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;

  return (
    <div className="rounded-[3px] border border-[#111214]/20 bg-white p-3 text-xs shadow-sm">
      <p className="mb-1.5 font-mono font-semibold text-[#111214]">
        n = m = {point.inputSize}
      </p>
      <div className="space-y-1 font-mono tabular-nums">
        <div className="flex items-center justify-between gap-5">
          <span className="text-[#163F9E]">Iterative LCS:</span>
          <span className="font-semibold text-[#111214]">
            {formatMs(point.iterativeTimeMs)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-5">
          <span className="text-[#0E6B63]">Recursive LCS:</span>
          <span className="font-semibold text-[#111214]">
            {point.recursiveTimeMs !== null
              ? formatMs(point.recursiveTimeMs)
              : 'Stack Error'}
          </span>
        </div>
        <div className="mt-1.5 flex items-center justify-between gap-4 border-t border-[#DCDAD3] pt-1.5 text-[11px] text-[#4B505B]">
          <span>LCS Len: {point.lcsLength}</span>
          <span>
            Rasio Rec/Iter:{' '}
            {point.speedupRatio !== null ? `${point.speedupRatio.toFixed(2)}×` : '—'}
          </span>
        </div>
      </div>
    </div>
  );
}

export function BenchmarkChart({
  rows,
  height = 340,
  readOnlyControls = false,
}: BenchmarkChartProps) {
  const [chartType, setChartType] = useState<'line' | 'bar'>('line');
  const [useLogScale, setUseLogScale] = useState<boolean>(false);

  if (rows.length === 0) {
    return (
      <EmptyState
        icon={LineChartIcon}
        indexLabel="PLOT // WAITING FOR BENCHMARK"
        title="Belum Ada Data Grafik Benchmark"
        description="Grafik perbandingan waktu eksekusi Iterative vs Recursive akan muncul otomatis setelah Anda menjalankan pengujian benchmark aktual."
      />
    );
  }

  const data: ChartPoint[] = rows.map((r) => ({
    inputSize: r.inputSize,
    sizeLabel: `${r.inputSize}`,
    iterativeTimeMs: Number(r.iterativeTimeMs.toFixed(6)),
    recursiveTimeMs:
      r.recursiveTimeMs !== null ? Number(r.recursiveTimeMs.toFixed(6)) : null,
    lcsLength: r.iterativeLCSLength,
    speedupRatio: r.speedupRatio,
  }));

  return (
    <section className="border border-[#DCDAD3] bg-white p-5">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-[#DCDAD3] pb-3.5">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#747A86]">
            Visualisasi Kurva Waktu Eksekusi
          </span>
          <h2 className="mt-0.5 font-display text-base font-bold tracking-[-0.015em] text-[#111214]">
            Running Time: Iterative vs Recursive (ms)
          </h2>
          <p className="text-xs text-[#4B505B]">
            Sumbu X: Ukuran Input (n = m) · Sumbu Y: Rata-rata Waktu Eksekusi (ms)
          </p>
        </div>

        {!readOnlyControls && (
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[3px] border border-[#DCDAD3] bg-[#FAF9F6] px-2.5 text-xs text-[#111214]">
              <input
                type="checkbox"
                checked={useLogScale}
                onChange={(e) => setUseLogScale(e.target.checked)}
                className="h-3.5 w-3.5 rounded-[2px] border-[#D4D1C8] text-[#111214] focus:ring-[#163F9E]"
              />
              <span className="font-mono text-[11px]">Skala Log</span>
            </label>

            <div className="inline-flex h-8 border border-[#D4D1C8] bg-[#F4F3EF] p-0.5">
              <button
                type="button"
                onClick={() => setChartType('line')}
                className={cn(
                  'inline-flex items-center gap-1.5 px-2.5 text-xs transition-colors',
                  chartType === 'line'
                    ? 'bg-[#111214] font-semibold text-white'
                    : 'font-medium text-[#4B505B] hover:text-[#111214]'
                )}
              >
                <LineChartIcon className="h-3.5 w-3.5" />
                Line
              </button>
              <button
                type="button"
                onClick={() => setChartType('bar')}
                className={cn(
                  'inline-flex items-center gap-1.5 px-2.5 text-xs transition-colors',
                  chartType === 'bar'
                    ? 'bg-[#111214] font-semibold text-white'
                    : 'font-medium text-[#4B505B] hover:text-[#111214]'
                )}
              >
                <BarChart3 className="h-3.5 w-3.5" />
                Bar
              </button>
            </div>
          </div>
        )}
      </div>

      <div style={{ width: '100%', height }}>
        <ResponsiveContainer>
          {chartType === 'line' ? (
            <LineChart
              data={data}
              margin={{ top: 10, right: 20, left: 10, bottom: 14 }}
            >
              <CartesianGrid strokeDasharray="2 3" stroke="#E7E5DE" />
              <XAxis
                dataKey="sizeLabel"
                stroke="#D4D1C8"
                tick={{ fill: '#4B505B', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                label={{
                  value: 'Input Size (n = m)',
                  position: 'insideBottom',
                  offset: -8,
                  fill: '#747A86',
                  fontSize: 11,
                }}
              />
              <YAxis
                scale={useLogScale ? 'log' : 'auto'}
                domain={useLogScale ? ['auto', 'auto'] : [0, 'auto']}
                allowDataOverflow={useLogScale}
                stroke="#D4D1C8"
                tick={{ fill: '#4B505B', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                tickFormatter={(v: number) => (v >= 1 ? `${v}` : v.toFixed(3))}
                label={{
                  value: 'Time (ms)',
                  angle: -90,
                  position: 'insideLeft',
                  fill: '#747A86',
                  fontSize: 11,
                }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
              <Line
                type="monotone"
                dataKey="iterativeTimeMs"
                name="Iterative LCS (Bottom-Up)"
                stroke="#163F9E"
                strokeWidth={2}
                dot={{ r: 3.5, fill: '#163F9E', strokeWidth: 0 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="recursiveTimeMs"
                name="Recursive LCS (Memoized)"
                stroke="#0E6B63"
                strokeWidth={2}
                dot={{ r: 3.5, fill: '#0E6B63', strokeWidth: 0 }}
                activeDot={{ r: 5 }}
                connectNulls={false}
              />
            </LineChart>
          ) : (
            <BarChart
              data={data}
              margin={{ top: 10, right: 20, left: 10, bottom: 14 }}
            >
              <CartesianGrid strokeDasharray="2 3" stroke="#E7E5DE" />
              <XAxis
                dataKey="sizeLabel"
                stroke="#D4D1C8"
                tick={{ fill: '#4B505B', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
              />
              <YAxis
                scale={useLogScale ? 'log' : 'auto'}
                domain={useLogScale ? ['auto', 'auto'] : [0, 'auto']}
                stroke="#D4D1C8"
                tick={{ fill: '#4B505B', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
              <Bar
                dataKey="iterativeTimeMs"
                name="Iterative LCS (Bottom-Up)"
                fill="#163F9E"
                radius={[2, 2, 0, 0]}
              />
              <Bar
                dataKey="recursiveTimeMs"
                name="Recursive LCS (Memoized)"
                fill="#0E6B63"
                radius={[2, 2, 0, 0]}
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </section>
  );
}
