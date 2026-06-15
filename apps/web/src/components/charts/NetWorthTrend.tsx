import type { NetWorthSnapshot } from '@fintrack/types'
import { formatCompact } from '@fintrack/utils'
import dayjs from 'dayjs'
import { useCallback, useRef, useState } from 'react'

interface NetWorthTrendProps {
  data: NetWorthSnapshot[]
}

const W = 800
const H = 220
const PAD = { top: 20, right: 16, bottom: 44, left: 72 }

function scaleX(i: number, total: number) {
  return PAD.left + (i / Math.max(total - 1, 1)) * (W - PAD.left - PAD.right)
}

function scaleY(val: number, min: number, max: number) {
  const range = max - min || 1
  return PAD.top + (1 - (val - min) / range) * (H - PAD.top - PAD.bottom)
}

export function NetWorthTrend({ data }: NetWorthTrendProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [tooltip, setTooltip] = useState<{ x: number; y: number; idx: number } | null>(null)

  const values = data.map((d) => d.netWorth)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const pad = (max - min) * 0.08
  const minVal = min - pad
  const maxVal = max + pad

  const points = data.map((_, i) => ({
    x: scaleX(i, data.length),
    y: scaleY(data[i].netWorth, minVal, maxVal),
  }))

  const linePath = points.length === 0 ? '' : points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
  const areaPath = points.length === 0 ? '' : [
    `M ${points[0].x.toFixed(1)} ${(H - PAD.bottom).toFixed(1)}`,
    ...points.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`),
    `L ${points[points.length - 1].x.toFixed(1)} ${(H - PAD.bottom).toFixed(1)}`,
    'Z',
  ].join(' ')

  // Y-axis gridlines (4 lines)
  const gridLines = Array.from({ length: 4 }, (_, i) => {
    const val = minVal + (i / 3) * (maxVal - minVal)
    const y = scaleY(val, minVal, maxVal)
    return { y, val }
  })

  // X-axis labels (start, mid, end)
  const xLabels = data.length > 1
    ? [
        { i: 0 },
        { i: Math.floor(data.length / 2) },
        { i: data.length - 1 },
      ]
    : [{ i: 0 }]

  const handleMouseMove = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current || data.length === 0) return
    const rect = svgRef.current.getBoundingClientRect()
    const svgX = ((e.clientX - rect.left) / rect.width) * W
    const innerW = W - PAD.left - PAD.right
    const frac = Math.max(0, Math.min(1, (svgX - PAD.left) / innerW))
    const idx = Math.round(frac * (data.length - 1))
    setTooltip({ x: points[idx].x, y: points[idx].y, idx })
  }, [data.length, points])

  if (data.length === 0) {
    return (
      <div style={{ height: H, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-ink-faint)', fontSize: '0.875rem' }}>
        No history yet — add a snapshot to see trends.
      </div>
    )
  }

  return (
    <div style={{ position: 'relative' }}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid meet"
        style={{ width: '100%', height: 'auto', overflow: 'visible', cursor: 'crosshair' }}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTooltip(null)}
      >
        <defs>
          <linearGradient id="emerald-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-emerald)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--color-emerald)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        {gridLines.map(({ y, val }, i) => (
          <g key={i}>
            <line
              x1={PAD.left} y1={y.toFixed(1)}
              x2={W - PAD.right} y2={y.toFixed(1)}
              stroke="var(--color-paper-3)" strokeWidth="1"
            />
            <text
              x={PAD.left - 8} y={y.toFixed(1)}
              textAnchor="end" dominantBaseline="middle"
              style={{ fontSize: 10, fill: 'var(--color-ink-faint)', fontFamily: 'var(--font-mono)' }}
            >
              {formatCompact(val)}
            </text>
          </g>
        ))}

        {/* Area */}
        <path d={areaPath} fill="url(#emerald-grad)" />

        {/* Line */}
        <path d={linePath} fill="none" stroke="var(--color-emerald)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />

        {/* X-axis labels */}
        {xLabels.map(({ i }) => (
          <text
            key={i}
            x={points[i].x.toFixed(1)} y={H - 8}
            textAnchor={i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle'}
            style={{ fontSize: 10, fill: 'var(--color-ink-faint)', fontFamily: 'var(--font-mono)' }}
          >
            {dayjs(data[i].snapshotDate).format('MMM D')}
          </text>
        ))}

        {/* Tooltip cursor */}
        {tooltip && (
          <g>
            <line
              x1={tooltip.x.toFixed(1)} y1={PAD.top}
              x2={tooltip.x.toFixed(1)} y2={H - PAD.bottom}
              stroke="var(--color-brass)" strokeWidth="1" strokeDasharray="3,3"
            />
            <circle cx={tooltip.x.toFixed(1)} cy={tooltip.y.toFixed(1)} r="4"
              fill="white" stroke="var(--color-emerald)" strokeWidth="2" />
          </g>
        )}
      </svg>

      {/* Floating tooltip */}
      {tooltip && (
        <div style={{
          position: 'absolute',
          top: Math.max(0, tooltip.y / (H) * 100) + '%',
          left: Math.min(tooltip.x / W * 100, 75) + '%',
          transform: 'translate(8px, -50%)',
          background: 'var(--color-ink)',
          color: 'white',
          padding: '0.375rem 0.625rem',
          borderRadius: '0.375rem',
          fontSize: '0.75rem',
          pointerEvents: 'none',
          whiteSpace: 'nowrap',
          fontFamily: 'var(--font-mono)',
        }}>
          <div style={{ opacity: 0.6, marginBottom: 2 }}>
            {dayjs(data[tooltip.idx].snapshotDate).format('MMM D, YYYY')}
          </div>
          <div style={{ fontWeight: 500 }}>
            {formatCompact(data[tooltip.idx].netWorth)}
          </div>
        </div>
      )}
    </div>
  )
}
