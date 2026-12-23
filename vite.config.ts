import { defineConfig } from "vite";
import path from "node:path";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
   plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] }),
      tailwindcss(),
   ],
   resolve: {
      alias: {
         "@": path.resolve(import.meta.dirname, "./src"),
         "@shared": path.resolve(import.meta.dirname, "./shared"),
      },
   },
   build: {
      rolldownOptions: {
         output: {
            codeSplitting: {
               groups: [
                  { name: "react", test: /node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\// },
                  { name: "vendor", test: /node_modules/ },
               ],
            },
         },
      },
   },
   server: {
      proxy: {
         "/api": {
            target: `http://127.0.0.1:${process.env.PORT ?? 8787}`,
            changeOrigin: false,
         },
      },
   },
});
