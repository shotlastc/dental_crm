import { useState, useEffect } from "react";
import { Button, Stack, Input, Field, Dialog, Portal } from "@chakra-ui/react";
import {
  statusOptions,
  type EditVisitData,
  type VisitEvent,
} from "../../types/visits";
import { formatDateForInput } from "../../utils/dateUtils";
import { toaster } from "../ui/toaster";

interface EditVisitDialogProps {
  visit: VisitEvent;
  isOpen: boolean;
  onSave: (editData: EditVisitData) => Promise<void>;
  onCancel: () => void;
}

export function EditVisitDialog({
  visit,
  isOpen,
  onSave,
  onCancel,
}: EditVisitDialogProps) {
  const [editVisit, setEditVisit] = useState({
    start: visit.start,
    end: visit.end,
    status: visit.status,
    service: visit.service,
    price: visit.price,
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setEditVisit({
      start: visit.start,
      end: visit.end,
      service: visit.service,
      status: visit.status,
      price: visit.price,
    });
  }, [visit]);

  const handleSave = async () => {
    setIsLoading(true);
    try {
      await onSave({
        start_time: editVisit.start,
        end_time: editVisit.end || "",
        service: editVisit.service,
        status: editVisit.status || "scheduled",
        price: editVisit.price ?? 0,
      });
      toaster.create({
        title: "Визит обновлен",
        type: "success",
        duration: 2000,
      });
    } catch (error) {
      toaster.create({
        title: "Ошибка при обновлении визита",
        type: "error",
        duration: 2000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(details) => !details.open && onCancel()}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner gap={10}>
          <Dialog.Content maxW="400px" mx="2">
            <Dialog.Header>
              <Dialog.Title>Редактировать визит</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Field.Root>
                <Field.Label>Начало</Field.Label>
                <Input
                  lang="ru"
                  type="datetime-local"
                  value={formatDateForInput(editVisit.start)}
                  onChange={(e) =>
                    setEditVisit({ ...editVisit, start: e.target.value })
                  }
                />
              </Field.Root>
              <Field.Root>
                <Field.Label>Конец</Field.Label>
                <Input
                  lang="ru"
                  type="datetime-local"
                  value={formatDateForInput(editVisit.end)}
                  onChange={(e) =>
                    setEditVisit({ ...editVisit, end: e.target.value })
                  }
                />
              </Field.Root>
              <Field.Root>
                <Field.Label>Услуга</Field.Label>
                <Input
                  type="text"
                  value={editVisit.service}
                  onChange={(e) => {
                    setEditVisit({
                      ...editVisit,
                      service: e.target.value,
                    });
                  }}
                />
              </Field.Root>
              <Field.Root>
                <Field.Label>Статус</Field.Label>
                <select
                  value={editVisit.status}
                  onChange={(e) =>
                    setEditVisit({ ...editVisit, status: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: "8px",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  {statusOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </Field.Root>
              <Field.Root>
                <Field.Label>Стоимость</Field.Label>
                <Input
                  type="number"
                  value={editVisit.price}
                  onChange={(e) =>
                    setEditVisit({
                      ...editVisit,
                      price: Number(e.target.value),
                    })
                  }
                />
              </Field.Root>
            </Dialog.Body>
            <Dialog.Footer>
              <Stack direction="row" justify="flex-end" gap={3}>
                <Button
                  variant="outline"
                  onClick={onCancel}
                  disabled={isLoading}
                >
                  Отмена
                </Button>
                <Button
                  colorPalette="blue"
                  onClick={handleSave}
                  disabled={isLoading}
                  loading={isLoading}
                >
                  {isLoading ? "Сохранение..." : "Сохранить"}
                </Button>
              </Stack>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
