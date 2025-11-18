import { useEffect, useState } from "react";
import api from "../api/axiosInstance";
import {
  Button,
  Box,
  Spinner,
  Table,
  HStack,
  IconButton,
  Text,
  Menu,
  Portal,
  Input,
  Dialog,
  Field,
  Fieldset,
} from "@chakra-ui/react";
import { IoIosMore } from "react-icons/io";
import { useNavigate } from "react-router-dom";
import { useBreakpointValue } from "@chakra-ui/react";
import { FaPlus } from "react-icons/fa6";
import { toaster } from "../components/ui/toaster";

interface Patient {
  id?: number;
  first_name: string;
  last_name: string;
  phone: string;
  email?: string;
  birth_date?: string;
}

function AddPatientDialog({ onCreated }: { onCreated: () => void }) {
  const [form, setForm] = useState<Patient>({
    first_name: "",
    last_name: "",
    phone: "",
    email: "",
    birth_date: "",
  });
  const [isOpen, setIsOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(
      (prev) => ({ ...(prev ?? ({} as Patient)), [name]: value } as Patient)
    );
  };

  const handleCreate = async () => {
    setSaving(true);
    try {
      const payload: any = {
        first_name: form.first_name,
        last_name: form.last_name,
        phone: form.phone,
      };
      if (form.email && form.email.trim() !== "")
        payload.email = form.email.trim();
      if (form.birth_date && form.birth_date.trim() !== "")
        payload.birth_date = form.birth_date;

      await api.post(`/patients/create`, payload);
      toaster.create({
        title: "Изменения сохранены",
        type: "success",
        duration: 2000,
      });
      setIsOpen(false);
      setForm({
        first_name: "",
        last_name: "",
        phone: "",
        email: "",
        birth_date: "",
      });
      onCreated();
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

  return (
    <Dialog.Root
      open={isOpen}
      //onOpenChange={(open: any) => setIsOpen(Boolean(open))}
      size={"xs"}
    >
      <Dialog.Trigger asChild>
        <IconButton
          size="xs"
          variant={"outline"}
          onClick={() => {
            setForm({
              first_name: "",
              last_name: "",
              phone: "",
              email: "",
              birth_date: "",
            });
            setIsOpen(true);
          }}
        >
          <FaPlus />
        </IconButton>
      </Dialog.Trigger>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner justifyContent={"center"}>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>Добавить пациента</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Fieldset.Root gap={1}>
                <Fieldset.Content>
                  <Field.Root>
                    <Field.Label>Имя</Field.Label>
                    <Input
                      name="first_name"
                      value={form.first_name}
                      onChange={handleChange}
                    />
                  </Field.Root>
                  <Field.Root>
                    <Field.Label>Фамилия</Field.Label>
                    <Input
                      name="last_name"
                      value={form.last_name}
                      onChange={handleChange}
                    />
                  </Field.Root>
                  <Field.Root>
                    <Field.Label>Дата рождения</Field.Label>
                    <Input
                      name="birth_date"
                      type="date"
                      value={form.birth_date}
                      onChange={handleChange}
                    />
                  </Field.Root>
                  <Field.Root>
                    <Field.Label>Номер телефона</Field.Label>
                    <Input
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                    />
                  </Field.Root>
                  <Field.Root>
                    <Field.Label>Email</Field.Label>
                    <Input
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                    />
                  </Field.Root>
                </Fieldset.Content>
              </Fieldset.Root>
            </Dialog.Body>
            <Dialog.Footer>
              <Dialog.ActionTrigger asChild>
                <Button variant="outline" onClick={() => setIsOpen(false)}>
                  Отменить
                </Button>
              </Dialog.ActionTrigger>
              <Button
                disabled={saving}
                type="submit"
                onClick={() => handleCreate()}
                loading={saving}
              >
                {saving ? "Сохранение..." : "Сохранить"}
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}

export default function PatientListPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [loading, setLoading] = useState(false);
  // local form state moved into AddPatientDialog to avoid re-renders during typing
  const pageSize = useBreakpointValue({ base: 10 }) || 10;

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(handler);
  }, [search]);

  const fetchPatients = async (pageNum: number, query: string) => {
    setLoading(true);
    const skip = (pageNum - 1) * pageSize;
    const res = await api.get(
      `/patients/?skip=${skip}&limit=${pageSize}&search=${query}`
    );
    setPatients(res.data.patients);
    setTotal(res.data.total);
    setLoading(false);
  };

  useEffect(() => {
    fetchPatients(page, debouncedSearch);
  }, [page, debouncedSearch]);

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

  const navigate = useNavigate();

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
      <Text
        fontSize="sm"
        mb={2}
        // ml={2}
        fontWeight="bold"
        justifyContent={"center"}
        display="flex"
        color={"gray.600"}
      >
        Пациенты
      </Text>
      <Input
        placeholder="Поиск по имени или телефону..."
        value={search}
        onChange={(e) => {
          setPage(1);
          setSearch(e.target.value);
        }}
        mb={4}
        maxW="400px"
      />
      {loading ? (
        <Spinner justifySelf={"center"} display={"flex"} />
      ) : (
        <Box
          rounded={"10px"}
          // borderColor={"black"}
          // borderWidth={"1px"}
          overflow={"hidden"}
          p={2}
          backdropFilter={"blur(15px)"}
          gap={1}
          h="90%"
        >
          <Table.Root variant="line">
            <Table.Header>
              <Table.Row bgColor={"transparent"}>
                {/* <Table.ColumnHeader>Id</Table.ColumnHeader> */}
                <Table.ColumnHeader>Имя</Table.ColumnHeader>
                <Table.ColumnHeader>Фамилия</Table.ColumnHeader>
                <Table.ColumnHeader>Телефон</Table.ColumnHeader>
                <Table.ColumnHeader>
                  <AddPatientDialog
                    onCreated={() => fetchPatients(page, debouncedSearch)}
                  />
                </Table.ColumnHeader>
              </Table.Row>
            </Table.Header>
            <Table.Body rounded={"20px"}>
              {patients.map((p) => (
                <Table.Row key={p.id} bgColor={"transparent"}>
                  {/* <Table.Cell>{p.id}</Table.Cell> */}
                  <Table.Cell>{p.first_name}</Table.Cell>
                  <Table.Cell>{p.last_name}</Table.Cell>
                  <Table.Cell>{p.phone}</Table.Cell>
                  <Table.Cell>
                    <Menu.Root>
                      <Menu.Trigger asChild>
                        <IconButton variant={"outline"} size="xs">
                          <IoIosMore />
                        </IconButton>
                      </Menu.Trigger>
                      <Portal>
                        <Menu.Positioner>
                          <Menu.Content rounded={"10px"}>
                            <Menu.Item
                              value="open-profile"
                              onClick={() => navigate(`/patient/${p.id}`)}
                            >
                              Открыть профиль
                            </Menu.Item>
                          </Menu.Content>
                        </Menu.Positioner>
                      </Portal>
                    </Menu.Root>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Root>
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
        </Box>
      )}
    </Box>
  );
}
