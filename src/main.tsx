import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import "@fontsource/hahmlet/700.css";
import "./style.css";

createRoot(document.getElementById("root")!).render(<App />);
