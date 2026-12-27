import "@fontsource/atkinson-hyperlegible/400.css";
import "@fontsource/jersey-10/latin-400.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./ui/App";
import { Boundary } from "./ui/Boundary";
import "./ui/style.css";

createRoot(document.getElementById("root")!).render(<StrictMode><Boundary><App /></Boundary></StrictMode>);
