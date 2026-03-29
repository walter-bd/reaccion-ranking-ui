import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { YearTabs } from '../components/YearTabs'
import { api } from '../lib/api'
import {
  formatDate,
  formatNumber,
  formatPercent,
  getCoverageLabel,
  getProgressValue,
  getTone,
} from '../lib/format'
import type { AvailablePeriods, Metadata, MunicipioListItem, RankingRow } from '../types'

export function RankingPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const period = searchParams.get('period') ?? 'latest'

  const [availablePeriods, setAvailablePeriods] = useState<AvailablePeriods | null>(null)
  const [municipios, setMunicipios] = useState<MunicipioListItem[]>([])
  const [metadata, setMetadata] = useState<Metadata | null>(null)
  const [rows, setRows] = useState<RankingRow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function loadStatic() {
      try {
        const [periodsResponse, municipiosResponse, metadataResponse] = await Promise.all([
          api.getAvailablePeriods(),
          api.getMunicipios(),
          api.getMetadata(),
        ])

        if (cancelled) {
          return
        }

        setAvailablePeriods(periodsResponse)
        setMunicipios(municipiosResponse)
        setMetadata(metadataResponse)
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'No se pudieron cargar los metadatos del ranking.',
          )
        }
      }
    }

    void loadStatic()

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    setIsLoading(true)
    setError(null)

    async function loadRanking() {
      try {
        const ranking =
          period === 'latest' ? await api.getRankingLatest() : await api.getRankingByYear(Number(period))

        if (!cancelled) {
          setRows(ranking)
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'No se pudo cargar el ranking para el período seleccionado.',
          )
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    void loadRanking()

    return () => {
      cancelled = true
    }
  }, [period])

  const yearOptions = useMemo(() => {
    const base = [{ key: 'latest', label: 'Panorama general' }]
    if (!availablePeriods) {
      return base
    }

    const years = [...availablePeriods.rankingYears].sort((a, b) => b - a)
    return [...base, ...years.map((year) => ({ key: String(year), label: String(year) }))]
  }, [availablePeriods])

  const municipioYearMap = useMemo(
    () => new Map(municipios.map((municipio) => [municipio.municipioId, municipio.latestPublishedYear])),
    [municipios],
  )

  const headerCopy =
    period === 'latest'
      ? 'Promedio operativo sobre las ediciones disponibles. Sirve para validar el ranking general y navegar rápido al detalle municipal.'
      : `Vista puntual del año ${period}. Si una métrica no estaba publicada en ese período, la interfaz la deja explícitamente como pendiente.`

  return (
    <>
      <section className="hero">
        <div className="hero__eyebrow">Sandbox de prueba · FOCO</div>
        <h1 className="hero__title">
          Ranking municipal
          <span>de inversión educativa</span>
        </h1>
        <p className="hero__copy">
          Prototipo básico conectado a la API de test para revisar ranking, ficha municipal,
          escuelas en riesgo y contratos sin esperar al frontend final.
        </p>
        <div className="hero__meta">
          <span className="pill">{metadata?.publicMunicipios ?? '…'} municipios públicos</span>
          <span className="pill">
            Actualizado {metadata ? formatDate(metadata.lastUpdated) : 'cargando...'}
          </span>
          <span className="pill">Fórmula {metadata?.formulaVersion ?? '...'}</span>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <div>
            <h2 className="section__title">Probar el ranking por período</h2>
            <p className="section__copy">{headerCopy}</p>
          </div>
          <YearTabs
            options={yearOptions}
            value={period}
            onChange={(nextValue) => setSearchParams(nextValue === 'latest' ? {} : { period: nextValue })}
          />
        </div>

        {error ? (
          <div className="error-state">{error}</div>
        ) : isLoading ? (
          <div className="loading-state">Cargando ranking...</div>
        ) : (
          <div className="ranking-list">
            {rows.map((row, index) => {
              const tone = getTone(row.puntajePcp)
              const latestPublishedYear = municipioYearMap.get(row.municipioId) ?? 2026
              const targetYear = period === 'latest' ? latestPublishedYear : Number(period)

              return (
                <Link
                  key={`${row.municipioId}-${row.anio ?? 'latest'}`}
                  className="ranking-card panel"
                  to={`/municipio/${row.slug}?anio=${targetYear}`}
                >
                  <div className="ranking-card__rank">#{row.rankPosition ?? index + 1}</div>

                  <div>
                    <h3 className="ranking-card__name">{row.nombre}</h3>
                    <div className="ranking-card__subtitle">{row.departamento}</div>
                    <div className="ranking-card__labels">
                      <span className={`chip chip--${tone}`}>{getCoverageLabel(row.puntajePcp)}</span>
                      {row.puntajePcp !== undefined && row.puntajePcp !== null ? (
                        <span className="chip chip--blue">PCP {formatPercent(row.puntajePcp, 1)}</span>
                      ) : (
                        <span className="chip chip--slate">Sin PCP publicado</span>
                      )}
                      {row.puntajeIpp !== undefined && row.puntajeIpp !== null ? (
                        <span className="chip chip--slate">IPP {formatNumber(row.puntajeIpp, 1)}</span>
                      ) : null}
                    </div>
                  </div>

                  <div className={`ranking-card__score tone-${tone}`}>
                    <div className="ranking-card__score-label">
                      {row.puntajePcp !== undefined && row.puntajePcp !== null
                        ? 'Cobertura observada'
                        : 'Vista operativa'}
                    </div>
                    <div className="ranking-card__score-number">
                      {row.puntajePcp !== undefined && row.puntajePcp !== null
                        ? formatPercent(row.puntajePcp, 1)
                        : `#${row.rankPosition}`}
                    </div>
                    <div className="progress" aria-hidden="true">
                      <div
                        className={`progress__fill tone-${tone}`}
                        style={{
                          width: `${getProgressValue(row.puntajePcp, row.rankPosition, rows.length)}%`,
                        }}
                      />
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </section>
    </>
  )
}
