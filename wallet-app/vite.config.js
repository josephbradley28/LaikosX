import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { assertPublicWalletEnvironment } from "./private-rpc-guard.mjs";

export default defineConfig(({ mode }) => {
  assertPublicWalletEnvironment(loadEnv(mode, process.cwd(), "VITE_"));
  return {
    plugins: [react()],
    server: { host: "0.0.0.0" },
  };
});
