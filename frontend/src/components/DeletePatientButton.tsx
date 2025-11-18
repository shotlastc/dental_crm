import {
  Button,
  Dialog,
  Portal,
  CloseButton,
  type ButtonProps,
} from "@chakra-ui/react";
import api from "../api/axiosInstance";
import { toaster } from "./ui/toaster";

interface DeletePatientButtonProps extends ButtonProps {
  patientId: number;
  onDeleted: () => void | Promise<void>;
}

function DeletePatientButton({
  patientId,
  onDeleted,
  ...buttonProps
}: DeletePatientButtonProps) {
  const handleDelete = async () => {
    try {
      await api.delete(`/patients/${patientId}`);

      toaster.create({
        title: "Пациент удалён",
        type: "info",
        duration: 2000,
      });
      onDeleted();
    } catch (error) {
      toaster.create({
        title: "Ошибка при удалении",
        type: "error",
        duration: 2000,
      });
      console.error(error);
    }
  };

  return (
    <Dialog.Root role="alertdialog" size={"xs"}>
      <Dialog.Trigger asChild>
        <Button
          {...buttonProps}
          variant="solid"
          colorPalette={"red"}
          size="sm"
          rounded={"20px"}
        >
          Удалить пациента
        </Button>
      </Dialog.Trigger>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>Подтвердите удаление</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <p>
                Вы уверены, что хотите удалить этого пациента? Это действие
                необратимо. История посещений c этим пациентом удалится тоже.
              </p>
            </Dialog.Body>
            <Dialog.Footer>
              <Dialog.ActionTrigger asChild>
                <Button variant="outline">Отмена</Button>
              </Dialog.ActionTrigger>
              <Button colorPalette="red" onClick={handleDelete}>
                Delete
              </Button>
            </Dialog.Footer>
            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}

export default DeletePatientButton;
