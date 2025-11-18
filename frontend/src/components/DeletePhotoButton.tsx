import { CloseButton } from "@chakra-ui/react";
import { toaster } from "./ui/toaster";
import api from "../api/axiosInstance";

interface DeletePhotoButtonProps {
  photoId: number;
  patientId: number;
  deleteMode: boolean;
  onDeleted: (photoId: number) => void;
}

export function DeletePhotoButton({
  photoId,
  patientId,
  deleteMode,
  onDeleted,
}: DeletePhotoButtonProps) {
  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.delete(`/patients/${patientId}/photos/${photoId}`);
      toaster.create({
        title: "Фото удалено",
        type: "success",
        duration: 2000,
      });
      onDeleted(photoId);
    } catch (err) {
      console.error("Ошибка удаления фото:", err);
      toaster.create({
        title: "Ошибка удаления фото",
        type: "error",
        duration: 3000,
      });
    }
  };

  return (
    <CloseButton
      position="absolute"
      top={1}
      right={1}
      onClick={handleDelete}
      size="lg"
      display={deleteMode ? "normal" : "none"}
      opacity={deleteMode ? 1 : { base: 1, md: 0 }}
      transition="opacity 0.2s"
      _hover={{ bg: "rgba(255,50,50,0.8)" }}
      bg="rgba(0,0,0,0.6)"
      color="white"
      zIndex={10}
    />
  );
}
