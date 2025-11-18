import { useCallback } from "react";
import api from "../api/axiosInstance";
import { format } from "date-fns";
import type { Patient, VisitEvent } from "../types/visits";

interface UseFetchVisitsOptions {
  onVisitsFetched?: (visits: VisitEvent[]) => void;
  onError?: (error: any) => void;
}

export function useFetchVisits(
  patients: Patient[],
  options: UseFetchVisitsOptions = {}
) {
  const fetchVisits = useCallback(
    async (start: Date, end: Date) => {
      try {
        const startIso = format(start, "yyyy-MM-dd'T'HH:mm:ss");
        const endIso = format(end, "yyyy-MM-dd'T'HH:mm:ss");

        const resp = await api.get(
          `/visits?start=${encodeURIComponent(
            startIso
          )}&end=${encodeURIComponent(endIso)}`
        );

        const visits = resp.data as Array<any>;
        const mapped: VisitEvent[] = visits.map((v) => {
          const patient = patients.find((p) => p.id === v.patient_id);
          const title = patient
            ? `${patient.last_name} ${patient.first_name} — ${v.service}`
            : `Пациент ${v.patient_id} — ${v.service}`;
          return {
            id: String(v.id),
            title,
            start: v.start_time,
            end: v.end_time,
            patientId: v.patient_id,
            service: v.service,
            status: v.status,
            price: v.price,
          };
        });

        options.onVisitsFetched?.(mapped);
        return mapped;
      } catch (err) {
        console.error("Error fetching visits", err);
        options.onError?.(err);
        return [];
      }
    },
    [patients, options]
  );

  return { fetchVisits };
}

export function useFetchPatients() {
  const fetchPatients = useCallback(async () => {
    try {
      const response = await api.get(`/patients`);
      return response.data.patients;
    } catch (error) {
      console.error("Error fetching patients:", error);
      return [];
    }
  }, []);

  return { fetchPatients };
}
