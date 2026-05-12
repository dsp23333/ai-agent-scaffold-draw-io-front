const API_BASE_URL = 'http://localhost:8091/api/v1';

export const API = {
  baseUrl: API_BASE_URL,
  queryAiAgentConfigList: `${API_BASE_URL}/query_ai_agent_config_list`,
  createSession: `${API_BASE_URL}/create_session`,
  chat: `${API_BASE_URL}/chat`,
  chatStream: `${API_BASE_URL}/chat_stream`,
};
