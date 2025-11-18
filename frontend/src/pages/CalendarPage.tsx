import { useState, useRef, useEffect } from "react";

import { format } from "date-fns";
import { Box, Spinner } from "@chakra-ui/react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import ruLocale from "@fullcalendar/core/locales/ru";
import api from "../api/axiosInstance";
import { toaster } from "../components/ui/toaster";

import "../App.css";
import { AddVisitDialog } from "../components/visits/AddVisitDialog";
import { EditVisitDialog } from "../components/visits/EditVisitDialog";
import { formatDate, formatDateForInput } from "../utils/dateUtils";

interface Patient {
  id: number;
  first_name: string;
  last_name: string;
  phone: string;
}

interface VisitEvent {
  id: string;
  title: string;
  start: string;
  end?: string;
  patientId?: number;
  service: string;
  status?: string;
  price?: number;
}

export default function VisitsCalendarPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [events, setEvents] = useState<VisitEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const lastRange = useRef<{ start: string; end: string } | null>(null);

  const [newVisit, setNewVisit] = useState({
    patientId: 0,
    start_time: "",
    end_time: "",
    service: "",
    price: 0,
    status: "",
  });

  const calendarRef = useRef<FullCalendar | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState<VisitEvent | null>(null);
  const errorShownRef = useRef<string | null>(null);

  const handleDateSelect = (selectInfo: any) => {
    setNewVisit({
      patientId: 0,
      start_time: selectInfo.startStr,
      end_time: selectInfo.endStr,
      service: "",
      price: 0,
      status: "",
    });
    setIsOpen(true);
  };

  const fetchPatients = async () => {
    try {
      const response = await api.get(`/patients/`);
      setPatients(response.data.patients);
    } catch (error) {
      console.error("Error fetching patients:", error);
    }
  };

  // Load patients on component mount
  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    if (lastRange.current) {
      fetchVisits(
        new Date(lastRange.current.start),
        new Date(lastRange.current.end)
      );
    }
  }, [patients]);

  const handleEventDrop = async (info: any) => {
    const event = info.event;
    const startTime = formatDate(new Date(event.start));
    const endTime = formatDate(new Date(event.end));

    try {
      const payload = {
        start_time: startTime,
        end_time: endTime,
      };

      await api.post(`/visits/${event.id}/edit`, payload);

      toaster.create({
        title: "Визит перемещен",
        type: "success",
        duration: 2000,
      });

      // Обновляем локальное состояние (чтобы не делать refetch)
      setEvents((prev) =>
        prev.map((v) =>
          v.id === event.id
            ? { ...v, start: payload.start_time!, end: payload.end_time! }
            : v
        )
      );
    } catch (err) {
      console.error("Ошибка при изменении даты визита:", err);
      toaster.create({
        title: "Ошибка при перемещении визита",
        type: "error",
        duration: 2000,
      });
      info.revert(); // Вернуть событие на старое место, если запрос не удался
    }
  };

  const handleAddVisit = async () => {
    const selectedPatient = patients.find((p) => p.id === newVisit.patientId);
    if (!selectedPatient) {
      // validation failed: throw so caller (dialog) receives the error
      throw new Error("Пожалуйста, выберите пациента");
    }

    const payload: any = {
      patient_id: newVisit.patientId,
      start_time: newVisit.start_time,
      end_time: newVisit.end_time,
      service: newVisit.service,
      price: newVisit.price,
    };
    // include status if the UI provided one
    if (newVisit.status) payload.status = newVisit.status;

    const response = await api.post("/visits/", payload);

    const newEvent: VisitEvent = {
      id: String(response.data.id),
      title: `${selectedPatient.last_name} ${selectedPatient.first_name} - ${newVisit.service}`,
      start: newVisit.start_time,
      end: newVisit.end_time,
      patientId: newVisit.patientId,
      service: newVisit.service,
      // prefer server response status, fallback to local value
      status: response.data.status ?? newVisit.status,
    };

    setEvents((prev) => [...prev, newEvent]);
    if (lastRange.current) {
      fetchVisits(
        new Date(lastRange.current.start),
        new Date(lastRange.current.end)
      );
    }
    setIsOpen(false);
  };

  // Fetch visits from backend for a date range (start, end are Date objects)
  const fetchVisits = async (start: Date, end: Date, retryCount = 0) => {
    const startIso = format(start, "yyyy-MM-dd'T'HH:mm:ss");
    const endIso = format(end, "yyyy-MM-dd'T'HH:mm:ss");
    const rangeKey = `${startIso}_${endIso}`;

    try {
      setLoading(true);

      const resp = await api.get(
        `/visits/?start=${encodeURIComponent(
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

      setEvents(mapped);
      // clear any previous error marker for this range on success
      if (errorShownRef.current === rangeKey) errorShownRef.current = null;
    } catch (err) {
      console.error("Error fetching visits", err);

      // Auto-retry logic: retry up to 2 times with delay
      if (retryCount < 2) {
        const delayMs = 1000 * (retryCount + 1); // 1s, then 2s
        setTimeout(() => {
          fetchVisits(start, end, retryCount + 1);
        }, delayMs);
      } else {
        // Prevent showing multiple toasts for the same range
        if (errorShownRef.current !== rangeKey) {
          errorShownRef.current = rangeKey;
          // Show error toast after all retries fail
          toaster.create({
            title: "Ошибка при загрузке визитов",
            description:
              "Не удалось загрузить визиты. Попробуйте перезагрузить страницу или повторить позже.",
            type: "error",
            duration: 5000,
            action: {
              label: "Повторить",
              onClick: () => {
                if (lastRange.current) {
                  fetchVisits(
                    new Date(lastRange.current.start),
                    new Date(lastRange.current.end)
                  );
                }
              },
            },
          });
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDatesSet = async (arg: any) => {
    const startStr = arg.start.toISOString();
    const endStr = arg.end.toISOString();

    if (
      lastRange.current &&
      lastRange.current.start === startStr &&
      lastRange.current.end === endStr
    ) {
      return;
    }

    lastRange.current = { start: startStr, end: endStr };
    await fetchPatients();
    await fetchVisits(arg.start, arg.end);
  };

  return (
    <Box
      p={1}
      borderRadius={"20px"}
      bg="rgba(255, 255, 255, 0)"
      bgGradient="to-b"
      gradientFrom={"rgba(255, 255, 255, .5)"}
      gradientTo={"rgba(255, 255, 255, 0)"}
      boxShadow={"0 10px 10px rgba(116, 114, 145, 0.14)"}
      borderColor={"white"}
      borderTop="2px white white"
      borderBottomColor="transparent"
      borderWidth="2px"
      backdropFilter={"blur(15px)"}
      transition="all 0.3s ease"
      h="full"
      w="full"
      position="relative"
    >
      {loading && (
        <Box
          position="absolute"
          top="0"
          left="0"
          right="0"
          bottom="0"
          display="flex"
          alignItems="center"
          justifyContent="center"
          bg="rgba(255, 255, 255, 0.7)"
          backdropFilter="blur(4px)"
          borderRadius="20px"
          zIndex="10"
        >
          <Spinner size="lg" color="blue.500" />
        </Box>
      )}
      <FullCalendar
        height="100%"
        ref={calendarRef}
        timeZone={undefined}
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="timeGridWeek"
        locales={[ruLocale]}
        locale="ru"
        selectable
        editable
        events={events}
        eventDrop={handleEventDrop}
        headerToolbar={{
          left: "prev,next today",
          center: "title",
          right: "timeGridDay,timeGridWeek",
        }}
        select={handleDateSelect}
        datesSet={(e) => handleDatesSet(e)}
        // eventStartEditable={true}
        // eventDurationEditable={true}

        eventClick={(info) => {
          setSelectedVisit({
            id: info.event.id,
            title: info.event.title,
            start: info.event.startStr,
            end: info.event.endStr,
            patientId: info.event.extendedProps?.patientId,
            service: info.event.extendedProps?.service,
            status: info.event.extendedProps?.status,
            price: info.event.extendedProps?.price,
          });
          setEditOpen(true);
        }}
        eventClassNames={(arg) => {
          if (arg.event.extendedProps?.status === "done") {
            return ["event-done"];
          }
          return [];
        }}
        slotDuration={"01:00:00"}
        slotMinTime="09:00:00"
        slotMaxTime="17:00:00"
        allDaySlot={false}
        weekends={true}
        hiddenDays={[0]}
        dateClick={(info) => {
          const startDate = new Date(info.dateStr);

          let endDate = new Date(startDate);
          endDate.setHours(endDate.getHours() + 1);
          const newEndDate = formatDateForInput(endDate.toISOString()!);

          setNewVisit({
            patientId: 0,
            start_time: info.dateStr,
            end_time: newEndDate,
            service: "",
            price: 0,
            status: "",
          });
          setIsOpen(true);
        }}
      />

      {/* === Dialog для добавления визита === */}
      <AddVisitDialog
        isOpen={isOpen}
        visit={newVisit}
        onVisitChange={setNewVisit}
        onSave={handleAddVisit}
        onCancel={() => setIsOpen(false)}
      />

      {/* === Dialog для редактирования визита === */}
      {selectedVisit && (
        <EditVisitDialog
          visit={selectedVisit}
          isOpen={editOpen}
          onSave={async (editData) => {
            await api.post(`/visits/${selectedVisit.id}/edit`, editData);
            setEditOpen(false);
            setSelectedVisit(null);
            // Optionally re-fetch events
            if (lastRange.current) {
              fetchVisits(
                new Date(lastRange.current.start),
                new Date(lastRange.current.end)
              );
            }
          }}
          onCancel={() => {
            setEditOpen(false);
            setSelectedVisit(null);
          }}
        />
      )}
    </Box>
  );
}
