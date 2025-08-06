import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// Simple test component to verify web version works
function SimpleApp() {
  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <h1>🌐 Dyad Web Version</h1>
      <p>The web version is starting up...</p>
      <p>Environment: {import.meta.env.MODE}</p>
      <p>Build type: Web</p>
      
      <div style={{ marginTop: "20px", padding: "15px", backgroundColor: "#f0f0f0", borderRadius: "5px" }}>
        <h3>Next Steps:</h3>
        <ul>
          <li>✅ Web server is running</li>
          <li>✅ React is loading</li>
          <li>🔄 Need to implement backend API</li>
          <li>🔄 Need to resolve path alias imports</li>
        </ul>
      </div>
    </div>
  );
}

const rootElement = document.getElementById("root");
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <SimpleApp />
    </StrictMode>
  );
}
