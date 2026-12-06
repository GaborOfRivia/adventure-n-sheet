import { createFileRoute } from "@tanstack/react-router";

// Owlbear Rodeo extension manifest, served with CORS so owlbear.rodeo can fetch it.
export const Route = createFileRoute("/manifest.json")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const origin = new URL(request.url).origin;
        const manifest = {
          name: "D&D 5e Karakterlap",
          version: "1.0.0",
          manifest_version: 1,
          description: "D&D 5e (2024) karakterlap automatikus 3D kockadobással.",
          author: "Nagy Gábor",
          homepage_url: origin,
          icon: `${origin}/icon.svg`,
          action: {
            title: "Karakterlap",
            icon: `${origin}/icon.svg`,
            popover: `${origin}/`,
            height: 720,
            width: 440,
          },
          background_url: `${origin}/background`,
        };
        return new Response(JSON.stringify(manifest, null, 2), {
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Cache-Control": "no-cache",
          },
        });
      },
    },
  },
});
