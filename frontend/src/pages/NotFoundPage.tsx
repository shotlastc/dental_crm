import {
  AbsoluteCenter,
  Box,
  Button,
  Heading,
  SimpleGrid,
} from "@chakra-ui/react";
import VideoBackground from "../components/VideoBackground";
import { useNavigate } from "react-router-dom";

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <Box>
      <VideoBackground />
      <AbsoluteCenter>
        <Box
          minH={"200px"}
          minW={"350px"}
          w="50vw"
          h="50vh"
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
        >
          <AbsoluteCenter>
            <SimpleGrid gap={10}>
              <Heading fontSize={"3xl"} color={"gray.500"}>
                Страница не найдена
              </Heading>
              <Button variant={"surface"} onClick={() => navigate("/")}>
                Вернуться на главную
              </Button>
            </SimpleGrid>
          </AbsoluteCenter>
        </Box>
      </AbsoluteCenter>
    </Box>
  );
}
