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
    <div className="rounded-lg border border-[#323D54] bg-[#0B0D12]/95 p-3 text-xs shadow-xl">
      <p className="mb-1.5 font-semibold text-slate-100">
        Input Size: n = m = {point.inputSize}
      </p>
      <div className="space-y-1 font-mono tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="text-indigo-400">Iterative LCS:</span>
          <span className="font-medium text-slate-100">
            {formatMs(point.iterativeTimeMs)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-cyan-400">Recursive LCS:</span>
          <span className="font-medium text-slate-100">
            {point.recursiveTimeMs !== null
              ? formatMs(point.recursiveTimeMs)
              : 'Stack Error'}
          </span>
        </div>
        <div className="mt-1.5 border-t border-[#242C3D] pt-1.5 flex items-center justify-between gap-4 text-[11px] text-slate-400">
          <span>Panjang LCS: {point.lcsLength}</span>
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
    <div className="rounded-xl border border-[#242C3D] bg-[#161B26] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">
            Grafik Perbandingan Running Time (ms)
          </h3>
          <p className="text-xs text-slate-400">
            Sumbu X: Ukuran Input (n = m) • Sumbu Y: Waktu Eksekusi Rata-Rata (ms)
          </p>
        </div>

        {!readOnlyControls && (
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#242C3D] bg-[#12161F] px-2.5 py-1.5 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={useLogScale}
                onChange={(e) => setUseLogScale(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-600 bg-[#0B0D12] text-indigo-500"
              />
              Skala Log
            </label>

            <div className="inline-flex rounded-lg border border-[#242C3D] bg-[#12161F] p-0.5">
              <button
                type="button"
                onClick={() => setChartType('line')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  chartType === 'line'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <LineChartIcon className="h-3.5 w-3.5" />
                Line
              </button>
              <button
                type="button"
                onClick={() => setChartType('bar')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  chartType === 'bar'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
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
              margin={{ top: 10, right: 20, left: 10, bottom: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#242C3D" />
              <XAxis
                dataKey="sizeLabel"
                stroke="#94A3B8"
                tick={{ fill: '#94A3B8', fontSize: 11 }}
                label={{
                  value: 'Input Size (n = m)',
                  position: 'insideBottom',
                  offset: -5,
                  fill: '#64748B',
                  fontSize: 11,
                }}
              />
              <YAxis
                scale={useLogScale ? 'log' : 'auto'}
                domain={useLogScale ? ['auto', 'auto'] : [0, 'auto']}
                allowDataOverflow={useLogScale}
                stroke="#94A3B8"
                tick={{ fill: '#94A3B8', fontSize: 11 }}
                tickFormatter={(v: number) => (v >= 1 ? `${v}` : v.toFixed(3))}
                label={{
                  value: 'Time (ms)',
                  angle: -90,
                  position: 'insideLeft',
                  fill: '#64748B',
                  fontSize: 11,
                }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
              <Line
                type="monotone"
                dataKey="iterativeTimeMs"
                name="Iterative LCS (Bottom-Up)"
                stroke="#6366F1"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#6366F1', strokeWidth: 0 }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="recursiveTimeMs"
                name="Recursive LCS (Memoized)"
                stroke="#22D3EE"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#22D3EE', strokeWidth: 0 }}
                activeDot={{ r: 6 }}
                connectNulls={false}
              />
            </LineChart>
          ) : (
            <BarChart
              data={data}
              margin={{ top: 10, right: 20, left: 10, bottom: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#242C3D" />
              <XAxis
                dataKey="sizeLabel"
                stroke="#94A3B8"
                tick={{ fill: '#94A3B8', fontSize: 11 }}
              />
              <YAxis
                scale={useLogScale ? 'log' : 'auto'}
                domain={useLogScale ? ['auto', 'auto'] : [0, 'auto']}
                stroke="#94A3B8"
                tick={{ fill: '#94A3B8', fontSize: 11 }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
              <Bar
                dataKey="iterativeTimeMs"
                name="Iterative LCS (Bottom-Up)"
                fill="#6366F1"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="recursiveTimeMs"
                name="Recursive LCS (Memoized)"
                fill="#22D3EE"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
