import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer } from 'recharts'

const fmtDay = (iso) => new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-900">
      <p className="font-semibold">{d.tag} · {fmtDay(d.when)}</p>
      <p>Overall <span className="font-semibold">{d.overall.toFixed(1)}</span></p>
      <p className="text-slate-500 dark:text-slate-400">L {d.l} · R {d.r} · W {d.w} · S {d.s}</p>
    </div>
  )
}

/** Tren overall band dari mock test yang selesai, dengan garis target. Satu seri, jadi tanpa legenda. */
export default function MockChart({ mocks, target }) {
  const f = (b) => (typeof b === 'number' ? b.toFixed(1) : '–')
  const data = mocks.filter((m) => typeof m.overall === 'number').map((m, i) => ({
    when: m.date, tag: `Mock ${i + 1}`, overall: m.overall,
    l: f(m.bands.listening), r: f(m.bands.reading), w: f(m.bands.writing), s: f(m.bands.speaking),
  }))
  if (!data.length) {
    return (
      <div className="grid h-64 place-items-center rounded-xl border border-dashed border-slate-300 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
        <p>Grafik muncul setelah mock test pertama selesai.</p>
      </div>
    )
  }
  return (
    <div className="h-64" role="img" aria-label={`Overall band mock test: ${data.map((d) => d.overall).join(', ')}; target ${target}`}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 20, right: 16, left: -16, bottom: 0 }}>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis dataKey="tag" tick={{ fill: 'var(--chart-axis)', fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 9]} ticks={[0, 3, 5, 7, 9]} tick={{ fill: 'var(--chart-axis)', fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--chart-axis)', strokeDasharray: '3 3' }} />
          <ReferenceLine y={target} stroke="var(--chart-axis)" strokeDasharray="4 4" label={{ value: `Target ${target}`, position: 'insideTopRight', fill: 'var(--chart-axis)', fontSize: 11 }} />
          <Line dataKey="overall" name="Overall" stroke="var(--series-1)" strokeWidth={2} isAnimationActive={false}
            dot={({ cx, cy, index }) => <circle key={index} cx={cx} cy={cy} r={4} strokeWidth={2} stroke="var(--chart-surface)" fill="var(--series-1)" />} activeDot={{ r: 5 }}
            label={({ x, y, value }) => <text x={x} y={y - 10} textAnchor="middle" fontSize={11} fill="var(--chart-axis)" stroke="var(--chart-surface)" strokeWidth={3} paintOrder="stroke">{value.toFixed(1)}</text>} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
