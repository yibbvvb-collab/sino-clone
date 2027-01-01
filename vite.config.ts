import { readdirSync } from "node:fs";
import tailwind from "@tailwindcss/vite";
export default {
  base: "/sino-clone/",
  plugins: [tailwind()],
  define: {
    __artFiles__: JSON.stringify(
      readdirSync("public/assets", { recursive: true })
        .map(String)
        .map((p) => p.replaceAll("\\", "/"))
        .filter((p) => p.endsWith(".png")),
    ),
  },
};
