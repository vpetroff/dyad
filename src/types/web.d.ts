// Global type definitions for web build
declare global {
  const __WEB_BUILD__: boolean;
  const __ELECTRON_BUILD__: boolean;
  
  interface Window {
    electron?: {
      ipcRenderer: any;
    };
  }
}

export {};
