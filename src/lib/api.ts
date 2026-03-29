import type {
  AvailablePeriods,
  ContratoDetalle,
  ContratoListItem,
  EscuelaRiesgo,
  IppResponse,
  IntendentePeriodo,
  Metadata,
  MunicipioKpis,
  MunicipioListItem,
  MunicipioResumen,
  PcpResponse,
  RankingRow,
  SaldoAcumulado,
  Trazabilidad,
} from '../types'

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ??
  'https://mefin-test.reaccion.org.py/api'

async function requestJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { Accept: 'application/json' },
  })

  if (!response.ok) {
    throw new Error(`Error ${response.status} al consultar ${path}`)
  }

  return (await response.json()) as T
}

export const api = {
  getAvailablePeriods: () =>
    requestJson<AvailablePeriods>('/ranking-foco/metadata/available-periods'),
  getMetadata: () => requestJson<Metadata>('/ranking-foco/metadata'),
  getMunicipios: () => requestJson<MunicipioListItem[]>('/ranking-foco/municipios'),
  getRankingLatest: () => requestJson<RankingRow[]>('/ranking-foco/ranking/latest'),
  getRankingByYear: (year: number) =>
    requestJson<RankingRow[]>(`/ranking-foco/ranking?anio=${year}`),
  getMunicipioResumen: (municipioId: number, year: number) =>
    requestJson<MunicipioResumen>(
      `/ranking-foco/municipios/${municipioId}/resumen?anio=${year}`,
    ),
  getMunicipioKpis: (municipioId: number, year: number) =>
    requestJson<MunicipioKpis>(
      `/ranking-foco/municipios/${municipioId}/kpis?anio=${year}`,
    ),
  getMunicipioPcp: (municipioId: number, year: number) =>
    requestJson<PcpResponse>(`/ranking-foco/municipios/${municipioId}/pcp?anio=${year}`),
  getMunicipioIpp: (municipioId: number, year: number) =>
    requestJson<IppResponse>(`/ranking-foco/municipios/${municipioId}/ipp?anio=${year}`),
  getMunicipioSaldos: (municipioId: number) =>
    requestJson<SaldoAcumulado>(
      `/ranking-foco/municipios/${municipioId}/saldos-acumulados`,
    ),
  getMunicipioTrazabilidad: (municipioId: number) =>
    requestJson<Trazabilidad>(
      `/ranking-foco/municipios/${municipioId}/trazabilidad`,
    ),
  getEscuelasRiesgo: (municipioId: number, year: number) =>
    requestJson<EscuelaRiesgo[]>(
      `/ranking-foco/municipios/${municipioId}/escuelas-riesgo?anio=${year}`,
    ),
  getMunicipioIntendentes: (municipioId: number) =>
    requestJson<IntendentePeriodo[]>(
      `/ranking-foco/municipios/${municipioId}/intendentes`,
    ),
  getContratos: (municipioId: number, year: number) =>
    requestJson<ContratoListItem[]>(
      `/ranking-foco/municipios/${municipioId}/contratos?anio=${year}`,
    ),
  getContratoDetalle: (municipioId: number, contractId: string) =>
    requestJson<ContratoDetalle>(
      `/ranking-foco/municipios/${municipioId}/contratos/${contractId}`,
    ),
}
