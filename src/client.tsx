import OBR from "@owlbear-rodeo/sdk";
import { StartClient } from "@tanstack/react-start/client";
import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { initializeOwlbear } from "./lib/obr";

// The Owlbear SDK must listen for the host's ready event before React hydration.
initializeOwlbear(OBR);
hydrateRoot(document, <StrictMode><StartClient /></StrictMode>);
