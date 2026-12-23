import { StartClient } from "@tanstack/react-start/client";
import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { getOBR } from "./lib/obr";

// Begin the SDK handshake early, but never let SDK initialization block hydration.
void getOBR();
hydrateRoot(document, <StrictMode><StartClient /></StrictMode>);
