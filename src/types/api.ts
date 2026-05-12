export interface ApiResponse<T> {
  code: string;
  info: string;
  data: T | null;
}

export interface AiAgentConfig {
  agentId: string;
  agentName: string;
  agentDesc: string;
}

export interface CreateSessionData {
  sessionId: string;
}

export interface ChatData {
  content: string;
}
