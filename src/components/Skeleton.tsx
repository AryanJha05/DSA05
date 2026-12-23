import type { CSSProperties, ReactNode } from 'react'
import './skeleton.css'

type SkeletonProps = {
  width?: CSSProperties['width']
  height?: CSSProperties['height']
  radius?: CSSProperties['borderRadius']
  aspectRatio?: CSSProperties['aspectRatio']
  shape?: 'rectangle' | 'circle' | 'text'
  className?: string
}

export function Skeleton({
  width,
  height,
  radius,
  aspectRatio,
  shape = 'rectangle',
  className = '',
}: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={`sk-shape sk-${shape} ${className}`}
      style={{ width, height, borderRadius: radius, aspectRatio }}
    />
  )
}

export function SkeletonGroup({
  label,
  children,
  className = '',
}: {
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`sk-group ${className}`} data-skeleton={label}>
      <span className="sk-announcement" role="status">
        Loading {label}…
      </span>
      <div role="region" aria-label={label} aria-busy="true" className="sk-region">
        <div aria-hidden="true">{children}</div>
      </div>
    </div>
  )
}

export function SkeletonText({ widths = ['92%', '76%', '55%'] }: { widths?: string[] }) {
  return (
    <div className="sk-text-stack">
      {widths.map((width, i) => (
        <Skeleton key={i} shape="text" width={width} />
      ))}
    </div>
  )
}

export function SkeletonCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`card pad stack ${className}`}>{children}</div>
}

export function SkeletonCode({ lines = 10 }: { lines?: number }) {
  const widths = [48, 76, 64, 87, 41, 72, 55, 83]
  return (
    <div className="sk-code">
      {Array.from({ length: lines }, (_, i) => (
        <div className="sk-code-line" key={i}>
          <Skeleton width={18} height={10} />
          <Skeleton width={`${widths[i % widths.length]}%`} height={12} />
        </div>
      ))}
    </div>
  )
}

export function SkeletonChart({ count = 3 }: { count?: number }) {
  return (
    <div className="stack sk-chart">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="sk-chart-row">
          <div className="row space">
            <Skeleton width="34%" height={13} />
            <Skeleton width="15%" height={12} />
          </div>
          <Skeleton height={7} radius={8} />
        </div>
      ))}
    </div>
  )
}
