import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import "@fontsource/cinzel/latin-500.css";
import "@fontsource/noto-serif-kr/500.css";
import "@fontsource/noto-serif-kr/700.css";
import "./style.css";

createRoot(document.getElementById("root")!).render(<App />);
