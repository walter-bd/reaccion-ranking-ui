export type AvailablePeriods = {
  anioMin: number
  anioMax: number
  rankingYears: number[]
  pcpYears: number[]
  ippYears: number[]
  riesgoYears: number[]
}

export type MunicipioListItem = {
  municipioId: number
  nombre: string
  departamento: string
  slug: string
  publicScope: boolean
  latestPublishedYear: number
}

export type RankingRow = {
  rankPosition: number
  municipioId: number
  nombre: string
  departamento: string
  slug: string
  anio?: number
  puntajeIpp?: number
  puntajePcp?: number
  ippAniosConDato?: number
  pcpAniosConDato?: number
  lastUpdated: string
}

export type MunicipioResumen = {
  municipioId: number
  nombre: string
  departamento: string
  slug: string
  anio: number
  rankPosition: number
  escuelasRiesgo: number
  montoEstimado2026Gs: number | null
  saldoAcumuladoGs: number | null
  trazabilidadPct: number | null
  confidenceRate: number | null
  intendenteActual?: string
  intendentePartido?: string
  intendenteTipoMandato?: string
  intendenteNota?: string
  lastUpdated: string
}

export type IntendentePeriodo = {
  municipioId: number
  municipioNombre: string
  intendenteId: number
  nombreCompleto: string
  partido?: string
  tipoMandato?: string
  anioInicio: number
  anioFin: number
  periodoRaw: string
  nota?: string
  esActual?: boolean
  lastUpdated: string
}

export type MunicipioKpis = {
  municipioId: number
  nombre: string
  slug: string
  anio: number
  escuelasRiesgo: number
  montoEstimado2026Gs: number | null
  hasTransferencias: boolean
  hasContracts: boolean
  readyForIpp: boolean
  readyForPcp: boolean
  readyForPublication: boolean
  lastUpdated: string
}

export type PcpArea = {
  sourcePriorityYear: number
  areaId: number
  areaCodigo: string
  areaNombre: string
  nLista: number
  nTop5: number
  nTop10: number
  nCubiertosTop5: number
  nCubiertosTop10: number
  pctTop5: number
  pctTop10: number
  puntajePcpArea: number
  usedProxy: boolean
}

export type PcpResponse = {
  municipioId: number
  nombre: string
  slug: string
  anio: number
  puntajePcp?: number
  nAreasConDato?: number
  usedProxy?: boolean
  lastUpdated: string
  areas: PcpArea[]
}

export type IppResponse = {
  municipioId: number
  nombre: string
  slug: string
  anio: number
  ippNumerador?: number
  totalFonacideFonaeGs?: number
  puntajeIpp?: number
  totalContratosEdu?: number
  contratosSinMontoOMatch?: number
  contributingRows?: number
  lastUpdated: string
}

export type SaldoAcumulado = {
  municipioId: number
  nombre: string
  slug: string
  periodoInicio: number
  periodoFin: number
  transferenciasAcumuladasGs: number
  ejecutadoContractualGs: number
  saldoAcumuladoGs: number
  confidenceRate: number
  lastUpdated: string
}

export type Trazabilidad = {
  municipioId: number
  nombre: string
  slug: string
  periodoInicio: number
  periodoFin: number
  transferenciasAcumuladasGs: number
  inversionEducativaObservadaGs: number
  brechaTrazabilidadGs: number
  trazabilidadPct: number
  confidenceRate: number
  lastUpdated: string
}

export type EscuelaRiesgo = {
  municipioId: number
  anio: number
  establecimientoId: number
  codigoEstablecimiento: string
  nombreEstablecimiento: string
  areaCodigo: string
  areaNombre: string
  motivoRequerimiento: string
  tipoIntervencion: string
  observacion?: string
  lastUpdated: string
}

export type ContratoListItem = {
  contratoId: number
  contractIdDncp: string
  anioPrio: number
  anioFirmaContrato: number
  estadoContratoNormalizado: string
  validForMetrics: boolean
  categoriaCodigo: string
  requiresManualReview: boolean
  matchStatus: string
  beneficiaryCount: number
  matchedEstablecimientosCount: number
  linkContrato?: string | null
  linkPbc?: string | null
  linkDncpAward?: string | null
  lastUpdated: string
}

export type BeneficiarioDetalle = {
  beneficiarioId: number
  matchStatus: string
  establecimientoId?: number
  nombreEstablecimiento?: string
  areas: {
    areaCodigo?: string
    areaNombre?: string
    montoAreaGs?: number | null
  }[]
}

export type ContratoDetalle = {
  contratoId: number
  contractIdDncp: string
  municipioId: number
  municipioNombre: string
  anioPrio: number
  anioFirmaContrato: number
  estadoContratoNormalizado: string
  validForMetrics: boolean
  categoriaCodigo: string
  requiresManualReview: boolean
  linkContrato?: string | null
  linkPbc?: string | null
  linkDncpAward?: string | null
  lastUpdated: string
  beneficiarios: BeneficiarioDetalle[]
}

export type Metadata = {
  metricRunId: number
  metricType: string
  formulaVersion: string
  lastUpdated: string
  lastSourceLoadedAt: string
  publicMunicipios: number
  publicKpiRows: number
}
