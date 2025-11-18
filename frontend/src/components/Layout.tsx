import { Box, VStack } from "@chakra-ui/react";
import { Outlet } from "react-router-dom";
import { useMediaQuery } from "@chakra-ui/react";
import {
  IconButton,
  Drawer,
  Portal,
  CloseButton,
  Button,
} from "@chakra-ui/react";
import { RxHamburgerMenu } from "react-icons/rx";
import { CiCalendar } from "react-icons/ci";
import { MdFace, MdLogout } from "react-icons/md";
import { useNavigate } from "react-router-dom";

import VideoBackground from "./VideoBackground";
import { useAuth } from "./AuthProvider";

export default function Layout() {
  const [isMobile] = useMediaQuery(["(max-width: 1024px)"]);
  const navigate = useNavigate();
  const { logout } = useAuth();
  return (
    <Box minH="100vh" w={"100vw"}>
      <VideoBackground />
      {isMobile ? (
        <Box
          w={"100vw"}
          h="100vh"
          //bgColor={"gray.200"}
          pt="16"
        >
          <Drawer.Root placement={"top"}>
            <Drawer.Trigger asChild>
              <IconButton
                position="absolute"
                top={4}
                left={4}
                variant="plain"
                borderRadius={"10px"}
                bg="rgba(255, 255, 255, 0)"
                bgGradient="to-b"
                gradientFrom={"rgba(255, 255, 255, .5)"}
                gradientTo={"rgba(255, 255, 255, 0)"}
                boxShadow={"0 10px 10px rgba(116, 114, 145, 0.14)"}
                // borderColor={"white"}
                // borderTop="2px white white"
                // borderBottomColor="transparent"
                // borderWidth="2px"
                backdropFilter={"blur(15px)"}
                transition="all 0.3s ease"
              >
                <RxHamburgerMenu />
              </IconButton>
            </Drawer.Trigger>
            <Portal>
              <Drawer.Backdrop />
              <Drawer.Positioner>
                <Drawer.Content roundedBottom={"20px"}>
                  <Drawer.Header>
                    <Drawer.Title>Меню</Drawer.Title>
                  </Drawer.Header>
                  <Drawer.Body>
                    <VStack>
                      <Drawer.ActionTrigger asChild>
                        <Button
                          size={"lg"}
                          w="90%"
                          borderRadius={"20px"}
                          variant={"outline"}
                          onClick={() => navigate("/calendar")}
                        >
                          Календарь
                        </Button>
                      </Drawer.ActionTrigger>
                      <Drawer.ActionTrigger asChild>
                        <Button
                          size={"lg"}
                          w="90%"
                          borderRadius={"20px"}
                          variant={"outline"}
                          onClick={() => navigate("/patients")}
                        >
                          Пациенты
                        </Button>
                      </Drawer.ActionTrigger>
                    </VStack>
                  </Drawer.Body>
                  <Drawer.Footer justifyContent={"center"}>
                    <Button borderRadius={"20px"} onClick={() => logout()}>
                      Выйти из аккаунта
                    </Button>
                  </Drawer.Footer>
                  <Drawer.CloseTrigger asChild>
                    <CloseButton size="sm" />
                  </Drawer.CloseTrigger>
                </Drawer.Content>
              </Drawer.Positioner>
            </Portal>
          </Drawer.Root>

          <Box
            justifySelf={"center"}
            w={"100%"}
            h={"full"}
            borderRadius={"20px"}
            //borderWidth={"1px"}
            //borderColor={"gray.200"}
            // bgColor={"blackAlpha.50"}
          >
            <Outlet />
          </Box>
        </Box>
      ) : (
        <Box w={"100vw"} h={"100vh"} bgColor={"whiteAlpha.800"} pt={14}>
          <VStack position="absolute" top={24} left={4} gap={4}>
            <IconButton
              variant="plain"
              borderRadius={"10px"}
              bg="rgba(255, 255, 255, 0)"
              bgGradient="to-b"
              gradientFrom={"rgba(255, 255, 255, .5)"}
              gradientTo={"rgba(255, 255, 255, 0)"}
              boxShadow={"0 10px 10px rgba(116, 114, 145, 0.14)"}
              // borderColor={"white"}
              // borderTop="2px white white"
              // borderBottomColor="transparent"
              // borderWidth="2px"
              backdropFilter={"blur(15px)"}
              transition="all 0.3s ease"
              onClick={() => navigate("/calendar")}
            >
              <CiCalendar />
            </IconButton>
            <IconButton
              variant="plain"
              borderRadius={"10px"}
              bg="rgba(255, 255, 255, 0)"
              bgGradient="to-b"
              gradientFrom={"rgba(255, 255, 255, .5)"}
              gradientTo={"rgba(255, 255, 255, 0)"}
              boxShadow={"0 10px 10px rgba(116, 114, 145, 0.14)"}
              // borderColor={"white"}
              // borderTop="2px white white"
              // borderBottomColor="transparent"
              // borderWidth="2px"
              backdropFilter={"blur(15px)"}
              transition="all 0.3s ease"
              onClick={() => navigate("/patients")}
            >
              <MdFace />
            </IconButton>
          </VStack>
          <IconButton
            position="absolute"
            bottom={4}
            left={4}
            variant="plain"
            borderRadius={"10px"}
            bg="rgba(255, 255, 255, 0)"
            bgGradient="to-b"
            gradientFrom={"rgba(255, 255, 255, .5)"}
            gradientTo={"rgba(255, 255, 255, 0)"}
            boxShadow={"0 10px 10px rgba(116, 114, 145, 0.14)"}
            // borderColor={"white"}
            // borderTop="2px white white"
            // borderBottomColor="transparent"
            // borderWidth="2px"
            backdropFilter={"blur(15px)"}
            transition="all 0.3s ease"
            onClick={() => logout()}
          >
            <MdLogout />
          </IconButton>
          <Box
            justifySelf={"center"}
            w={"90vw"}
            h={"full"}
            borderRadius={"20px"}
          >
            <Outlet />
          </Box>
        </Box>
      )}
    </Box>
  );
}
