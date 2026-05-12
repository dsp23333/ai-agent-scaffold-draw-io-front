import { API } from '@/config/api-config';
import type {
  ApiResponse,
  AiAgentConfig,
  CreateSessionData,
  ChatData,
} from '@/types/api';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${res.statusText}`);
  }
  return res.json();
}

export async function queryAiAgentConfigList(): Promise<
  ApiResponse<AiAgentConfig[]>
> {
  return request<ApiResponse<AiAgentConfig[]>>(API.queryAiAgentConfigList);
}

export async function createSession(
  agentId: string,
  userId: string,
): Promise<ApiResponse<CreateSessionData>> {
  const url = `${API.createSession}?agentId=${encodeURIComponent(agentId)}&userId=${encodeURIComponent(userId)}`;
  return request<ApiResponse<CreateSessionData>>(url);
}

export async function chat(
  agentId: string,
  userId: string,
  message: string,
  sessionId?: string,
): Promise<ApiResponse<ChatData>> {
  const body = new URLSearchParams();
  body.set('agentId', agentId);
  body.set('userId', userId);
  body.set('message', message);
  if (sessionId) body.set('sessionId', sessionId);

  return request<ApiResponse<ChatData>>(API.chat, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
}

export async function chatStream(
  agentId: string,
  userId: string,
  sessionId: string,
  message: string,
  onChunk: (text: string) => void,
  onDone: () => void,
  onError: (err: Error) => void,
): Promise<AbortController> {
  const controller = new AbortController();

  const body = new URLSearchParams();
  body.set('agentId', agentId);
  body.set('userId', userId);
  body.set('sessionId', sessionId);
  body.set('message', message);

  try {
    const res = await fetch(API.chatStream, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    }

    const reader = res.body?.getReader();
    if (!reader) throw new Error('ReadableStream not supported');

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split('\n\n');

      for (let i = 0; i < parts.length - 1; i++) {
        const line = parts[i].trim();
        if (line.startsWith('data:')) {
          onChunk(line.slice(5));
        }
      }
      buffer = parts[parts.length - 1];
    }

    if (buffer.trim().startsWith('data:')) {
      onChunk(buffer.trim().slice(5));
    }

    onDone();
  } catch (err) {
    if ((err as Error).name === 'AbortError') return controller;
    onError(err as Error);
  }

  return controller;
}
