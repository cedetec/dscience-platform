import {defineConfig, loadEnv} from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), "REACT_APP_");
  return {
    plugins: [react()],
    define: {
      "process.env.PUBLIC_URL": JSON.stringify(""),
      "process.env.REACT_APP_API_URL": JSON.stringify(env.REACT_APP_API_URL || "/api"),
      "process.env.REACT_APP_SHOW_RAG_SOURCES": JSON.stringify(env.REACT_APP_SHOW_RAG_SOURCES ?? (mode === "development" ? "true" : "false")),
    },
    server: {
      host: "0.0.0.0", port: 3000, strictPort: true,
      watch: {usePolling: process.env.CHOKIDAR_USEPOLLING === "true"},
    },
    build: {outDir: process.env.BUILD_PATH || "build", assetsDir:"static"},
  };
});
