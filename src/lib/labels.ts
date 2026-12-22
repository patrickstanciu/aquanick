import type { ReservationStatus } from './types';

export const STATUS_LABEL: Record<ReservationStatus, string> = {
  noua: 'Nouă',
  confirmata: 'Confirmată',
  ridicata: 'Ridicată',
  anulata: 'Anulată',
};
