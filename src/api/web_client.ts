// Web API client that replaces Electron IPC calls with HTTP requests
import type {
  ChatSummary,
  UserSettings,
  ContextPathResults,
} from "../lib/schemas";
import type {
  AppOutput,
  Chat,
  ChatResponseEnd,
  ChatProblemsEvent,
  CreateAppParams,
  CreateAppResult,
  ListAppsResponse,
  NodeSystemInfo,
  Message,
  Version,
  SystemDebugInfo,
  LocalModel,
  TokenCountParams,
  TokenCountResult,
  ChatLogsData,
  BranchResult,
  LanguageModelProvider,
  LanguageModel,
  CreateCustomLanguageModelProviderParams,
  CreateCustomLanguageModelParams,
  DoesReleaseNoteExistParams,
  ApproveProposalResult,
  ImportAppResult,
  ImportAppParams,
  RenameBranchParams,
  UserBudgetInfo,
  CopyAppParams,
  App,
  ComponentSelection,
  AppUpgrade,
  ProblemReport,
  EditAppFileReturnType,
  GetAppEnvVarsParams,
  SetAppEnvVarsParams,
} from "../ipc/ipc_client";

class WebApiClient {
  private baseUrl: string;
  private eventListeners: Map<string, Set<(data: any) => void>> = new Map();

  constructor(baseUrl: string = "http://localhost:8080/api") {
    this.baseUrl = baseUrl;
  }

  // Simulate event listening for web environment
  on(event: string, callback: (data: any) => void) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, new Set());
    }
    this.eventListeners.get(event)!.add(callback);
  }

  off(event: string, callback: (data: any) => void) {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.delete(callback);
    }
  }

  private emit(event: string, data: any) {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.forEach(callback => callback(data));
    }
  }

  private async apiCall(endpoint: string, method: string = "GET", data?: any) {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: data ? JSON.stringify(data) : undefined,
    });

    if (!response.ok) {
      throw new Error(`API call failed: ${response.statusText}`);
    }

    return response.json();
  }

  // App management methods
  async createApp(params: CreateAppParams): Promise<CreateAppResult> {
    return this.apiCall("/apps", "POST", params);
  }

  async getApp(appId: string): Promise<App> {
    return this.apiCall(`/apps/${appId}`);
  }

  async listApps(): Promise<ListAppsResponse> {
    return this.apiCall("/apps");
  }

  async deleteApp(appId: string): Promise<void> {
    return this.apiCall(`/apps/${appId}`, "DELETE");
  }

  async renameApp(appId: string, name: string): Promise<void> {
    return this.apiCall(`/apps/${appId}/rename`, "PUT", { name });
  }

  async copyApp(params: CopyAppParams): Promise<App> {
    return this.apiCall("/apps/copy", "POST", params);
  }

  // Chat methods
  async createChat(appId: string, name?: string): Promise<Chat> {
    return this.apiCall("/chats", "POST", { appId, name });
  }

  async getChat(chatId: string): Promise<Chat | null> {
    try {
      return await this.apiCall(`/chats/${chatId}`);
    } catch {
      return null;
    }
  }

  async getChats(appId: string): Promise<ChatSummary[]> {
    return this.apiCall(`/apps/${appId}/chats`);
  }

  // Environment variables
  async getAppEnvVars(params: GetAppEnvVarsParams): Promise<Record<string, string>> {
    return this.apiCall(`/apps/${params.appId}/env-vars`);
  }

  async setAppEnvVars(params: SetAppEnvVarsParams): Promise<void> {
    return this.apiCall(`/apps/${params.appId}/env-vars`, "PUT", { envVars: params.envVars });
  }

  // Settings
  async getUserSettings(): Promise<UserSettings> {
    return this.apiCall("/settings");
  }

  async setUserSettings(settings: Partial<UserSettings>): Promise<UserSettings> {
    return this.apiCall("/settings", "PUT", settings);
  }

  // Environment variables (global)
  async getEnvVars(): Promise<Record<string, string>> {
    return this.apiCall("/env-vars");
  }

  async setEnvVars(envVars: Record<string, string>): Promise<void> {
    return this.apiCall("/env-vars", "PUT", { envVars });
  }

  // Language models
  async getLanguageModels(): Promise<LanguageModel[]> {
    return this.apiCall("/language-models");
  }

  async getLanguageModelProviders(): Promise<LanguageModelProvider[]> {
    return this.apiCall("/language-model-providers");
  }

  // Release notes
  async doesReleaseNoteExist(params: { version: string }): Promise<{ exists: boolean; url?: string }> {
    return this.apiCall(`/release-notes/${params.version}/exists`);
  }

  // Chat streaming with Server-Sent Events
  async streamChat(
    chatId: string,
    message: string,
    contextPaths?: string[],
    requestedComponents?: ComponentSelection[]
  ): Promise<void> {
    const eventSource = new EventSource(
      `${this.baseUrl}/chats/${chatId}/stream?message=${encodeURIComponent(message)}`
    );

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      switch (data.type) {
        case "chunk":
          this.emit("chat:response:chunk", data.payload);
          break;
        case "end":
          this.emit("chat:response:end", data.payload);
          eventSource.close();
          break;
        case "error":
          this.emit("chat:response:error", data.payload);
          eventSource.close();
          break;
        case "output":
          this.emit("app:output", data.payload);
          break;
        case "problems":
          this.emit("chat:problems", data.payload);
          break;
      }
    };

    eventSource.onerror = () => {
      this.emit("chat:response:error", { error: "Connection lost" });
      eventSource.close();
    };
  }

  // System methods
  async restartDyad(): Promise<void> {
    // In web version, this might refresh the page or reconnect
    window.location.reload();
  }

  async reloadEnvPath(): Promise<void> {
    // Web equivalent - might not be needed
    return Promise.resolve();
  }

  async getSystemInfo(): Promise<NodeSystemInfo> {
    return this.apiCall("/system/info");
  }

  // File operations
  async readAppFile(appId: string, filePath: string): Promise<string> {
    return this.apiCall(`/apps/${appId}/files/${encodeURIComponent(filePath)}`);
  }

  async editAppFile(
    appId: string,
    filePath: string,
    content: string
  ): Promise<EditAppFileReturnType> {
    return this.apiCall(`/apps/${appId}/files/${encodeURIComponent(filePath)}`, "PUT", { content });
  }

  // Version control
  async listVersions(appId: string): Promise<Version[]> {
    return this.apiCall(`/apps/${appId}/versions`);
  }

  async revertVersion(appId: string, versionId: string): Promise<void> {
    return this.apiCall(`/apps/${appId}/versions/${versionId}/revert`, "POST");
  }

  // Mock methods for browser environment
  async openExternalUrl(url: string): Promise<void> {
    window.open(url, "_blank");
  }

  async showItemInFolder(path: string): Promise<void> {
    console.log("showItemInFolder not available in web environment:", path);
  }
}

// Create a singleton instance
export const webApiClient = new WebApiClient();

// Export the same interface as IPC client for compatibility
export default webApiClient;
