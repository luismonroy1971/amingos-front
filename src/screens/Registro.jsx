import { useMemo, useState } from 'react'
import { createAmigo, fetchPersonaByDni } from '../api'
import { parseDdMmYyyyToIso, isoToDdMmYyyy, toIsoDate } from '../date'

const DOCUMENTOS = [
  { value: '01', label: 'DNI' },
  { value: '04', label: 'CE - Carnet de Extranjería' },
]

function normalizeNombre(value) {
  return String(value || '').trim().replace(/\s+/g, ' ')
}

function pickFechaNacimientoFromApi(data) {
  const fecha1 = data?.fecha_nacimiento
  const fecha2 = data?.api?.fec_nacimiento
  return parseDdMmYyyyToIso(fecha1) || parseDdMmYyyyToIso(fecha2) || null
}

function pickNombreFromApi(data) {
  const direct = data?.nombre || data?.nombre_completo
  if (direct) return normalizeNombre(direct)

  const nombres = data?.nombres || data?.api?.nombres
  const apPaterno = data?.ap_paterno || data?.api?.apell_pat
  const apMaterno = data?.ap_materno || data?.api?.apell_mat

  const composed = [nombres, apPaterno, apMaterno].filter(Boolean).join(' ')
  return normalizeNombre(composed)
}

function pickSexoFromApi(data) {
  const raw = String(data?.sexo || data?.api?.sexo || '').trim()
  if (!raw) return ''
  const up = raw.toUpperCase()
  if (up === 'M' || up === 'MASCULINO') return 'M'
  if (up === 'F' || up === 'FEMENINO') return 'F'
  return ''
}

export default function Registro({ onGoCumpleanos, onToast }) {
  const [tipoDocumento, setTipoDocumento] = useState('01')
  const [numeroDocumento, setNumeroDocumento] = useState('')

  const [nombreCompleto, setNombreCompleto] = useState('')
  const [nombreBloqueado, setNombreBloqueado] = useState(false)

  const [fechaIso, setFechaIso] = useState('')
  const [fechaBloqueada, setFechaBloqueada] = useState(false)

  const [sexo, setSexo] = useState('')

  const [dia, setDia] = useState('')
  const [mes, setMes] = useState('')
  const [anioOculto, setAnioOculto] = useState('')

  const [celular, setCelular] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [email, setEmail] = useState('')

  const [loadingPersona, setLoadingPersona] = useState(false)
  const [saving, setSaving] = useState(false)

  const fechaDdMmYyyy = useMemo(() => isoToDdMmYyyy(fechaIso), [fechaIso])

  function resetAutofillLocks() {
    setNombreBloqueado(false)
    setFechaBloqueada(false)
  }

  async function buscarDni() {
    if (tipoDocumento !== '01') return
    const dni = numeroDocumento.trim()
    if (!/^\d{8}$/.test(dni)) {
      onToast?.({ type: 'error', title: 'DNI inválido', message: 'Debe tener 8 dígitos' })
      return
    }

    setLoadingPersona(true)
    try {
      const data = await fetchPersonaByDni(dni)
      if (!data || typeof data !== 'object') {
        throw new Error('Respuesta inválida del servidor')
      }
      const nombre = pickNombreFromApi(data)
      const fecha = pickFechaNacimientoFromApi(data)
      const sexoApi = pickSexoFromApi(data)

      if (nombre) {
        setNombreCompleto(nombre)
        setNombreBloqueado(true)
      } else {
        setNombreBloqueado(false)
      }

      if (fecha) {
        setFechaIso(fecha)
        setFechaBloqueada(true)
      } else {
        setFechaIso('')
        setFechaBloqueada(false)
      }

      if (sexoApi) {
        setSexo(sexoApi)
      }

      const filled = Boolean(nombre || fecha || sexoApi)
      if (filled) {
        onToast?.({ type: 'success', title: 'Datos encontrados', message: 'Se autocompletaron los campos disponibles' })
      } else {
        onToast?.({ type: 'error', title: 'No se encontraron datos', message: 'Verifica el número y la conexión al backend' })
      }
    } catch (e) {
      resetAutofillLocks()
      onToast?.({ type: 'error', title: 'No se pudo consultar', message: e.message })
    } finally {
      setLoadingPersona(false)
    }
  }

  function onChangeTipoDocumento(next) {
    setTipoDocumento(next)
    setNumeroDocumento('')
    setNombreCompleto('')
    setFechaIso('')
    setSexo('')
    setDia('')
    setMes('')
    setAnioOculto('')
    resetAutofillLocks()
  }

  function buildFechaNacimientoIso() {
    if (fechaIso) return fechaIso
    const iso = toIsoDate({ year: anioOculto, month: mes, day: dia })
    return iso
  }

  async function onGuardar(e) {
    e.preventDefault()
    const numero = numeroDocumento.trim()
    const nombre = normalizeNombre(nombreCompleto)
    const fechaNacimiento = buildFechaNacimientoIso()

    if (!numero) {
      onToast?.({ type: 'error', title: 'Falta el documento', message: 'Ingresa el número de documento' })
      return
    }
    if (tipoDocumento === '01' && !/^\d{8}$/.test(numero)) {
      onToast?.({ type: 'error', title: 'DNI inválido', message: 'Debe tener 8 dígitos' })
      return
    }
    if (!nombre) {
      onToast?.({ type: 'error', title: 'Falta el nombre', message: 'Ingresa el nombre completo' })
      return
    }
    if (!fechaNacimiento) {
      onToast?.({ type: 'error', title: 'Falta la fecha', message: 'Completa día, mes y año' })
      return
    }

    setSaving(true)
    try {
      await createAmigo({
        tipo_documento: tipoDocumento,
        numero_documento: numero,
        nombre_completo: nombre,
        fecha_nacimiento: fechaNacimiento,
        sexo: sexo || null,
        celular: celular.trim() || null,
        whatsapp: whatsapp.trim() || null,
        email: email.trim() || null,
      })

      onToast?.({ type: 'success', title: 'Guardado', message: 'Amigo registrado correctamente' })
      setNumeroDocumento('')
      setNombreCompleto('')
      setFechaIso('')
      setSexo('')
      setDia('')
      setMes('')
      setAnioOculto('')
      setCelular('')
      setWhatsapp('')
      setEmail('')
      resetAutofillLocks()
    } catch (e2) {
      const details = e2?.errors ? Object.values(e2.errors).flat().join(' ') : ''
      onToast?.({ type: 'error', title: 'No se pudo guardar', message: details || e2.message })
    } finally {
      setSaving(false)
    }
  }

  const nombreDisabled = tipoDocumento === '01' && nombreBloqueado
  const fechaDisabled = tipoDocumento === '01' && fechaBloqueada

  return (
    <div className="page">
      <div className="topbar">
        <div>
          <div className="title">Registro de Amigos</div>
          <div className="subtitle">Completa los datos obligatorios y guarda en la base de datos</div>
        </div>
        <div className="topbar__actions">
          <button className="btn btn--ghost" type="button" onClick={onGoCumpleanos}>
            Revisar Cumpleaños
          </button>
        </div>
      </div>

      <form className="card card--form" onSubmit={onGuardar}>
        <div className="grid">
          <label className="field">
            <div className="field__label">Tipo de Documento *</div>
            <select className="input" value={tipoDocumento} onChange={(e) => onChangeTipoDocumento(e.target.value)}>
              {DOCUMENTOS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <div className="field__label">Número de Documento *</div>
            <div className="field__row">
              <input
                className="input"
                inputMode="numeric"
                value={numeroDocumento}
                onChange={(e) => setNumeroDocumento(e.target.value.replace(/[^\d]/g, ''))}
                onBlur={buscarDni}
                placeholder={tipoDocumento === '01' ? '8 dígitos' : 'Número'}
              />
              <button className="btn btn--primary" type="button" onClick={buscarDni} disabled={loadingPersona || tipoDocumento !== '01'}>
                {loadingPersona ? 'Buscando…' : 'Buscar'}
              </button>
            </div>
          </label>

          <label className={`field ${nombreDisabled ? 'field--disabled' : ''}`}>
            <div className="field__label">Nombre Completo *</div>
            <input
              className="input"
              value={nombreCompleto}
              onChange={(e) => setNombreCompleto(e.target.value)}
              disabled={nombreDisabled}
              placeholder={tipoDocumento === '01' ? 'Se autocompleta con DNI' : 'Ingresa el nombre'}
            />
          </label>

          <div className={`field ${fechaDisabled ? 'field--disabled' : ''}`}>
            <div className="field__label">Fecha de Nacimiento *</div>
            {fechaIso ? (
              <input className="input" value={fechaDdMmYyyy} disabled />
            ) : (
              <div className="field__row">
                <select className="input" value={dia} onChange={(e) => setDia(e.target.value)} disabled={fechaDisabled}>
                  <option value="">Día</option>
                  {Array.from({ length: 31 }).map((_, idx) => {
                    const v = String(idx + 1)
                    return (
                      <option key={v} value={v}>
                        {v.padStart(2, '0')}
                      </option>
                    )
                  })}
                </select>
                <select className="input" value={mes} onChange={(e) => setMes(e.target.value)} disabled={fechaDisabled}>
                  <option value="">Mes</option>
                  {Array.from({ length: 12 }).map((_, idx) => {
                    const v = String(idx + 1)
                    return (
                      <option key={v} value={v}>
                        {v.padStart(2, '0')}
                      </option>
                    )
                  })}
                </select>
                <input
                  className="input"
                  type="text"
                  inputMode="numeric"
                  value={anioOculto}
                  onChange={(e) => setAnioOculto(e.target.value.replace(/[^\d]/g, '').slice(0, 4))}
                  disabled={fechaDisabled}
                  placeholder="Año"
                />
              </div>
            )}
            <div className="hint">El año solo se muestra durante el registro.</div>
          </div>

          <label className="field">
            <div className="field__label">Sexo</div>
            <select className="input" value={sexo} onChange={(e) => setSexo(e.target.value)}>
              <option value="">—</option>
              <option value="M">Masculino</option>
              <option value="F">Femenino</option>
            </select>
          </label>

          <label className="field">
            <div className="field__label">Celular</div>
            <input className="input" inputMode="tel" value={celular} onChange={(e) => setCelular(e.target.value)} placeholder="+51…" />
          </label>

          <label className="field">
            <div className="field__label">WhatsApp</div>
            <input className="input" inputMode="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="+51…" />
          </label>

          <label className="field">
            <div className="field__label">Email</div>
            <input className="input" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="correo@dominio.com" />
          </label>
        </div>

        <div className="footer">
          <button className="btn btn--primary" type="submit" disabled={saving}>
            {saving ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </form>
    </div>
  )
}
