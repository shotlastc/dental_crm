import { useState } from "react";
import {
  Button,
  VStack,
  Input,
  Field,
  Dialog,
  Portal,
  Stack,
} from "@chakra-ui/react";
import { statusOptions } from "../../types/visits";
import PatientSearchCombobox from "../PatientSearchCombobox";
import { formatDateForInput } from "../../utils/dateUtils";
import { toaster } from "../ui/toaster";

interface NewVisit {
  patientId: number;
  start_time: string;
  end_time: string;
  service: string;
  price: number;
  status: string;
}

interface AddVisitDialogProps {
  isOpen: boolean;
  visit: NewVisit;
  onVisitChange: (visit: NewVisit) => void;
  onSave: () => Promise<void>;
  onCancel: () => void;
}

export function AddVisitDialog({
  isOpen,
  visit,
  onVisitChange,
  onSave,
  onCancel,
}: AddVisitDialogProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    setIsLoading(true);
    try {
      await onSave();
      toaster.create({
        title: "Визит создан",
        type: "success",
        duration: 2000,
      });
    } catch (error) {
      const msg = (error as any)?.message || "Ошибка при создании визита";
      toaster.create({
        title: msg,
        type: "error",
        duration: 3000,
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
        <Dialog.Positioner>
          <Dialog.Content maxW="400px" mx="2">
            <Dialog.Header>
              <Dialog.Title>Добавить визит</Dialog.Title>
            </Dialog.Header>

            <Dialog.Body>
              <VStack gap={4} align="stretch">
                <Field.Root>
                  <Field.Label>Поиск пациента</Field.Label>
                  <PatientSearchCombobox
                    onChange={(e) =>
                      onVisitChange({ ...visit, patientId: e?.id ?? 0 })
                    }
                  />
                </Field.Root>

                <Field.Root>
                  <Field.Label>Начало</Field.Label>
                  <Input
                    lang="ru"
                    type="datetime-local"
                    value={formatDateForInput(visit.start_time)}
                    onChange={(e) =>
                      onVisitChange({ ...visit, start_time: e.target.value })
                    }
                  />
                </Field.Root>

                <Field.Root>
                  <Field.Label>Конец</Field.Label>
                  <Input
                    lang="ru"
                    type="datetime-local"
                    value={formatDateForInput(visit.end_time)}
                    onChange={(e) =>
                      onVisitChange({ ...visit, end_time: e.target.value })
                    }
                  />
                </Field.Root>

                <Field.Root>
                  <Field.Label>Статус</Field.Label>
                  <select
                    value={visit.status}
                    onChange={(e) =>
                      onVisitChange({ ...visit, status: e.target.value })
                    }
                    style={{
                      width: "100%",
                      padding: "8px",
                      borderRadius: "8px",
                      border: "1px solid #e2e8f0",
                    }}
                  >
                    <option value="">Выберите статус</option>
                    {statusOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </Field.Root>

                <Field.Root>
                  <Field.Label>Услуга</Field.Label>
                  <Input
                    placeholder="Название услуги"
                    value={visit.service}
                    onChange={(e) =>
                      onVisitChange({ ...visit, service: e.target.value })
                    }
                  />
                </Field.Root>

                <Field.Root>
                  <Field.Label>Стоимость</Field.Label>
                  <Input
                    type="number"
                    placeholder="Стоимость услуги"
                    value={visit.price || ""}
                    onChange={(e) =>
                      onVisitChange({
                        ...visit,
                        price: Number(e.target.value),
                      })
                    }
                  />
                </Field.Root>
              </VStack>
            </Dialog.Body>

            <Dialog.Footer>
              <Stack direction="row" justify="flex-end" gap={3}>
                <Dialog.ActionTrigger asChild>
                  <Button
                    variant="outline"
                    onClick={onCancel}
                    disabled={isLoading}
                  >
                    Отмена
                  </Button>
                </Dialog.ActionTrigger>
                <Button
                  colorPalette="blue"
                  onClick={handleSave}
                  disabled={isLoading}
                  loading={isLoading}
                >
                  {isLoading ? "Создание..." : "Создать"}
                </Button>
              </Stack>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
