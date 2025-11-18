import { useEffect, useState } from "react";
import {
  Box,
  Image,
  Spinner,
  Text,
  Button,
  HStack,
  useBreakpointValue,
  CloseButton,
  Portal,
} from "@chakra-ui/react";
import api, { API_HOST } from "../api/axiosInstance";
import { DeletePhotoButton } from "./DeletePhotoButton";
import type { BoxProps } from "@chakra-ui/react";

interface Photo {
  id: number;
  file_path: string;
  url: string;
  created_at?: string;
}

export default function PatientPhotosList({
  patientId,
  reloadKey,
  deleteMode: externalDeleteMode,
  setDeleteMode: setExternalDeleteMode,
  ...attr
}: {
  patientId: number;
  reloadKey?: number;
  deleteMode?: boolean;
  setDeleteMode?: (value: boolean) => void;
} & BoxProps) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = useBreakpointValue({ base: 6, sm: 6, md: 8 }) || 6;
  const [active, setActive] = useState<Photo | null>(null);

  // When parent signals reload (e.g. after upload), reset to page 1 and refetch
  useEffect(() => {
    if (reloadKey == 0) return;
    const fetchOnReload = async () => {
      try {
        setLoading(true);
        const skip = 0;
        const res = await api.get(
          `/patients/${patientId}/photos?skip=${skip}&limit=${pageSize}`
        );
        setPhotos(res.data.photos || []);
        setTotal(res.data.total || 0);
        setPage(1);
      } catch (err) {
        console.error("Ошибка получения фотографий (reload):", err);
      } finally {
        setLoading(false);
      }
    };

    if (patientId) fetchOnReload();
  }, [reloadKey]);

  useEffect(() => {
    const fetchPhotos = async (pageNum: number) => {
      try {
        setLoading(true);
        const skip = (pageNum - 1) * pageSize!;
        const res = await api.get(
          `/patients/${patientId}/photos?skip=${skip}&limit=${pageSize}`
        );
        setPhotos(res.data.photos || []);
        setTotal(res.data.total || 0);
      } catch (err) {
        console.error("Ошибка получения фотографий:", err);
      } finally {
        setLoading(false);
      }
    };

    // when page changes, fetch
    if (patientId) fetchPhotos(page);
  }, [page, pageSize, patientId]);

  const handlePhotoDeleted = (photoId: number) => {
    setActive(null);
    setPhotos((prev) => prev.filter((p) => p.id !== photoId));
    setTotal((prev) => Math.max(0, prev - 1));
  };

  if (loading) {
    return (
      <Box textAlign="center" py={6}>
        <Spinner />
      </Box>
    );
  }

  if (!photos.length) {
    return (
      <Box textAlign="center" py={6}>
        <Text>Фотографий пока нет</Text>
      </Box>
    );
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize!));

  const renderPageButtons = () => {
    const buttons = [];
    for (let i = 1; i <= totalPages; i++) {
      buttons.push(
        <Button
          key={i}
          size="sm"
          variant={i === page ? "solid" : "ghost"}
          onClick={() => setPage(i)}
        >
          {i}
        </Button>
      );
    }
    return buttons;
  };

  const sortedPhotos = [...photos].sort((a, b) => {
    if (!a.created_at || !b.created_at) return 0;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  return (
    <Box>
      <Box display="flex" flexWrap="wrap" gap={3} {...attr}>
        {sortedPhotos.map((p) => (
          <Box
            key={p.id}
            position="relative"
            cursor="pointer"
            _hover={{
              "& [data-delete-btn]": { opacity: 1 },
            }}
          >
            <Image
              src={
                p.url.startsWith("http")
                  ? p.url
                  : API_HOST
                  ? `${API_HOST}${p.url}`
                  : p.url
              }
              boxSize="140px"
              objectFit="cover"
              borderRadius="md"
              onClick={() => setActive(p)}
            />
            <DeletePhotoButton
              photoId={p.id}
              patientId={patientId}
              deleteMode={externalDeleteMode ?? false}
              onDeleted={handlePhotoDeleted}
            />
          </Box>
        ))}
      </Box>

      {active && (
        <Portal>
          <Box
            position="fixed"
            inset={0}
            bg="rgba(0,0,0,0.95)"
            display="flex"
            alignItems="center"
            justifyContent="center"
            zIndex={9999}
            onClick={() => setActive(null)}
          >
            <Box
              position="relative"
              maxH="100vh"
              maxW="100vw"
              display="flex"
              alignItems="center"
              justifyContent="center"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={
                  active.url.startsWith("http")
                    ? active.url
                    : API_HOST
                    ? `${API_HOST}${active.url}`
                    : active.url
                }
                maxH="95vh"
                maxW="95vw"
                objectFit="contain"
              />
              <CloseButton
                position="absolute"
                top={4}
                right={4}
                onClick={() => setActive(null)}
                size="sm"
                _hover={{ bg: "rgba(255,255,255,0.2)" }}
                borderRadius={"full"}
                backdropFilter={"blur(15px)"}
              />
            </Box>
          </Box>
        </Portal>
      )}

      <HStack
        justify="center"
        wrap="wrap"
        position="fixed"
        bottom="10px"
        gap={1}
        left="50%"
        transform="translateX(-50%)"
      >
        {renderPageButtons()}
      </HStack>
    </Box>
  );
}
