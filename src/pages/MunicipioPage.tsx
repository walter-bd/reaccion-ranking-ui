import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { YearTabs } from '../components/YearTabs'
import { api } from '../lib/api'
import {
  formatDate,
  formatGsCompact,
  formatNumber,
  formatPercent,
  getCoverageLabel,
  getTone,
} from '../lib/format'
import type {
  AvailablePeriods,
  ContratoDetalle,
  ContratoListItem,
  EscuelaRiesgo,
  IppResponse,
  IntendentePeriodo,
  MunicipioKpis,
  MunicipioListItem,
  MunicipioResumen,
  PcpResponse,
  SaldoAcumulado,
  Trazabilidad,
} from '../types'

type DetailState = {
  resumen: MunicipioResumen
  kpis: MunicipioKpis
  pcp: PcpResponse
  ipp: IppResponse
  saldos: SaldoAcumulado
  trazabilidad: Trazabilidad
  riesgos: EscuelaRiesgo[]
  intendentes: IntendentePeriodo[]
  intendentesUnavailable: boolean
  contratos: ContratoListItem[]
  pcpYear: number
  ippYear: number
  riskYear: number
}

export function MunicipioPage() {
  const { slug } = useParams<{ slug: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedYearParam = searchParams.get('anio')

  const [municipios, setMunicipios] = useState<MunicipioListItem[]>([])
  const [availablePeriods, setAvailablePeriods] = useState<AvailablePeriods | null>(null)
  const [detailState, setDetailState] = useState<DetailState | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [contractDetails, setContractDetails] = useState<Record<string, ContratoDetalle | undefined>>({})
  const [contractLoading, setContractLoading] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function loadStatic() {
      try {
        const [municipiosResponse, periodsResponse] = await Promise.all([
          api.getMunicipios(),
          api.getAvailablePeriods(),
        ])

        if (cancelled) {
          return
        }

        setMunicipios(municipiosResponse)
        setAvailablePeriods(periodsResponse)

        if (!selectedYearParam) {
          const targetMunicipio = municipiosResponse.find((item) => item.slug === slug)
          if (targetMunicipio) {
            setSearchParams({ anio: String(targetMunicipio.latestPublishedYear) }, { replace: true })
          }
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'No se pudo inicializar la ficha municipal.',
          )
        }
      }
    }

    void loadStatic()

    return () => {
      cancelled = true
    }
  }, [selectedYearParam, setSearchParams, slug])

  const municipio = useMemo(
    () => municipios.find((item) => item.slug === slug),
    [municipios, slug],
  )

  const selectedYear = useMemo(() => {
    const parsedYear = selectedYearParam ? Number(selectedYearParam) : undefined
    const sanitizedYear = parsedYear && Number.isFinite(parsedYear) ? parsedYear : undefined

    if (!municipio) {
      return sanitizedYear
    }

    return sanitizedYear ?? municipio.latestPublishedYear
  }, [municipio, selectedYearParam])

  useEffect(() => {
    if (!municipio || !availablePeriods || !selectedYear) {
      return
    }

    let cancelled = false
    setIsLoading(true)
    setError(null)

    const municipioId = municipio.municipioId
    const currentYear = selectedYear
    const pcpYear = availablePeriods.pcpYears.includes(selectedYear)
      ? selectedYear
      : availablePeriods.pcpYears[availablePeriods.pcpYears.length - 1]
    const ippYear = availablePeriods.ippYears.includes(selectedYear)
      ? selectedYear
      : availablePeriods.ippYears[availablePeriods.ippYears.length - 1]
    const riskYear = availablePeriods.riesgoYears.includes(selectedYear)
      ? selectedYear
      : availablePeriods.riesgoYears[availablePeriods.riesgoYears.length - 1]

    async function loadDetail() {
      try {
        const [resumen, kpis, pcp, ipp, saldos, trazabilidad, riesgos, intendentesResult, contratos] =
          await Promise.all([
            api.getMunicipioResumen(municipioId, currentYear),
            api.getMunicipioKpis(municipioId, currentYear),
            api.getMunicipioPcp(municipioId, pcpYear),
            api.getMunicipioIpp(municipioId, ippYear),
            api.getMunicipioSaldos(municipioId),
            api.getMunicipioTrazabilidad(municipioId),
            api.getEscuelasRiesgo(municipioId, riskYear),
            api
              .getMunicipioIntendentes(municipioId)
              .then((intendentes) => ({ intendentes, failed: false }))
              .catch(() => ({ intendentes: [], failed: true })),
            api.getContratos(municipioId, currentYear),
          ])

        if (!cancelled) {
          setDetailState({
            resumen,
            kpis,
            pcp,
            ipp,
            saldos,
            trazabilidad,
            riesgos,
            intendentes: intendentesResult.intendentes,
            intendentesUnavailable: intendentesResult.failed,
            contratos,
            pcpYear,
            ippYear,
            riskYear,
          })
          setContractDetails({})
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'No se pudo cargar la ficha municipal.',
          )
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    void loadDetail()

    return () => {
      cancelled = true
    }
  }, [availablePeriods, municipio, selectedYear])

  const yearOptions = useMemo(() => {
    if (!availablePeriods) {
      return []
    }

    return [...availablePeriods.rankingYears]
      .sort((a, b) => b - a)
      .map((year) => ({ key: String(year), label: String(year) }))
  }, [availablePeriods])

  async function handleContractDetail(contractId: string) {
    if (!municipio || contractDetails[contractId]) {
      return
    }

    try {
      setContractLoading(contractId)
      const detail = await api.getContratoDetalle(municipio.municipioId, contractId)
      setContractDetails((current) => ({ ...current, [contractId]: detail }))
    } catch (detailError) {
      setContractDetails((current) => ({ ...current, [contractId]: undefined }))
      setError(
        detailError instanceof Error
          ? detailError.message
          : 'No se pudo cargar el detalle del contrato.',
      )
    } finally {
      setContractLoading(null)
    }
  }

  if (!slug) {
    return <div className="error-state">Municipio inválido.</div>
  }

  if (error) {
    return <div className="error-state">{error}</div>
  }

  if (!isLoading && municipios.length > 0 && !municipio) {
    return <div className="error-state">No encontramos ese municipio dentro del ranking público.</div>
  }

  if (!municipio || !availablePeriods || !selectedYear || isLoading || !detailState) {
    return <div className="loading-state">Cargando ficha municipal...</div>
  }

  const {
    resumen,
    kpis,
    pcp,
    ipp,
    saldos,
    trazabilidad,
    riesgos,
    intendentes,
    intendentesUnavailable,
    contratos,
    pcpYear,
    ippYear,
    riskYear,
  } = detailState

  const pcpTone = getTone(pcp.puntajePcp)
  const manualReviewCount = contratos.filter((item) => item.requiresManualReview).length
  const periodoSeleccionado = intendentes.find(
    (item) => selectedYear >= item.anioInicio && selectedYear <= item.anioFin,
  )
  const intendenciaEncabezado = periodoSeleccionado ?? {
    nombreCompleto: resumen.intendenteActual,
    partido: resumen.intendentePartido,
    tipoMandato: resumen.intendenteTipoMandato,
    nota: resumen.intendenteNota,
  }

  return (
    <>
      <section className="hero">
        <div className="hero__eyebrow">
          <Link to="/">← Volver al ranking</Link>
        </div>
        <h1 className="hero__title">
          {resumen.nombre}
          <span>{resumen.departamento}</span>
        </h1>
        <p className="hero__copy">
          Ficha básica para validar la edición {selectedYear}. Cuando una métrica todavía no
          existe para ese año, el panel muestra el último cálculo disponible sin esconder el
          período real.
        </p>
        <div className="hero__meta">
          <span className="pill">Año en vista: {selectedYear}</span>
          <span className="pill">Última actualización {formatDate(resumen.lastUpdated)}</span>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <div>
            <h2 className="section__title">Cambiar de edición</h2>
            <p className="section__copy">Útil para comparar el panel 2026 con métricas históricas.</p>
          </div>
          <YearTabs
            options={yearOptions}
            value={String(selectedYear)}
            onChange={(value) => setSearchParams({ anio: value })}
          />
        </div>

        <div className="summary-head panel">
          <div className="summary-head__top">
            <div>
              <h2 className="summary-head__title">{resumen.nombre}</h2>
              <div className="summary-head__meta">
                {intendenciaEncabezado.nombreCompleto ? (
                  <>
                    <strong>Intendencia del período {selectedYear}:</strong>{' '}
                    {intendenciaEncabezado.nombreCompleto}
                    {intendenciaEncabezado.partido ? ` · ${intendenciaEncabezado.partido}` : ''}
                    {intendenciaEncabezado.tipoMandato
                      ? ` · ${intendenciaEncabezado.tipoMandato}`
                      : ''}
                    <br />
                  </>
                ) : null}
                {intendenciaEncabezado.nota ? (
                  <span className="summary-head__note">{intendenciaEncabezado.nota}</span>
                ) : (
                  'Sin nota adicional'
                )}
              </div>
            </div>

            <div className="summary-head__rank">
              <div className="summary-head__rank-label">Posición {selectedYear}</div>
              <span className="summary-head__rank-value">#{resumen.rankPosition}</span>
            </div>
          </div>

          <div className="summary-head__chips">
            <span className={`chip chip--${pcpTone}`}>{getCoverageLabel(pcp.puntajePcp)}</span>
            <span className="chip chip--blue">
              PCP {pcpYear}: {formatPercent(pcp.puntajePcp, 1)}
            </span>
            <span className="chip chip--slate">
              IPP {ippYear}:{' '}
              {ipp.puntajeIpp !== undefined ? formatNumber(ipp.puntajeIpp, 1) : 'Sin cálculo'}
            </span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="card-grid card-grid--metrics">
          <article className="metric-card panel">
            <div className="metric-card__label">Proyección FONAE 2026</div>
            <div className="metric-card__value">{formatGsCompact(resumen.montoEstimado2026Gs)}</div>
            <p className="metric-card__support">Estimación anual publicada para obras escolares.</p>
          </article>

          <article className="metric-card panel">
            <div className="metric-card__label">Escuelas en riesgo {riskYear}</div>
            <div className="metric-card__value">{formatNumber(resumen.escuelasRiesgo)}</div>
            <p className="metric-card__support">Filas priorizadas con motivo de peligro de derrumbe.</p>
          </article>

          <article className="metric-card panel">
            <div className="metric-card__label">Saldo acumulado {saldos.periodoInicio}-{saldos.periodoFin}</div>
            <div className="metric-card__value">{formatGsCompact(saldos.saldoAcumuladoGs)}</div>
            <p className="metric-card__support">
              Transferido menos ejecutado contractual observado.
            </p>
          </article>

          <article className="metric-card panel">
            <div className="metric-card__label">Trazabilidad observada</div>
            <div className="metric-card__value">{formatPercent(trazabilidad.trazabilidadPct, 1)}</div>
            <p className="metric-card__support">
              Brecha observada: {formatGsCompact(trazabilidad.brechaTrazabilidadGs)}
            </p>
          </article>
        </div>
      </section>

      <section className="section">
        <div className="card-grid card-grid--content">
          <div className="card-grid">
            <article className="info-card panel">
              <h3>Estado operativo</h3>
              <div className="status-grid">
                <div className="status-tile">
                  <div className="status-tile__label">Publicación</div>
                  <div className="status-tile__value">
                    {kpis.readyForPublication ? 'Lista para publicar' : 'Aún no'}
                  </div>
                  <div className="status-tile__support">
                    Transferencias: {kpis.hasTransferencias ? 'sí' : 'no'} · Contratos:{' '}
                    {kpis.hasContracts ? 'sí' : 'no'}
                  </div>
                </div>
                <div className="status-tile">
                  <div className="status-tile__label">Cálculo</div>
                  <div className="status-tile__value">
                    PCP {kpis.readyForPcp ? 'ok' : 'pendiente'} · IPP {kpis.readyForIpp ? 'ok' : 'pendiente'}
                  </div>
                  <div className="status-tile__support">
                    Último panel refrescado {formatDate(kpis.lastUpdated)}
                  </div>
                </div>
              </div>
            </article>

            <article className="detail-card panel">
              <h3>PCP {pcpYear}</h3>
              {pcp.areas.length > 0 ? (
                pcp.areas.map((area) => (
                  <div className="detail-card__row" key={area.areaCodigo}>
                    <div>
                      <div>{area.areaNombre}</div>
                      <div className="detail-card__key">
                        Top 5 cubiertos: {area.nCubiertosTop5}/{area.nTop5}
                      </div>
                    </div>
                    <div className="detail-card__value">
                      {formatPercent(area.puntajePcpArea, 1)}
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">No hay cálculo PCP publicado para este corte.</div>
              )}
            </article>
          </div>

          <div className="card-grid">
            <article className="detail-card panel">
              <h3>IPP {ippYear}</h3>
              {ipp.puntajeIpp !== undefined ? (
                <>
                  <div className="detail-card__row">
                    <span className="detail-card__key">Puntaje</span>
                    <span className="detail-card__value">{formatNumber(ipp.puntajeIpp, 2)}</span>
                  </div>
                  <div className="detail-card__row">
                    <span className="detail-card__key">Contratos educativos</span>
                    <span className="detail-card__value">{formatNumber(ipp.totalContratosEdu)}</span>
                  </div>
                  <div className="detail-card__row">
                    <span className="detail-card__key">Filas contribuyentes</span>
                    <span className="detail-card__value">{formatNumber(ipp.contributingRows)}</span>
                  </div>
                  <div className="detail-card__row">
                    <span className="detail-card__key">Denominador</span>
                    <span className="detail-card__value">
                      {formatGsCompact(ipp.totalFonacideFonaeGs)}
                    </span>
                  </div>
                </>
              ) : (
                <div className="empty-state">No hay cálculo IPP publicado para este corte.</div>
              )}
            </article>

            <article className="detail-card panel">
              <h3>Lectura rápida</h3>
              <div className="detail-card__row">
                <span className="detail-card__key">Confianza documental</span>
                <span className="detail-card__value">{formatPercent(resumen.confidenceRate, 0)}</span>
              </div>
              <div className="detail-card__row">
                <span className="detail-card__key">Transferencias acumuladas</span>
                <span className="detail-card__value">
                  {formatGsCompact(trazabilidad.transferenciasAcumuladasGs)}
                </span>
              </div>
              <div className="detail-card__row">
                <span className="detail-card__key">Inversión observada</span>
                <span className="detail-card__value">
                  {formatGsCompact(trazabilidad.inversionEducativaObservadaGs)}
                </span>
              </div>
              <div className="detail-card__row">
                <span className="detail-card__key">Contratos a revisión manual</span>
                <span className="detail-card__value">{manualReviewCount}</span>
              </div>
            </article>

            <article className="detail-card panel">
              <h3>Historial de intendentes</h3>
              {intendentes.length > 0 ? (
                <div className="timeline">
                  {intendentes.map((item) => {
                    const cubreAnio = selectedYear >= item.anioInicio && selectedYear <= item.anioFin
                    const timelineClass = [
                      'timeline__item',
                      cubreAnio ? 'timeline__item--selected' : '',
                      item.esActual ? 'timeline__item--current' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')

                    return (
                      <div className={timelineClass} key={`${item.intendenteId}-${item.periodoRaw}`}>
                        <div className="timeline__period">{item.periodoRaw}</div>
                        <div className="timeline__body">
                          <div className="timeline__title">{item.nombreCompleto}</div>
                          <div className="timeline__meta">
                            {item.partido ? item.partido : 'Partido no informado'}
                            {item.tipoMandato ? ` · ${item.tipoMandato}` : ''}
                          </div>
                          {item.nota ? <div className="timeline__note">{item.nota}</div> : null}
                          <div className="timeline__chips">
                            {cubreAnio ? <span className="chip chip--blue">Año en vista</span> : null}
                            {item.esActual ? <span className="chip chip--green">Actual</span> : null}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : intendentesUnavailable ? (
                <div className="empty-state">
                  No se pudo cargar el historial de intendentes. El resto de la ficha sigue disponible.
                </div>
              ) : (
                <div className="empty-state">No hay historial de intendentes cargado para este municipio.</div>
              )}
            </article>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <div>
            <h2 className="section__title">Escuelas en riesgo</h2>
            <p className="section__copy">
              Se listan las filas marcadas con peligro de derrumbe para {riskYear}.
            </p>
          </div>
        </div>

        {riesgos.length > 0 ? (
          <div className="risk-list">
            {riesgos.slice(0, 10).map((riesgo) => (
              <article className="risk-item panel" key={`${riesgo.establecimientoId}-${riesgo.areaCodigo}`}>
                <h3 className="risk-item__title">{riesgo.nombreEstablecimiento}</h3>
                <div className="risk-item__meta">
                  <span className="chip chip--red">{riesgo.areaNombre}</span>
                  <span className="chip chip--slate">Cod. {riesgo.codigoEstablecimiento}</span>
                  <span className="chip chip--amber">{riesgo.tipoIntervencion}</span>
                </div>
                <p className="risk-item__copy">
                  {riesgo.motivoRequerimiento}
                  {riesgo.observacion ? ` · ${riesgo.observacion}` : ''}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            No hay escuelas en riesgo publicadas para el corte seleccionado.
          </div>
        )}
      </section>

      <section className="section">
        <div className="section__head">
          <div>
            <h2 className="section__title">Contratos del año {selectedYear}</h2>
            <p className="section__copy">
              Lista resumida para probar match status, revisión manual y detalle contractual.
            </p>
          </div>
        </div>

        {contratos.length > 0 ? (
          <div className="contract-list">
            {contratos.map((contrato) => {
              const detail = contractDetails[contrato.contractIdDncp]

              return (
                <article className="contract-item panel" key={contrato.contractIdDncp}>
                  <h3 className="contract-item__title">{contrato.contractIdDncp}</h3>
                  <div className="contract-item__meta">
                    <span className="chip chip--blue">{contrato.estadoContratoNormalizado}</span>
                    <span className="chip chip--slate">
                      match: {contrato.matchStatus || 'sin dato'}
                    </span>
                    <span className="chip chip--amber">
                      beneficiarios: {contrato.beneficiaryCount}
                    </span>
                    {contrato.requiresManualReview ? (
                      <span className="chip chip--red">revisión manual</span>
                    ) : null}
                  </div>

                  <div className="contract-item__actions">
                    <button
                      className="contract-item__button"
                      onClick={() => handleContractDetail(contrato.contractIdDncp)}
                      type="button"
                    >
                      {contractLoading === contrato.contractIdDncp ? 'Cargando...' : 'Ver detalle'}
                    </button>
                    {contrato.linkContrato ? (
                      <a
                        className="link-button"
                        href={contrato.linkContrato}
                        rel="noreferrer"
                        target="_blank"
                      >
                        Contrato
                      </a>
                    ) : null}
                    {contrato.linkPbc ? (
                      <a className="link-button" href={contrato.linkPbc} rel="noreferrer" target="_blank">
                        PBC
                      </a>
                    ) : null}
                    {contrato.linkDncpAward ? (
                      <a
                        className="link-button"
                        href={contrato.linkDncpAward}
                        rel="noreferrer"
                        target="_blank"
                      >
                        DNCP
                      </a>
                    ) : null}
                  </div>

                  {detail ? (
                    <div className="contract-item__detail">
                      <strong>Beneficiarios registrados:</strong>
                      {detail.beneficiarios.length > 0 ? (
                        <ul>
                          {detail.beneficiarios.map((beneficiario) => (
                            <li key={beneficiario.beneficiarioId}>
                              {beneficiario.nombreEstablecimiento ?? 'Sin establecimiento resuelto'} ·{' '}
                              {beneficiario.matchStatus}
                              {beneficiario.areas.length > 0
                                ? ` · ${beneficiario.areas
                                    .map((area) => area.areaNombre ?? area.areaCodigo ?? 'área sin resolver')
                                    .join(', ')}`
                                : ''}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="empty-state">Sin beneficiarios detallados en este contrato.</div>
                      )}
                    </div>
                  ) : null}
                </article>
              )
            })}
          </div>
        ) : (
          <div className="empty-state">No hay contratos listados para este municipio y año.</div>
        )}
      </section>
    </>
  )
}
