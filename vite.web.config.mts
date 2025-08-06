import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(), 
    tailwindcss(),
    // Custom plugin to redirect root to index.web.html
    {
      name: 'web-redirect',
      configureServer(server) {
        server.middlewares.use('/', (req, res, next) => {
          if (req.url === '/' || req.url === '/index.html') {
            req.url = '/index.web.html';
          }
          next();
        });
      },
    }
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  define: {
    // Define environment variables for web build
    __WEB_BUILD__: true,
    __ELECTRON_BUILD__: false,
  },
  build: {
    outDir: "dist-web",
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "index.web.html"),
      },
    },
  },
  server: {
    port: 3000,
  },
  root: __dirname,
  publicDir: "public",
});
