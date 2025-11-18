export interface Patient {
  id: number;
  first_name: string;
  last_name: string;
  phone: string;
}

export interface VisitEvent {
  id: string;
  title: string;
  start: string;
  end?: string;
  patientId?: number;
  service: string;
  status?: string;
  price?: number;
}

export interface EditVisitData {
  start_time: string;
  end_time: string;
  status: string;
  service: string;
  price: number;
}

export const statusOptions = [
  { value: "scheduled", label: "Запланирован" },
  { value: "done", label: "Завершён" },
  { value: "cancelled", label: "Отменён" },
];
