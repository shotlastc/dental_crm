"use client";

import {
  Button,
  FileUpload,
  useFileUploadContext,
  Spinner,
} from "@chakra-ui/react";
import { LuFileImage } from "react-icons/lu";
import { useEffect, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import api from "../api/axiosInstance";
import { toaster } from "./ui/toaster";

interface PatientPhotosSectionProps {
  patientId: number;
  onUploaded?: () => void;
}

// 👇 Этот компонент рендерится ВНУТРИ FileUpload.Root
const FileUploadInner = ({
  patientId,
  setUploadKey,
  onUploaded,
}: {
  patientId: number;
  setUploadKey: Dispatch<SetStateAction<number>>;
  onUploaded?: () => void;
}) => {
  const fileUpload = useFileUploadContext();
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const upload = async () => {
      if (!fileUpload?.acceptedFiles?.length) return;

      setUploading(true);
      // The backend expects a single file field named 'file' (UploadFile = File(...)).
      // Upload files one-by-one so the backend receives `file` for each request.
      for (const file of fileUpload.acceptedFiles) {
        const formData = new FormData();
        formData.append("file", file);

        try {
          // Let the browser set the Content-Type (with boundary). Do NOT set it manually.
          const resp = await api.post(
            `/patients/${patientId}/photos`,
            formData
          );
          const filename = resp?.data?.filename;
          toaster.create({
            title: filename ? "Фото загружено" : "Файл загружен",
            description: filename
              ? `Файл ${filename} успешно загружен`
              : undefined,
            type: "success",
            duration: 3000,
          });
        } catch (err) {
          console.error("Ошибка загрузки файла:", err);
          toaster.create({
            title: "Ошибка загрузки",
            description: "Не удалось загрузить файл",
            type: "error",
            duration: 5000,
          });
        }
      }

      // Reset the FileUpload.Root (clears HiddenInput and selected files)
      setUploadKey((k) => k + 1);
      // Notify parent to refresh photos list (if provided)
      try {
        onUploaded?.();
      } catch (_) {}
      setUploading(false);
    };

    upload();
  }, [fileUpload?.acceptedFiles]);

  return (
    <>
      <FileUpload.Trigger asChild>
        <Button variant="outline" size="sm" disabled={uploading}>
          {uploading ? <Spinner size="sm" mr={2} /> : <LuFileImage />}
          {uploading ? "Загрузка..." : "Загрузить фото"}
        </Button>
      </FileUpload.Trigger>

      {/* We intentionally do not render previews here. Files are uploaded immediately
          after selection and a toast is shown for success/failure. The FileUpload
          root is remounted (via `uploadKey`) after upload so the input is cleared. */}
    </>
  );
};

// 👇 Это корневой компонент — здесь создаётся FileUpload контекст
export default function PatientPhotosSection({
  patientId,
  onUploaded,
}: PatientPhotosSectionProps) {
  const [uploadKey, setUploadKey] = useState(0);

  return (
    <FileUpload.Root key={uploadKey} accept="image/*">
      <FileUpload.HiddenInput />
      {/* ⚡ Всё, что использует useFileUploadContext — должно быть здесь */}
      <FileUploadInner
        patientId={patientId}
        setUploadKey={setUploadKey}
        onUploaded={onUploaded}
      />
    </FileUpload.Root>
  );
}
