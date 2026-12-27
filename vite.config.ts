import { defineConfig } from "vite";

// GitHub Pages는 /저장소이름/ 아래에서 열리므로 상대 경로를 쓴다. mpa는 없는 파일에 index.html 대신 404를 준다.
export default defineConfig({ base: "./", appType: "mpa", preview: { port: 5180 } });
