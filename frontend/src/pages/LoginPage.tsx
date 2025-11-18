"use client";

import {
  Box,
  AbsoluteCenter,
  Stack,
  Field,
  Input,
  Button,
  Spinner,
} from "@chakra-ui/react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { PasswordInput } from "../components/ui/password-input";
import VideoBackground from "../components/VideoBackground";
import { LightMode } from "../components/ui/color-mode";
import { toaster } from "../components/ui/toaster";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../components/AuthProvider";
import axios from "axios";

const loginSchema = z.object({
  username: z
    .string()
    .min(1, "Логин обязателен")
    .max(50, "Логин слишком длинный"),
  password: z
    .string()
    .min(1, "Пароль обязателен")
    .min(6, "Пароль должен быть не менее 6 символов"),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const navigate = useNavigate();
  const { setIsAuthenticated } = useAuth();

  const onSubmit = async (data: LoginValues) => {
    try {
      const body = new URLSearchParams();
      body.append("username", data.username);
      body.append("password", data.password);

      const resp = await axios.post("/api/v1/users/login", body, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });

      // если запрос успешный
      const token = resp.data?.access_token;
      if (!token) {
        toaster.create({
          title: "Ошибка",
          description: "Не удалось получить токен от сервера.",
          type: "error",
          duration: 5000,
          closable: true,
        });
        return;
      }

      localStorage.setItem("token", token);
      setIsAuthenticated(true);

      toaster.create({
        title: "Успешный вход",
        description: "Добро пожаловать!",
        type: "success",
        duration: 3000,
        closable: true,
      });

      navigate("/");
    } catch (error: any) {
      const message =
        error.response?.data?.detail ||
        `Ошибка входа (${error.response?.status || "неизвестно"})`;

      toaster.create({
        title: "Ошибка входа",
        description: message,
        type: "error",
        duration: 5000,
        closable: true,
      });
    }
  };

  // const onSubmit = async (data: LoginValues) => {
  //   // Call backend auth endpoint
  //   try {
  //     const body = new URLSearchParams();
  //     body.append("username", data.username);
  //     body.append("password", data.password);

  //     const resp = await fetch("/api/v1/users/login", {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/x-www-form-urlencoded",
  //       },
  //       body: body.toString(),
  //     });

  //     if (!resp.ok) {
  //       const err = await resp.json().catch(() => ({}));
  //       const message = err?.detail || `Login failed (${resp.status})`;
  //       toaster.create({
  //         title: "Ошибка входа",
  //         description: message,
  //         type: "error",
  //         duration: 5000,
  //         closable: true,
  //       });
  //       return;
  //     }

  //     const dataJson = await resp.json();
  //     const token = dataJson.access_token;
  //     if (!token) {
  //       toaster.create({
  //         title: "Ошибка",
  //         description: "Не удалось получить токен от сервера.",
  //         type: "error",
  //         duration: 5000,
  //         closable: true,
  //       });
  //       return;
  //     }

  //     // Persist token and update auth context
  //     localStorage.setItem("token", token);
  //     setIsAuthenticated(true);

  //     toaster.success({
  //       title: "Успешно!",
  //       description: `Добро пожаловать, ${data.username}!`,
  //       type: "success",
  //       duration: 4000,
  //       closable: true,
  //     });

  //     // navigate to main app
  //     navigate("/");
  //   } catch (err) {
  //     console.error(err);
  //     toaster.create({
  //       title: "Ошибка сети",
  //       description: "Не удалось связаться с сервером.",
  //       type: "error",
  //       duration: 5000,
  //       closable: true,
  //     });
  //   }
  // };

  return (
    <Box minH="100vh">
      <VideoBackground />
      <AbsoluteCenter
        //maxW={{ base: "90%", sm: "380px", md: "420px" }}
        mx="auto"
        w="full"
      >
        <LightMode>
          <Box
            // position="relative"
            minH={{ base: "300px", sm: "300px" }}
            w={{ base: "90%", sm: "420px", md: "420px" }}
            minW={"300px"}
            // w="30vw"
            h={{ base: "300px", sm: "420px", md: "420px" }}
            borderRadius="50px"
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
          >
            <AbsoluteCenter w={"100%"}>
              <Box as="form" onSubmit={handleSubmit(onSubmit)} w="full">
                <Stack
                  gap="4"
                  //w={{ base: "100%", xl: "250px" }}
                  mx="auto"
                  p="2"
                  w={{ base: "80%", sm: "320px" }}
                >
                  <Field.Root invalid={!!errors.username}>
                    <Field.Label>Логин</Field.Label>
                    <Input {...register("username")} />
                    <Field.ErrorText>
                      {errors.username?.message}
                    </Field.ErrorText>
                  </Field.Root>

                  <Field.Root invalid={!!errors.password}>
                    <Field.Label>Пароль</Field.Label>
                    <PasswordInput {...register("password")} />
                    <Field.ErrorText>
                      {errors.password?.message}
                    </Field.ErrorText>
                  </Field.Root>

                  <Button
                    type="submit"
                    loading={isSubmitting}
                    loadingText="Вход..."
                    spinner={<Spinner size="sm" />}
                  >
                    Войти
                  </Button>
                </Stack>
              </Box>
            </AbsoluteCenter>
          </Box>
        </LightMode>
      </AbsoluteCenter>
    </Box>
  );
}
