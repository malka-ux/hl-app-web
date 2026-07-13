import { ReactNode } from 'react'

interface StatsCardProps {
  label: string
  value: string
  icon?: ReactNode
  color?: 'default' | 'warning' | 'success' | 'info' | 'danger'
}

const colorMap = {
  default: { accent: '#4a8cff', bg: 'rgba(74,140,255,0.08)' },
  warning: { accent: '#f1c40f', bg: 'rgba(241,196,15,0.1)' },
  success: { accent: '#2ecc71', bg: 'rgba(46,204,113,0.1)' },
  info: { accent: '#4a8cff', bg: 'rgba(74,140,255,0.08)' },
  danger: { accent: '#e74c3c', bg: 'rgba(231,76,60,0.1)' },
}

export default function StatsCard({ label, value, icon, color = 'default' }: StatsCardProps) {
  const c = colorMap[color]
  return (
    <div className="card card-clickable p-4" style={{borderLeft: `3px solid ${c.accent}`}}>
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider mb-1.5" style={{color:'var(--text-dim)'}}>
        <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{background: c.bg, color: c.accent}}>
          {icon}
        </div>
        {label}
      </div>
      <div className="text-2xl font-extrabold tracking-tight" style={{color: c.accent}}>
        {value}
      </div>
    </div>
  )
}
