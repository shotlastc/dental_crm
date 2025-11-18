import { chakra } from "@chakra-ui/react";
import type { FC } from "react";

const Video = chakra("video");

const VideoBackground: FC = () => {
  return (
    <Video
      autoPlay
      loop
      muted
      playsInline
      objectFit="cover"
      w="100%"
      h="100%"
      position="fixed"
      inset={0}
      zIndex={-1}
    >
      <source src="/background.mp4" type="video/mp4" />
      Your browser does not support the video tag.
    </Video>
  );
};

export default VideoBackground;
