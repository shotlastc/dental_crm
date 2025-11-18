"use client";

import type { ReactNode } from "react";
import { ChakraProvider, defaultSystem } from "@chakra-ui/react";
import { ColorModeProvider, type ColorModeProviderProps } from "./color-mode";
import { Toaster } from "./toaster";

export function Provider({
  children,
  ...rest
}: ColorModeProviderProps & { children?: ReactNode }) {
  return (
    <ChakraProvider value={defaultSystem}>
      <ColorModeProvider {...(rest as ColorModeProviderProps)}>
        {children}
        <Toaster />
      </ColorModeProvider>
    </ChakraProvider>
  );
}
