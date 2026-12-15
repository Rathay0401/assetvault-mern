import {
  ResponsiveContainer, PieChart, Pie, Cell,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend
} from 'recharts'

const statusColors = {
  Available: '#10b981',
  Allocated: '#3b82f6',
  Maintenance: '#f59e0b',
  Retired: '#64748b',
}

const conditionColors = {
  New: '#10b981',
  Good: '#3b82f6',
  Fair: '#f59e0b',
  Poor: '#f97316',
  Damaged: '#ef4444',
}

function toChartData(values = {}) {
  return Object.entries(values).map(([name, value]) => ({
    name,
    value: Number(value) || 0,
  }))
}

function ChartCard({ title, subtitle, children }) {
  return (
    <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      <div className="mt-5 h-72 min-w-0">
        {children}
      </div>
    </section>
  )
}

function EmptyChart() {
  return (
    <div className="flex h-full items-center justify-center text-sm text-slate-400">
      No asset data available
    </div>
  )
}

export default function DashboardCharts({ stats }) {
  const statuses = toChartData(stats.byStatus)
  const categories = toChartData(stats.byCategory)
  const conditions = toChartData(stats.byCondition)
  const hasAssets = stats.totalAssets > 0

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <ChartCard title="Asset Status" subtitle="Distribution across lifecycle stages">
        {hasAssets ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statuses}
                dataKey="value"
                nameKey="name"
                innerRadius={60}
                outerRadius={95}
                paddingAngle={2}
              >
                {statuses.map((entry) => (
                  <Cell key={entry.name} fill={statusColors[entry.name] || '#94a3b8'} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        ) : <EmptyChart />}
      </ChartCard>

      <ChartCard title="Asset Categories" subtitle="Inventory grouped by equipment type">
        {hasAssets ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categories} layout="vertical" margin={{ left: 15, right: 15 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" allowDecimals={false} />
              <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="value" name="Assets" fill="#6366f1" radius={[0, 5, 5, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : <EmptyChart />}
      </ChartCard>

      <div className="xl:col-span-2">
        <ChartCard title="Asset Condition" subtitle="Physical condition of registered assets">
          {hasAssets ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={conditions}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" name="Assets" radius={[6, 6, 0, 0]} maxBarSize={65}>
                  {conditions.map((entry) => (
                    <Cell key={entry.name} fill={conditionColors[entry.name] || '#94a3b8'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </ChartCard>
      </div>
    </div>
  )
}
