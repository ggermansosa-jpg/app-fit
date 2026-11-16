import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "App Fit",
    short_name: "App Fit",
    description: "Dieta, entrenamiento y progreso para dos",
    id: "/",
    start_url: "/",
    scope: "/",
    launch_handler: { client_mode: ["navigate-existing", "auto"] },
    shortcuts: [
      { name: "Entreno de hoy", url: "/?tab=entreno" },
      { name: "Cargar medidas", url: "/?tab=progreso" },
    ],
    display: "standalone",
    background_color: "#f6f6f3",
    theme_color: "#0f8a6c",
    lang: "es-AR",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
