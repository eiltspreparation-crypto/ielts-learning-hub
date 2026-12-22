import { useState } from 'react'
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { ArrowRight, Table2, BarChart3 } from 'lucide-react'

const BASE = import.meta.env.BASE_URL
const COLORS = ['var(--series-1)', 'var(--series-2)', 'var(--series-3)', 'var(--series-4)', 'var(--series-5)']
const legendText = (v) => <span className="text-slate-700 dark:text-slate-200">{v}</span>
const AXIS = { fill: 'var(--chart-axis)', fontSize: 12 }

function ChartTooltip({ active, payload, label, unit }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-900">
      {label != null && <p className="mb-1 font-semibold">{label}</p>}
      {payload.map((p) => (
        <p key={p.name} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color ?? p.payload?.fill }} />
          <span className="text-slate-500 dark:text-slate-400">{p.name}</span>
          <span className="ml-auto pl-3 font-semibold">{p.value}{unit}</span>
        </p>
      ))}
    </div>
  )
}

/** Tabel data — tampilan alternatif yang dapat dibaca tanpa warna. */
function DataTable({ head, rows, caption }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-max text-left text-sm">
        {caption && <caption className="mb-2 text-left text-sm font-semibold">{caption}</caption>}
        <thead>
          <tr className="border-b-2 border-slate-200 dark:border-slate-700">
            {head.map((h, i) => <th key={i} className={`px-3 py-2 font-semibold ${i ? 'text-right' : ''}`}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]} className="border-b border-slate-100 dark:border-slate-800">
              {r.map((c, i) => <td key={i} className={`px-3 py-2 ${i ? 'text-right tabular-nums' : 'font-medium'}`}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function tableOf(v) {
  if (v.table) return v.table
  if (v.kind === 'line' || v.kind === 'bar') {
    return { head: [v.xKey === 'year' ? 'Year' : '', ...v.series.map((s) => `${s}${v.unit === '%' ? ' (%)' : ''}`)], rows: v.data.map((d) => [d[v.xKey], ...v.series.map((s) => d[s])]) }
  }
  if (v.kind === 'pie') return { head: ['', ...v.charts.map((c) => `${c.label} (%)`)], rows: v.categories.map((c, i) => [c, ...v.charts.map((ch) => ch.values[i])]) }
  return null
}

function LineVisual({ v }) {
  const last = v.data[v.data.length - 1]
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={v.data} margin={{ top: 8, right: 96, left: -8, bottom: 0 }}>
        <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
        <XAxis dataKey={v.xKey} tick={AXIS} axisLine={false} tickLine={false} />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} unit={v.unit} width={52} />
        <Tooltip content={<ChartTooltip unit={v.unit} />} cursor={{ stroke: 'var(--chart-axis)', strokeDasharray: '3 3' }} />
        <Legend iconType="circle" itemSorter={null} wrapperStyle={{ fontSize: 12 }} formatter={legendText} />
        {v.series.map((s, i) => (
          <Line key={s} dataKey={s} name={s} stroke={COLORS[i]} strokeWidth={2} isAnimationActive={false}
            dot={{ r: 4, strokeWidth: 2, stroke: 'var(--chart-surface)', fill: COLORS[i] }} activeDot={{ r: 5 }}
            label={({ x, y, index }) => index === v.data.length - 1
              ? <text x={x + 8} y={y + 4} fontSize={11} fill="var(--chart-axis)">{s} {last[s]}{v.unit}</text>
              : null} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  )
}

function BarVisual({ v }) {
  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={v.data} margin={{ top: 16, right: 8, left: -8, bottom: 0 }} barGap={2} barCategoryGap="22%">
        <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
        <XAxis dataKey={v.xKey} tick={{ ...AXIS, fontSize: 11 }} axisLine={false} tickLine={false} interval={0} />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} width={44} />
        <Tooltip content={<ChartTooltip unit={v.unit} />} cursor={{ fill: 'var(--chart-grid)', opacity: 0.5 }} />
        <Legend iconType="circle" itemSorter={null} wrapperStyle={{ fontSize: 12 }} formatter={legendText} />
        {v.series.map((s, i) => (
          <Bar key={s} dataKey={s} name={s} fill={COLORS[i]} radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false}
            label={{ position: 'top', fontSize: 11, fill: 'var(--chart-axis)' }} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  )
}

function PieVisual({ v }) {
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        {v.charts.map((c) => {
          const data = v.categories.map((name, i) => ({ name, value: c.values[i], fill: COLORS[i] }))
          return (
            <figure key={c.label} className="text-center">
              <figcaption className="text-sm font-semibold">{c.label}</figcaption>
              {c.note && <p className="text-xs text-slate-500 dark:text-slate-400">{c.note}</p>}
              <ResponsiveContainer width="100%" height={230}>
                <PieChart>
                  <Pie data={data} dataKey="value" nameKey="name" innerRadius={40} outerRadius={68} stroke="var(--chart-surface)" strokeWidth={2}
                    isAnimationActive={false} startAngle={90} endAngle={-270} labelLine={false}
                    label={({ cx, cy, midAngle, outerRadius, value }) => {
                      const r = outerRadius + 14
                      const x = cx + r * Math.cos((-midAngle * Math.PI) / 180)
                      const y = cy + r * Math.sin((-midAngle * Math.PI) / 180)
                      return <text x={x} y={y} textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={12} fontWeight={600} fill="var(--chart-axis)">{value}%</text>
                    }}>
                    {data.map((d) => <Cell key={d.name} fill={d.fill} />)}
                  </Pie>
                  <Tooltip content={<ChartTooltip unit="%" />} />
                </PieChart>
              </ResponsiveContainer>
            </figure>
          )
        })}
      </div>
      <ul className="mt-1 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
        {v.categories.map((c, i) => (
          <li key={c} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i] }} />{c}</li>
        ))}
      </ul>
    </div>
  )
}

function ProcessVisual({ v }) {
  return (
    <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
      {v.steps.map((s, i) => (
        <li key={s.title} className="relative flex items-start gap-3 rounded-xl border border-brand-100 bg-brand-50/60 p-3 dark:border-slate-700 dark:bg-slate-800/50">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-600 text-xs font-bold text-white">{i + 1}</span>
          <div>
            <p className="text-sm font-semibold">{s.title}</p>
            <p className="text-xs text-slate-600 dark:text-slate-300">{s.detail}</p>
          </div>
          {i < v.steps.length - 1 && <ArrowRight size={14} className="absolute -right-2 top-1/2 hidden -translate-y-1/2 text-brand-500 lg:block" aria-hidden />}
        </li>
      ))}
    </ol>
  )
}

function MapVisual({ v }) {
  return (
    <div className="grid gap-4">
      {v.images.map((img) => (
        <figure key={img.src}>
          <a href={`${BASE}${img.src}`} target="_blank" rel="noreferrer" title="Buka ukuran penuh"><img src={`${BASE}${img.src}`} alt={img.alt} className="w-full rounded-xl border border-slate-200 bg-white dark:border-slate-700" loading="lazy" /></a>
          {img.label && <figcaption className="mt-1 text-center text-sm font-semibold">{img.label}</figcaption>}
        </figure>
      ))}
    </div>
  )
}

/** Visual Task 1 Academic: grafik garis, batang, pie, tabel, proses, peta, atau gambar (dengan data tabel opsional). */
export default function WritingVisual({ visual: v }) {
  const [asTable, setAsTable] = useState(false)
  const table = tableOf(v)
  return (
    <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-sm font-semibold">{v.title}</p>
        {table && (
          <button type="button" className="btn-ghost px-2 py-1 text-xs" onClick={() => setAsTable((t) => !t)} aria-pressed={asTable}>
            {asTable ? <><BarChart3 size={14} /> Gambar</> : <><Table2 size={14} /> Tabel data</>}
          </button>
        )}
      </div>
      {asTable && table ? <DataTable {...table} /> : (
        <>
          {v.kind === 'line' && <div role="img" aria-label={`Grafik garis: ${v.title}`}><LineVisual v={v} /></div>}
          {v.kind === 'bar' && <div role="img" aria-label={`Grafik batang: ${v.title}`}><BarVisual v={v} /></div>}
          {v.kind === 'pie' && <PieVisual v={v} />}
          {v.kind === 'table' && <DataTable head={v.head} rows={v.rows} />}
          {v.kind === 'process' && <ProcessVisual v={v} />}
          {(v.kind === 'map' || v.kind === 'image') && <MapVisual v={v} />}
        </>
      )}
    </div>
  )
}
