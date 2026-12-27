import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import "@fontsource/cormorant-garamond/latin-300.css";
import "@fontsource/eb-garamond/latin-400.css";
import "@fontsource/noto-serif-kr/500.css";
import "@fontsource/noto-serif-kr/700.css";
import "./style.css";

createRoot(document.getElementById("root")!).render(<App />);
