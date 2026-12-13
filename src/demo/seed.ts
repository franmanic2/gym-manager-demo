/**
 * Datos ficticios para la demo.
 *
 * Todo lo que hay aquí es inventado: nombres, teléfonos (formato `000 000 0xx`)
 * y firmas. Las fechas se calculan en relación a "hoy" cada vez que se genera
 * el seed, para que la demo siempre parezca actual.
 */
import type { Cliente } from '@/domains/clients/services/clientService'
import { formatLocalDate } from '@/core/utils/date'

const NOMBRES = [
  'Lucía', 'Mateo', 'Valeria', 'Sebastián', 'Camila', 'Diego', 'Sofía', 'Andrés',
  'Daniela', 'Gabriel', 'Isabella', 'Nicolás', 'Mariana', 'Joaquín', 'Fernanda', 'Tomás',
  'Renata', 'Emilio', 'Paula', 'Rodrigo', 'Antonella', 'Martín', 'Ximena', 'Bruno',
  'Alejandra', 'Iván', 'Natalia', 'Gonzalo', 'Carla', 'Esteban', 'Mía', 'Héctor',
  'Florencia', 'Ricardo', 'Julieta', 'Óscar', 'Abril', 'Leonardo', 'Daniel', 'Elena',
  'Pablo', 'Rocío'
]

const APELLIDOS = [
  'Quispe Arana', 'Salinas Vega', 'Mendoza Ríos', 'Paredes Luna', 'Torres Ibáñez',
  'Castañeda Ruiz', 'Navarro Soto', 'Villanueva Cruz', 'Espinoza Lara', 'Cárdenas Molina',
  'Rojas Benavides', 'Aguilar Campos', 'Huamán Ortega', 'Delgado Pino', 'Zapata Medina',
  'Chávez Rivera', 'Montoya Silva', 'Valdivia Ramos', 'Figueroa León', 'Palacios Núñez',
  'Ibarra Calderón', 'Peña Gallardo', 'Ventura Rosales', 'Salazar Prado', 'Córdova Bustos'
]

/** PRNG determinista (mulberry32) para que el seed sea estable entre recargas del mismo día. */
function createRandom(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Firma ficticia: un trazo SVG aleatorio codificado como data URL. */
function fakeSignature(rand: () => number): string {
  let d = `M 20 ${60 + rand() * 20}`
  let x = 20
  for (let i = 0; i < 7; i++) {
    x += 30 + rand() * 25
    const cy = 20 + rand() * 80
    const y = 45 + rand() * 40
    d += ` Q ${x - 20} ${cy} ${x} ${y}`
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="130" viewBox="0 0 400 130"><path d="${d}" fill="none" stroke="#111827" stroke-width="3" stroke-linecap="round"/></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

function addDays(base: Date, days: number): Date {
  const d = new Date(base)
  d.setDate(d.getDate() + days)
  return d
}

function addMonths(base: Date, months: number): Date {
  const d = new Date(base)
  d.setMonth(d.getMonth() + months)
  return d
}

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

const PRECIO_MENSUAL = { diaria: 70, interdiaria: 50 } as const
const EXTRA_TRAINER = 30

function calcularPrecio(tipo: Cliente['tipoSuscripcion'], trainer: Cliente['tipoAsesoramiento'], meses: number): number {
  const base = PRECIO_MENSUAL[tipo] + (trainer === 'con_trainer' ? EXTRA_TRAINER : 0)
  const descuento = meses >= 6 ? 0.85 : meses >= 3 ? 0.9 : 1
  return Math.round(base * meses * descuento)
}

/**
 * Cada perfil define cuándo ingresó el cliente y cuánto dura su plan, para
 * cubrir todos los estados que muestra la app.
 */
type Perfil =
  | { kind: 'hoy' }
  | { kind: 'activo'; diasAtras: number; meses: number }
  | { kind: 'por_vencer'; venceEnDias: number; meses: number }
  | { kind: 'vencido'; vencioHaceDias: number; meses: number }
  | { kind: 'pausado'; diasAtras: number; meses: number; pausaHaceDias: number; diasPausa: number }

function buildPerfiles(): Perfil[] {
  return [
    // Nuevos hoy
    { kind: 'hoy' }, { kind: 'hoy' }, { kind: 'hoy' },
    // Activos repartidos en los últimos 6 meses (alimentan el gráfico de ingresos)
    { kind: 'activo', diasAtras: 1, meses: 1 },
    { kind: 'activo', diasAtras: 2, meses: 1 },
    { kind: 'activo', diasAtras: 4, meses: 3 },
    { kind: 'activo', diasAtras: 6, meses: 1 },
    { kind: 'activo', diasAtras: 9, meses: 1 },
    { kind: 'activo', diasAtras: 12, meses: 6 },
    { kind: 'activo', diasAtras: 15, meses: 1 },
    { kind: 'activo', diasAtras: 18, meses: 3 },
    { kind: 'activo', diasAtras: 21, meses: 1 },
    { kind: 'activo', diasAtras: 30, meses: 3 },
    { kind: 'activo', diasAtras: 35, meses: 2 },
    { kind: 'activo', diasAtras: 41, meses: 3 },
    { kind: 'activo', diasAtras: 47, meses: 6 },
    { kind: 'activo', diasAtras: 55, meses: 3 },
    { kind: 'activo', diasAtras: 62, meses: 6 },
    { kind: 'activo', diasAtras: 70, meses: 3 },
    { kind: 'activo', diasAtras: 78, meses: 6 },
    { kind: 'activo', diasAtras: 95, meses: 6 },
    { kind: 'activo', diasAtras: 104, meses: 12 },
    { kind: 'activo', diasAtras: 118, meses: 6 },
    { kind: 'activo', diasAtras: 130, meses: 6 },
    { kind: 'activo', diasAtras: 142, meses: 12 },
    { kind: 'activo', diasAtras: 150, meses: 6 },
    { kind: 'activo', diasAtras: 160, meses: 12 },
    // Próximos a vencer (0–5 días)
    { kind: 'por_vencer', venceEnDias: 0, meses: 1 },
    { kind: 'por_vencer', venceEnDias: 1, meses: 1 },
    { kind: 'por_vencer', venceEnDias: 3, meses: 2 },
    { kind: 'por_vencer', venceEnDias: 4, meses: 1 },
    { kind: 'por_vencer', venceEnDias: 5, meses: 3 },
    // Vencidos recientes (la app los elimina a los 3 días de vencer)
    { kind: 'vencido', vencioHaceDias: 1, meses: 1 },
    { kind: 'vencido', vencioHaceDias: 2, meses: 1 },
    // Suscripciones congeladas
    { kind: 'pausado', diasAtras: 20, meses: 1, pausaHaceDias: 2, diasPausa: 7 },
    { kind: 'pausado', diasAtras: 40, meses: 2, pausaHaceDias: 5, diasPausa: 14 }
  ]
}

export function generateSeedClients(today: Date = new Date()): Cliente[] {
  const hoy = new Date(today)
  hoy.setHours(0, 0, 0, 0)
  const rand = createRandom(20240101)
  const pick = <T>(arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)] as T

  return buildPerfiles().map((perfil, i) => {
    let ingreso: Date
    let meses: number

    switch (perfil.kind) {
      case 'hoy':
        ingreso = hoy
        meses = pick([1, 1, 3])
        break
      case 'activo':
        ingreso = addDays(hoy, -perfil.diasAtras)
        meses = perfil.meses
        break
      case 'por_vencer':
        meses = perfil.meses
        ingreso = addMonths(addDays(hoy, perfil.venceEnDias), -meses)
        break
      case 'vencido':
        meses = perfil.meses
        ingreso = addMonths(addDays(hoy, -perfil.vencioHaceDias), -meses)
        break
      case 'pausado':
        ingreso = addDays(hoy, -perfil.diasAtras)
        meses = perfil.meses
        break
    }

    const tipoSuscripcion: Cliente['tipoSuscripcion'] = rand() < 0.45 ? 'diaria' : 'interdiaria'
    const tipoAsesoramiento: Cliente['tipoAsesoramiento'] = rand() < 0.4 ? 'con_trainer' : 'sin_trainer'
    const hora = `${pad(6 + Math.floor(rand() * 15))}:${pad(Math.floor(rand() * 60))}`
    const conFirma = rand() < 0.75
    const fechaIngreso = formatLocalDate(ingreso)

    const cliente: Cliente = {
      id: `demo-${String(i + 1).padStart(3, '0')}`,
      nombres: NOMBRES[i % NOMBRES.length] as string,
      apellidos: pick(APELLIDOS),
      celular: `000 000 0${pad(i + 1)}`,
      precio: calcularPrecio(tipoSuscripcion, tipoAsesoramiento, meses),
      duracionMeses: meses,
      tipoSuscripcion,
      tipoAsesoramiento,
      peso: tipoAsesoramiento === 'con_trainer' ? 55 + Math.floor(rand() * 40) : null,
      fechaIngreso,
      estado: 'activo',
      ultimaHoraActividad: hora,
      esRenovacion: perfil.kind !== 'hoy' && rand() < 0.3,
      esFiado: rand() < 0.12
    }

    if (conFirma) {
      cliente.firmaDigital = fakeSignature(rand)
      cliente.fechaHoraFirma = `${ingreso.toLocaleDateString('es-ES')}, ${hora}:00`
    }

    if (perfil.kind === 'pausado') {
      cliente.isPausado = true
      cliente.fechaPausa = formatLocalDate(addDays(hoy, -perfil.pausaHaceDias))
      cliente.diasDeseadosPausa = perfil.diasPausa
    }

    return cliente
  })
}
