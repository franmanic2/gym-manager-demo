/**
 * Persistencia local de la demo (reemplaza a Firestore).
 *
 * Los datos viven solo en el `localStorage` del navegador. Los suscriptores
 * reciben los cambios igual que con `onSnapshot`, incluso entre pestañas.
 */
import type { Cliente } from '@/domains/clients/services/clientService'
import { formatLocalDate } from '@/core/utils/date'
import { generateSeedClients } from './seed'

const STORAGE_KEY = 'gym-demo:clients'
const META_KEY = 'gym-demo:meta'
/** Si los datos del usuario tienen más de estos días, se regeneran para que la demo no "envejezca". */
const MAX_AGE_DAYS = 30

interface DemoMeta {
  seededAt: string
  modified: boolean
}

type Listener = (clients: Cliente[]) => void
const listeners = new Set<Listener>()

function readMeta(): DemoMeta | null {
  try {
    const raw = localStorage.getItem(META_KEY)
    return raw ? (JSON.parse(raw) as DemoMeta) : null
  } catch {
    return null
  }
}

function writeMeta(meta: DemoMeta) {
  localStorage.setItem(META_KEY, JSON.stringify(meta))
}

function seed(): Cliente[] {
  const clients = generateSeedClients()
  localStorage.setItem(STORAGE_KEY, JSON.stringify(clients))
  writeMeta({ seededAt: formatLocalDate(new Date()), modified: false })
  return clients
}

function isStale(meta: DemoMeta): boolean {
  const today = formatLocalDate(new Date())
  if (meta.seededAt === today) return false
  // Datos sin tocar: se regeneran cada día para que siempre parezcan actuales.
  if (!meta.modified) return true
  const ageDays = (Date.now() - new Date(meta.seededAt).getTime()) / 86_400_000
  return ageDays > MAX_AGE_DAYS
}

export function readClients(): Cliente[] {
  const meta = readMeta()
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw || !meta || isStale(meta)) return seed()
  try {
    return JSON.parse(raw) as Cliente[]
  } catch {
    return seed()
  }
}

export function writeClients(clients: Cliente[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(clients))
  const meta = readMeta()
  writeMeta({ seededAt: meta?.seededAt ?? formatLocalDate(new Date()), modified: true })
  notify()
}

function notify() {
  // Asíncrono, como Firestore: evita reentradas mientras se procesa un snapshot.
  queueMicrotask(() => {
    for (const listener of listeners) listener(readClients())
  })
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener)
  queueMicrotask(() => {
    if (listeners.has(listener)) listener(readClients())
  })
  return () => {
    listeners.delete(listener)
  }
}

export function generateId(): string {
  return `demo-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
}

/** Restablece los datos de ejemplo y notifica a todas las vistas abiertas. */
export function resetDemo() {
  seed()
  notify()
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) notify()
  })
}
