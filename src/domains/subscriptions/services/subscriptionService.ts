import { clientService, type Cliente, type Unsubscribe } from '@/domains/clients/services/clientService'
import { parseLocalDate, formatLocalDate } from '@/core/utils/date'

export interface Subscription {
  id: string;
  clientId: string;
  clientName: string;
  planName: string;
  startDate: string;
  endDate: string;
  status: 'activo' | 'proximo_a_vencer' | 'vencido';
}

function calculateSubscriptionStatus(endDate: Date): 'activo' | 'proximo_a_vencer' | 'vencido' {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const end = new Date(endDate);
  end.setHours(0, 0, 0, 0);

  const daysDiff = Math.ceil((end.getTime() - today.getTime()) / (1000 * 3600 * 24));

  if (daysDiff < 0) return 'vencido';
  if (daysDiff <= 5) return 'proximo_a_vencer';
  return 'activo';
}

export function mapClientToSubscription(client: Cliente): Subscription {
  const startStr = client.fechaIngreso ? client.fechaIngreso : formatLocalDate(new Date());
  const end = parseLocalDate(startStr);
  end.setMonth(end.getMonth() + (client.duracionMeses || 1));

  return {
    id: client.id,
    clientId: client.id,
    clientName: `${client.nombres} ${client.apellidos}`,
    planName: `${client.tipoSuscripcion} (${client.duracionMeses} mes/es)`,
    startDate: startStr,
    endDate: formatLocalDate(end),
    status: calculateSubscriptionStatus(end)
  };
}

export const subscriptionService = {
  subscribeSubscriptions(callback: (subs: Subscription[]) => void): Unsubscribe {
    return clientService.subscribeClients(clients => {
      callback(clients.map(mapClientToSubscription))
    })
  },

  async renewSubscription(id: string, months: number, newPrice?: number): Promise<Subscription> {
    const today = new Date();
    const newStartDate = formatLocalDate(today);
    const timeNow = today.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

    const updates: Partial<Cliente> = {
      fechaIngreso: newStartDate,
      duracionMeses: months,
      ultimaHoraActividad: timeNow,
      esRenovacion: true
    };
    if (newPrice !== undefined) updates.precio = newPrice;

    const updatedClient = await clientService.updateClient(id, updates);

    return mapClientToSubscription(updatedClient);
  }
}
