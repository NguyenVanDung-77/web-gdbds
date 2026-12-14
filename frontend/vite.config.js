
import {
  defineConfig,
  loadEnv,
} from "vite";

import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {

  const env = loadEnv(

    mode,

    process.cwd(),

    "VITE_"
  );

  let apiOrigin = "";

  try {

    if (
      /^https?:\/\//i.test(
        env.VITE_API_BASE_URL || ""
      )
    ) {

      apiOrigin = new URL(

        env.VITE_API_BASE_URL

      ).origin;
    }

  } catch {

    throw new Error(
      "VITE_API_BASE_URL không hợp lệ"
    );
  }

  const proxy = {

    "/api": {

      target: "http://127.0.0.1:8080",

      changeOrigin: true,
    },

    "/uploads": {

      target: "http://127.0.0.1:8080",

      changeOrigin: true,
    },
  };

  const csp = [

    "default-src 'self'",

    "script-src 'self' "
      + "https://accounts.google.com/gsi/client "
      + "https://challenges.cloudflare.com",

    "style-src 'self' 'unsafe-inline' "
      + "https://accounts.google.com/gsi/style "
      + "https://fonts.googleapis.com",

    "img-src 'self' https: data: blob: "
      + apiOrigin,

    "font-src 'self' data: "
      + "https://fonts.gstatic.com",

    "connect-src 'self' "
      + apiOrigin
      + " https://accounts.google.com/gsi/ "
      + "https://challenges.cloudflare.com",

    "frame-src 'self' "
      + "https://accounts.google.com "
      + "https://challenges.cloudflare.com "
      + "https://maps.google.com "
      + "https://www.google.com",

    "worker-src 'self' blob:",

    "object-src 'none'",

    "base-uri 'none'",

    "frame-ancestors 'none'",

    "form-action 'self'",

  ].join("; ");

  return {

    plugins: [react()],

    build: {

      sourcemap: false,
    },

    server: {

      host: "localhost",

      port: 5173,

      strictPort: true,

      proxy,
    },

    preview: {

      host: "localhost",

      port: 5173,

      strictPort: true,

      proxy,

      headers: {

        "Content-Security-Policy-Report-Only":
          csp,

        "X-Content-Type-Options":
          "nosniff",

        "X-Frame-Options":
          "DENY",

        "Referrer-Policy":
          "strict-origin-when-cross-origin",
      },
    },
  };
});
