import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "Mabi Finanças",
        short_name: "Mabi Finanças",
        description: "Controle financeiro simples e eficiente",
        start_url: "/",
        display: "standalone",
        background_color: "#eaeef3",
        theme_color: "#eaeef3",
        icons: [
            { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
            { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
            { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
    };
}
