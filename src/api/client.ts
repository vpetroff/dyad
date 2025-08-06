// Client factory that switches between Electron IPC and Web API
import { webApiClient } from "./web_client";

// Check if we're running in Electron
const isElectron = () => {
  return typeof window !== "undefined" && 
         typeof window.electron !== "undefined";
};

// Check if we're in web build mode
const isWebBuild = () => {
  // This will be defined by vite build config
  try {
    return typeof __WEB_BUILD__ !== "undefined" && __WEB_BUILD__;
  } catch {
    return false;
  }
};

export const getApiClient = () => {
  if (isWebBuild() || !isElectron()) {
    return webApiClient;
  } else {
    // For electron builds, we'll need to import IpcClient dynamically
    // or use a different approach since the constructor is private
    throw new Error("Electron IPC client not available in this context");
  }
};

// For now, always use web client - you can modify this logic as needed
export const apiClient = webApiClient;
