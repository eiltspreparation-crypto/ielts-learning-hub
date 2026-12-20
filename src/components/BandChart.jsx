import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine, ResponsiveContainer } from 'recharts'

const SERIES = [
  { key: 'listening', label: 'Listening', color: 'var(--series-1)' },
  { key: 'reading', label: 'Reading', color: 'var(--series-2)' },
  { key: 'writing', label: 'Writing', color: 'var(--series-3)' },
  { key: 'speaking', label: 'Speaking', color: 'var(--series-4)' },
]

/** Ubah riwayat latihan menjadi titik per tanggal (band terakhir tiap skill pada hari itu). */
function toChartData(attempts) {
  const byDay = new Map()
  for (const a of attempts) {
    if (typeof a.band !== 'number') continue
    const day = a.date.slice(0, 10)
    byDay.set(day, { ...(byDay.get(day) || { day }), [a.skill]: a.band })
  }
  return [...byDay.values()].sort((a, b) => a.day.localeCompare(b.day))
}

const fmtDay = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-900">
      <p className="mb-1 font-semibold">{fmtDay(label)}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
          <span className="text-slate-500 dark:text-slate-400">{p.name}</span>
          <span className="ml-auto font-semibold">{p.value}</span>
        </p>
      ))}
    </div>
  )
}

export default function BandChart({ attempts, target }) {
  const data = toChartData(attempts)
  if (data.length === 0) {
    return (
      <div className="grid h-64 place-items-center rounded-xl border border-dashed border-slate-300 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
        <p>Grafik akan muncul setelah Anda menyelesaikan latihan pertama.</p>
      </div>
    )
  }
  return (
    <div className="h-64" role="img" aria-label="Grafik perkembangan band per skill">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis dataKey="day" tickFormatter={fmtDay} tick={{ fill: 'var(--chart-axis)', fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 9]} ticks={[0, 3, 5, 7, 9]} tick={{ fill: 'var(--chart-axis)', fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--chart-axis)', strokeDasharray: '3 3' }} />
          <Legend itemSorter={null} iconType="circle" wrapperStyle={{ fontSize: 12 }} />
          {target && (
            <ReferenceLine y={target} stroke="var(--chart-axis)" strokeDasharray="4 4"
              label={{ value: `Target ${target}`, position: 'insideTopRight', fill: 'var(--chart-axis)', fontSize: 11 }} />
          )}
          {SERIES.map((s) => (
            <Line key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={s.color} strokeWidth={2}
              dot={{ r: 4, strokeWidth: 2, stroke: 'var(--chart-surface)', fill: s.color }} activeDot={{ r: 5 }} connectNulls />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
