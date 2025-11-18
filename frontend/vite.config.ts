import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  server: {
    // Proxy API calls during development to the backend server.
    // Adjust target if your backend runs on a different host/port.
    proxy: {
      // forward any request starting with /api to backend at :8000
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
        secure: false,
        // keep /api prefix so backend routes like /api/v1/... continue to work
      },
    },
  },
});
