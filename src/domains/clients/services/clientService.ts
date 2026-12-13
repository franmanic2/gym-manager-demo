import { readClients, writeClients, subscribe, generateId } from '@/demo/storage'
import { parseLocalDate, formatLocalDate } from '@/core/utils/date'

export interface Cliente {
  id: string;
  nombres: string;
  apellidos: string;
  celular?: string;
  precio: number;
  duracionMeses: number;
  tipoSuscripcion: 'diaria' | 'interdiaria';
  tipoAsesoramiento: 'con_trainer' | 'sin_trainer';
  peso: number | null;
  fechaIngreso: string;
  estado: 'activo' | 'inactivo';
  firmaDigital?: string;
  fechaHoraFirma?: string;
  ultimaHoraActividad?: string;
  esRenovacion?: boolean;
  esFiado?: boolean;
  isPausado?: boolean;
  fechaPausa?: string;
  diasDeseadosPausa?: number;
}

/** Misma firma que el `Unsubscribe` de Firestore, para no tocar las vistas. */
export type Unsubscribe = () => void

function normalizePeso<T extends { tipoAsesoramiento?: Cliente['tipoAsesoramiento']; peso?: number | null }>(data: T): T {
  if (data.tipoAsesoramiento === 'sin_trainer') {
    return { ...data, peso: null }
  }
  return data
}

function processSnapshotClients(allClients: Cliente[]): Cliente[] {
  const validClients: Cliente[] = []
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  for (const c of allClients) {
    if (!c.fechaIngreso) {
      validClients.push(c)
      continue
    }

    if (c.isPausado && c.fechaPausa && c.diasDeseadosPausa) {
      const pDate = parseLocalDate(c.fechaPausa)

      const daysSincePause = Math.floor((today.getTime() - pDate.getTime()) / (1000 * 3600 * 24))
      if (daysSincePause >= c.diasDeseadosPausa) {
         const fi = parseLocalDate(c.fechaIngreso)
         fi.setDate(fi.getDate() + c.diasDeseadosPausa)
         c.fechaIngreso = formatLocalDate(fi)
         c.isPausado = false

         clientService.updateClient(c.id, {
           fechaIngreso: c.fechaIngreso,
           isPausado: false,
           fechaPausa: '',
           diasDeseadosPausa: 0
         }).catch(err => console.error(err))
      }
    }

    const end = parseLocalDate(c.fechaIngreso)
    // Agregamos el mes de duración (por defecto 1 si falla)
    end.setMonth(end.getMonth() + (c.duracionMeses || 1))

    let daysPassedSinceExpiration = Math.ceil((today.getTime() - end.getTime()) / (1000 * 3600 * 24))

    if (c.isPausado && c.fechaPausa) {
      const pDT = parseLocalDate(c.fechaPausa)
      const daysSincePause2 = Math.floor((today.getTime() - pDT.getTime()) / (1000 * 3600 * 24))
      daysPassedSinceExpiration -= daysSincePause2
    }

    // Si han pasado MÁS de 2 días desde su fecha de expiración
    if (daysPassedSinceExpiration > 2 && !c.isPausado) {
       // Se elimina de la base de datos de manera silente
       // 'clientService.deleteClient' es capturado con catch para evitar frenar la carga si falla
       clientService.deleteClient(c.id).catch(err => console.error(`Error auto-deleting client ${c.id}:`, err))
    } else {
       validClients.push(c)
    }
  }

  return validClients
}

// Versión demo: misma API pública que la implementación con Firestore,
// pero los datos se guardan en localStorage (ver src/demo/storage.ts).
export const clientService = {
  subscribeClients(callback: (clients: Cliente[]) => void): Unsubscribe {
    return subscribe((allClients) => {
      callback(processSnapshotClients(allClients))
    })
  },

  async getClient(id: string): Promise<Cliente> {
    const client = readClients().find(c => c.id === id)
    if (!client) throw new Error('Client not found')
    return client
  },

  async createClient(client: Omit<Cliente, 'id' | 'estado'>): Promise<Cliente> {
    const newClient = {
      ...normalizePeso(client),
      id: generateId(),
      estado: 'activo'
    } as Cliente
    writeClients([...readClients(), JSON.parse(JSON.stringify(newClient)) as Cliente])
    return newClient
  },

  async updateClient(id: string, updates: Partial<Cliente>): Promise<Cliente> {
    const clients = readClients()
    const index = clients.findIndex(c => c.id === id)
    if (index === -1) throw new Error('Client not found')
    const { id: _ignored, ...rest } = normalizePeso(updates)
    const updated = JSON.parse(JSON.stringify({ ...clients[index], ...rest })) as Cliente
    clients[index] = updated
    writeClients(clients)
    return this.getClient(id)
  },

  async deleteClient(id: string): Promise<void> {
    writeClients(readClients().filter(c => c.id !== id))
  }
}
