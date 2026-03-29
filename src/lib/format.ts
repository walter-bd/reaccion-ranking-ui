export function formatGs(value?: number | null): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return 'Sin dato'
  }

  return new Intl.NumberFormat('es-PY', {
    style: 'currency',
    currency: 'PYG',
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatGsCompact(value?: number | null): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return 'Sin dato'
  }

  const absolute = Math.abs(value)
  if (absolute >= 1_000_000_000) {
    return `Gs. ${(value / 1_000_000_000).toFixed(1)} mil M`
  }

  if (absolute >= 1_000_000) {
    return `Gs. ${(value / 1_000_000).toFixed(1)} M`
  }

  return formatGs(value)
}

export function formatPercent(value?: number | null, digits = 1): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return 'Sin dato'
  }

  return new Intl.NumberFormat('es-PY', {
    style: 'percent',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value)
}

export function formatNumber(value?: number | null, digits = 0): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return 'Sin dato'
  }

  return new Intl.NumberFormat('es-PY', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value)
}

export function formatDate(value?: string | null): string {
  if (!value) {
    return 'Sin dato'
  }

  return new Intl.DateTimeFormat('es-PY', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(new Date(value))
}

export function getCoverageLabel(score?: number): string {
  if (score === undefined || score === null) {
    return 'Ranking operativo'
  }

  if (score >= 0.15) {
    return 'Muy buena cobertura'
  }

  if (score >= 0.07) {
    return 'Buena cobertura'
  }

  if (score > 0) {
    return 'Cobertura parcial'
  }

  return 'Sin cobertura visible'
}

export function getTone(score?: number): 'green' | 'amber' | 'red' | 'slate' {
  if (score === undefined || score === null) {
    return 'slate'
  }

  if (score >= 0.15) {
    return 'green'
  }

  if (score >= 0.07) {
    return 'amber'
  }

  return 'red'
}

export function getProgressValue(score: number | undefined, rank: number, total: number): number {
  if (score !== undefined && score !== null) {
    return Math.max(4, Math.min(100, score * 100))
  }

  if (total <= 1) {
    return 50
  }

  const percentile = 1 - (rank - 1) / (total - 1)
  return 24 + percentile * 68
}
