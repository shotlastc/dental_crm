import {
  Combobox,
  HStack,
  Span,
  Spinner,
  useListCollection,
} from "@chakra-ui/react";
import { useState, useEffect } from "react";
import api from "../api/axiosInstance";

interface PatientSearchComboboxProps {
  onChange?: (patient: Patient | null) => void;
}

export default function PatientSearchCombobox({
  onChange,
}: PatientSearchComboboxProps) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [loading, setLoading] = useState(false);
  const { collection, set } = useListCollection<Patient>({
    initialItems: [],
    itemToString: (item) => `${item.first_name} ${item.last_name}`,
    itemToValue: (item) => `${item.first_name} ${item.last_name}`,
  });

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(handler);
  }, [search]);

  const fetchPatients = async (query: string) => {
    setLoading(true);
    const res = await api.get(`/patients/?limit=${100}&search=${query}`);
    set(res.data.patients);
    //setTotal(res.data.total);
    setLoading(false);
  };

  useEffect(() => {
    fetchPatients(debouncedSearch);
  }, [debouncedSearch]);

  return (
    <Combobox.Root
      width="320px"
      collection={collection}
      onInputValueChange={(e) => setSearch(e.inputValue)}
      onValueChange={(e) => {
        const patient = e.items[0] ?? null;
        onChange?.(patient);
      }}
      positioning={{ sameWidth: false, placement: "bottom-start" }}
    >
      <Combobox.Control>
        <Combobox.Input placeholder="Введите имя или номер" />
        <Combobox.IndicatorGroup>
          <Combobox.ClearTrigger />
          <Combobox.Trigger />
        </Combobox.IndicatorGroup>
      </Combobox.Control>

      <Combobox.Positioner>
        <Combobox.Content minW="sm">
          {loading ? (
            <HStack p="2">
              <Spinner size="xs" borderWidth="1px" />
              <Span>Loading...</Span>
            </HStack>
          ) : (
            collection.items?.map((patient) => (
              <Combobox.Item key={patient.id} item={patient}>
                <HStack justify="space-between" textStyle="sm">
                  <Span fontWeight="medium" truncate>
                    {`${patient.first_name} ${patient.last_name} | ${patient.phone}`}
                  </Span>
                </HStack>
                <Combobox.ItemIndicator />
              </Combobox.Item>
            ))
          )}
        </Combobox.Content>
      </Combobox.Positioner>
    </Combobox.Root>
  );
}

interface Patient {
  id?: number;
  first_name: string;
  last_name: string;
  phone: string;
  email?: string;
  birth_date?: string;
}
