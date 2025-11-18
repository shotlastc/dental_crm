import {
  Box,
  Tabs,
  Table,
  Fieldset,
  Field,
  Input,
  Button,
  Spinner,
  Heading,
  HStack,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axiosInstance";
import { toaster } from "../components/ui/toaster";
import { useNavigate } from "react-router-dom";
import DeletePatientButton from "../components/DeletePatientButton";
import { formatDateTime } from "../utils/dateUtils";
import { statusOptions } from "../types/visits";
import PatientPhotosSection from "../components/PatientPhotosUploadButton";
import PatientPhotosList from "../components/PatientPhotosList";

interface Patient {
  id: number;
  first_name: string;
  last_name: string;
  phone: string;
  email?: string;
  birth_date?: string;
}

interface Visit {
  id: number;
  start_time: string;
  end_time: string;
  service: string;
  price: number;
  status: string;
}

export default function PatientPage() {
  const { id } = useParams<{ id: string }>();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [activeTab, setActiveTab] = useState("tab-1");
  const [photosReloadKey, setPhotosReloadKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [deleteMode, setDeleteMode] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        const [patientRes] = await Promise.all([api.get(`/patients/${id}`)]);
        setPatient(patientRes.data);
      } catch (error) {
        console.error("Ошибка загрузки данных:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  useEffect(() => {
    const calculateRows = () => {
      const availableHeight = window.innerHeight - 400;
      const rowHeight = 55; // средняя высота строки
      const rows = Math.max(1, Math.floor(availableHeight / rowHeight));
      setPageSize(rows);
    };

    calculateRows();

    window.addEventListener("resize", calculateRows);
    return () => window.removeEventListener("resize", calculateRows);
  }, [activeTab]);

  useEffect(() => {
    // Only fetch visits when the Visits tab is active to avoid unnecessary requests
    if (activeTab !== "tab-2") return;

    const fetchPatientVisits = async (pageNum: number) => {
      setLoading(true);
      const skip = (pageNum - 1) * pageSize;
      const res = await api.get(
        `/patients/${id}/visits?skip=${skip}&limit=${pageSize}`
      );
      setVisits(res.data.visits.visits);
      setTotal(res.data.visits.total);
      setLoading(false);
    };

    fetchPatientVisits(page);
  }, [id, page, activeTab, pageSize]);

  const totalPages = Math.ceil(total / pageSize);

  const renderPageButtons = () => {
    const buttons = [];
    for (let i = 1; i <= totalPages; i++) {
      buttons.push(
        <Button
          key={i}
          size="sm"
          variant={i === page ? "solid" : "ghost"}
          //colorPalette={"blue"}
          onClick={() => setPage(i)}
        >
          {i}
        </Button>
      );
    }
    return buttons;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!patient) return;
    const { name, value } = e.target;
    setPatient({ ...patient, [name]: value });
  };

  const handleSave = async () => {
    if (!id || !patient) return;
    setSaving(true);
    try {
      await api.post(`/patients/${id}/edit`, {
        first_name: patient.first_name,
        last_name: patient.last_name,
        phone: patient.phone,
        email: patient.email,
        birth_date: patient.birth_date,
      });
      toaster.create({
        title: "Изменения сохранены",
        type: "success",
        duration: 2000,
      });
    } catch (error) {
      toaster.create({
        title: "Ошибка при сохранении",
        type: "error",
        duration: 2000,
      });
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box textAlign="center" mt={10}>
        <Spinner size="xl" />
      </Box>
    );
  }
  const getStatusLabel = (value: string) =>
    statusOptions.find((s) => s.value === value)?.label || value;

  return (
    <Box
      p={4}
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
    >
      {/* <Text fontSize="2xl" fontWeight="bold" mb={4}>
        Пациент: {patient?.first_name} {patient?.last_name}
      </Text> */}
      <Box
        rounded={"10px"}
        backdropFilter={"blur(15px)"}
        p={2}
        h="100%"
        w={"100%"}
        maxW={"500px"}
        justifySelf={"center"}
      >
        <Tabs.Root
          variant={"enclosed"}
          w="100%"
          fitted
          value={activeTab}
          onValueChange={(details) => setActiveTab(details.value)}
        >
          <Tabs.List bg="bg.muted" rounded="l3" p="1">
            <Tabs.Trigger value="tab-1">Информация</Tabs.Trigger>
            <Tabs.Trigger value="tab-2">Визиты</Tabs.Trigger>
            <Tabs.Trigger value="tab-3">Фото</Tabs.Trigger>
            <Tabs.Indicator />
          </Tabs.List>
          <Tabs.Content value="tab-1">
            <Fieldset.Root gap={1}>
              {/* <Fieldset.HelperText fontWeight="bold">
                Тут можно изменить информацию о пациенте
              </Fieldset.HelperText> */}
              <Fieldset.Content>
                <Field.Root>
                  <Field.Label>Имя</Field.Label>
                  <Input
                    name="first_name"
                    value={patient?.first_name || ""}
                    onChange={handleChange}
                  />
                </Field.Root>
                <Field.Root>
                  <Field.Label>Фамилия</Field.Label>
                  <Input
                    name="last_name"
                    value={patient?.last_name || ""}
                    onChange={handleChange}
                  />
                </Field.Root>
                <Field.Root>
                  <Field.Label>Дата рождения</Field.Label>
                  <Input
                    name="birth_date"
                    type="date"
                    value={patient?.birth_date || ""}
                    onChange={handleChange}
                  />
                </Field.Root>
                <Field.Root>
                  <Field.Label>Номер телефона</Field.Label>
                  <Input
                    name="phone"
                    value={patient?.phone || ""}
                    onChange={handleChange}
                  />
                </Field.Root>
                <Field.Root>
                  <Field.Label>Email</Field.Label>
                  <Input
                    name="email"
                    value={patient?.email || ""}
                    onChange={handleChange}
                  />
                </Field.Root>
              </Fieldset.Content>
              <Button
                type="submit"
                rounded={"20px"}
                onClick={() => handleSave()}
                disabled={saving}
                loading={saving}
              >
                {saving ? "Сохранение..." : "Сохранить изменения"}
              </Button>
              <Button
                variant={"outline"}
                rounded={"20px"}
                onClick={() => navigate(-1)}
              >
                Вернуться назад
              </Button>

              <DeletePatientButton
                patientId={Number(id)}
                onDeleted={() => navigate("/patients")}
                //position="fixed"
                //mt={""}
                w={"50%"}
                //bottom={"10px"}
                alignSelf={"center"}
              />
            </Fieldset.Root>
          </Tabs.Content>
          <Tabs.Content value="tab-2">
            {activeTab === "tab-2" ? (
              <>
                {visits.length === 0 ? (
                  <Heading justifySelf={"center"} fontSize={"lg"}>
                    Нет визитов
                  </Heading>
                ) : (
                  <Box overflowX="auto" w="100%">
                    <Table.Root>
                      <Table.Header>
                        <Table.Row>
                          {/* <Table.ColumnHeader>ID</Table.ColumnHeader> */}
                          <Table.ColumnHeader minW="80px">
                            Дата
                          </Table.ColumnHeader>
                          <Table.ColumnHeader minW="100px">
                            Услуга
                          </Table.ColumnHeader>
                          <Table.ColumnHeader minW="60px">
                            Цена
                          </Table.ColumnHeader>
                          <Table.ColumnHeader minW="80px">
                            Статус
                          </Table.ColumnHeader>
                        </Table.Row>
                      </Table.Header>
                      <Table.Body rounded={"20px"}>
                        {visits.map((v) => (
                          <Table.Row key={v.id}>
                            {/* <Table.Cell>{v.id}</Table.Cell> */}
                            <Table.Cell fontSize="sm">
                              {formatDateTime(v.start_time)}
                            </Table.Cell>
                            <Table.Cell fontSize="sm">
                              {v.service.slice(0, 15) || "—"}
                            </Table.Cell>
                            <Table.Cell fontSize="sm">
                              {v.price ? `${v.price} ₴` : "—"}
                            </Table.Cell>
                            <Table.Cell fontSize="sm">
                              {getStatusLabel(v.status)}
                            </Table.Cell>
                          </Table.Row>
                        ))}
                      </Table.Body>
                    </Table.Root>
                  </Box>
                )}
                <HStack
                  justify="center"
                  wrap="wrap"
                  position="fixed"
                  bottom="10px"
                  gap={1}
                  //mb={4}
                  left="50%"
                  transform="translateX(-50%)"
                >
                  {renderPageButtons()}
                </HStack>
              </>
            ) : null}
          </Tabs.Content>
          <Tabs.Content value="tab-3">
            {activeTab === "tab-3" && (
              <>
                <HStack gap={2} mb={3}>
                  <PatientPhotosSection
                    patientId={Number(id)}
                    onUploaded={() => setPhotosReloadKey((k) => k + 1)}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    colorPalette={deleteMode ? "red" : "gray"}
                    onClick={() => setDeleteMode(!deleteMode)}
                  >
                    {deleteMode ? "Закончить удаление" : "Удалить фото"}
                  </Button>
                </HStack>

                <PatientPhotosList
                  patientId={Number(id)}
                  reloadKey={photosReloadKey}
                  justifyContent={"center"}
                  deleteMode={deleteMode}
                  setDeleteMode={setDeleteMode}
                />
              </>
            )}
          </Tabs.Content>
        </Tabs.Root>
      </Box>
    </Box>
  );
}
