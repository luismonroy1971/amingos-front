import { useEffect, useMemo, useState } from 'react'
import { fetchAmigos } from '../api'

const MESES = [
  { value: '', label: 'Todos' },
  { value: 1, label: 'Enero' },
  { value: 2, label: 'Febrero' },
  { value: 3, label: 'Marzo' },
  { value: 4, label: 'Abril' },
  { value: 5, label: 'Mayo' },
  { value: 6, label: 'Junio' },
  { value: 7, label: 'Julio' },
  { value: 8, label: 'Agosto' },
  { value: 9, label: 'Septiembre' },
  { value: 10, label: 'Octubre' },
  { value: 11, label: 'Noviembre' },
  { value: 12, label: 'Diciembre' },
]

export default function Cumpleanos({ onGoRegistro, onToast }) {
  const [mes, setMes] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const perPage = 10

  const [loading, setLoading] = useState(false)
  const [data, setData] = useState([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 })

  const totalLabel = useMemo(() => `${meta.total || 0} amigos`, [meta.total])

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      try {
        const res = await fetchAmigos({ mes: mes || undefined, search: search || undefined, page, perPage })
        if (!active) return
        setData(res.data || [])
        setMeta(res.meta || { current_page: 1, last_page: 1, total: 0 })
      } catch (e) {
        if (!active) return
        onToast?.({ type: 'error', title: 'No se pudo cargar', message: e.message })
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [mes, search, page, onToast])

  function onChangeMes(next) {
    setMes(next)
    setPage(1)
  }

  function onChangeSearch(next) {
    setSearch(next)
    setPage(1)
  }

  return (
    <div className="page">
      <div className="topbar">
        <div>
          <div className="title">Listado de Cumpleaños</div>
          <div className="subtitle">Ordenado por proximidad al día actual • {totalLabel}</div>
        </div>
        <div className="topbar__actions">
          <button className="btn btn--ghost" type="button" onClick={onGoRegistro}>
            Volver a Registro
          </button>
        </div>
      </div>

      <div className="card card--filters">
        <div className="filters">
          <label className="field">
            <div className="field__label">Mes</div>
            <select className="input" value={mes} onChange={(e) => onChangeMes(e.target.value)}>
              {MESES.map((m) => (
                <option key={String(m.value)} value={String(m.value)}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <div className="field__label">Buscar por nombre</div>
            <input className="input" value={search} onChange={(e) => onChangeSearch(e.target.value)} placeholder="Escribe para filtrar…" />
          </label>
        </div>
      </div>

      {loading ? <div className="loading">Cargando…</div> : null}

      <div className="gridCards">
        {data.map((a) => (
          <div key={a.id} className="card card--amigo">
            <div className="amigo__header">
              <div className="amigo__name">{a.nombre_completo}</div>
              <div className="pill">
                <span className="pill__ddmm">{a.cumple_ddmm}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="pagination">
        <button className="btn btn--ghost" type="button" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
          Anterior
        </button>
        <div className="pagination__info">
          Página {meta.current_page} de {meta.last_page}
        </div>
        <button
          className="btn btn--ghost"
          type="button"
          disabled={page >= meta.last_page}
          onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
        >
          Siguiente
        </button>
      </div>
    </div>
  )
}
