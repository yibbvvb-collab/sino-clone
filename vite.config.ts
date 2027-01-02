import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import tailwind from "@tailwindcss/vite";

function artwork() {
  const root = resolve("public/assets");
  const paths = readdirSync(root, { recursive: true, encoding: "utf8" });
  return Object.fromEntries(
    paths
      .filter((path) => /\.(png|jpe?g|webp)$/i.test(path))
      .map((path) => [
        path.replaceAll("\\", "/"),
        createHash("sha256")
          .update(readFileSync(resolve(root, path)))
          .digest("hex")
          .slice(0, 12),
      ]),
  );
}
export default defineConfig({
  base: "/sino-clone/",
  plugins: [
    tailwind(),
    {
      name: "game-artwork",
      configureServer(server) {
        server.middlewares.use(
          server.config.base + "artwork.json",
          (_req, res) => {
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify(artwork()));
          },
        );
      },
      generateBundle() {
        this.emitFile({
          type: "asset",
          fileName: "artwork.json",
          source: JSON.stringify(artwork()),
        });
      },
    },
  ],
});
