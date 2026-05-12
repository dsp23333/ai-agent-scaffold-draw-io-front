'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { createSession, chat } from '@/api/agent';
import { getCookie } from '@/utils/cookie';

interface Message {
  id: string;
  role: 'user' | 'agent';
  content: string;
  timestamp: number;
}

interface ChatPanelProps {
  onDiagramXml?: (xml: string) => void;
}

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
}

export default function ChatPanel({ onDiagramXml }: ChatPanelProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [initDone, setInitDone] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    if (!collapsed) {
      setTimeout(scrollToBottom, 350);
    }
  }, [collapsed, scrollToBottom]);

  useEffect(() => {
    const userId = getCookie('userId');
    const agentId = getCookie('agentId');
    if (!userId || !agentId) return;

    createSession(agentId, userId)
      .then((res) => {
        if (res.code === '0000' && res.data) {
          setSessionId(res.data.sessionId);
          setInitDone(true);
          setMessages([
            {
              id: 'welcome',
              role: 'agent',
              content: '会话已创建，请问有什么可以帮助你的？',
              timestamp: Date.now(),
            },
          ]);
        }
      })
      .catch(() => {
        setInitDone(true);
      });
  }, []);

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text || sending || !sessionId) return;

    const agentId = getCookie('agentId');
    const userId = getCookie('userId');
    if (!agentId || !userId) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await chat(agentId, userId, text, sessionId);
      if (res.code === '0000' && res.data) {
        const agentMsg: Message = {
          id: `a-${Date.now()}`,
          role: 'agent',
          content: res.data.content,
          timestamp: Date.now(),
        };
        setMessages((prev) => [...prev, agentMsg]);

        if (onDiagramXml && res.data.content.includes('<mxfile')) {
          const raw = res.data.content;
          const start = raw.indexOf('<mxfile');
          const end = raw.lastIndexOf('</mxfile>');
          if (start !== -1 && end !== -1) {
            let xml = raw.slice(start, end + '</mxfile>'.length).trim();

            const fenceStart = xml.indexOf('```');
            if (fenceStart !== -1) {
              xml = xml.slice(fenceStart + 3);
              const nl = xml.indexOf('\n');
              if (nl !== -1) xml = xml.slice(nl + 1);
              const fenceEnd = xml.lastIndexOf('```');
              if (fenceEnd !== -1) xml = xml.slice(0, fenceEnd);
              xml = xml.trim();
            }

            onDiagramXml(xml);
          }
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'agent',
            content: `请求失败：${res.info}`,
            timestamp: Date.now(),
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'agent',
          content: '网络异常，请稍后重试',
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setSending(false);
    }
  }, [input, sending, sessionId, onDiagramXml]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend],
  );

  const agentName = getCookie('agentName') || 'AI 助手';

  return (
    <>
      {collapsed && (
        <button
          onClick={() => setCollapsed(false)}
          className="group flex h-10 w-10 shrink-0 items-center justify-center border-l border-zinc-200 bg-white transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800"
          title="展开对话"
        >
          <svg
            className="h-5 w-5 text-zinc-400 transition-colors group-hover:text-indigo-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
            />
          </svg>
        </button>
      )}

      <div
        className={`flex flex-col border-l border-zinc-200 bg-zinc-50/50 transition-all duration-300 ease-in-out dark:border-zinc-800 dark:bg-zinc-950 ${
          collapsed ? 'w-0 overflow-hidden border-l-0' : 'w-96'
        }`}
      >
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-zinc-200/80 bg-white px-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-xs font-bold text-white shadow-sm shadow-indigo-500/20">
              AI
            </div>
            <div>
              <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">
                {agentName}
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span className="text-[11px] text-zinc-400">在线</span>
              </div>
            </div>
          </div>
          <button
            onClick={() => setCollapsed(true)}
            className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
            title="收起对话"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        <div ref={listRef} className="flex-1 overflow-y-auto px-4 py-4">
          <div className="space-y-5">
            {!initDone && (
              <div className="flex justify-center py-8">
                <div className="flex items-center gap-1">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-zinc-300 dark:bg-zinc-500" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-zinc-300 [animation-delay:0.15s] dark:bg-zinc-500" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-zinc-300 [animation-delay:0.3s] dark:bg-zinc-500" />
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${
                  msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                }`}
              >
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                    msg.role === 'user'
                      ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-300'
                      : 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-sm shadow-indigo-500/20'
                  }`}
                >
                  {msg.role === 'user' ? '我' : 'AI'}
                </div>
                <div
                  className={`flex max-w-[75%] flex-col gap-0.5 ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'rounded-tr-md bg-indigo-500 text-white shadow-sm shadow-indigo-500/15'
                        : 'rounded-tl-md bg-white text-zinc-700 shadow-sm ring-1 ring-zinc-200/60 dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700/60'
                    }`}
                  >
                    {msg.content}
                  </div>
                  <span className="px-1 text-[10px] text-zinc-300 dark:text-zinc-600">
                    {formatTime(msg.timestamp)}
                  </span>
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex gap-2.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-[11px] font-semibold text-white shadow-sm shadow-indigo-500/20">
                  AI
                </div>
                <div className="rounded-2xl rounded-tl-md bg-white px-4 py-3 shadow-sm ring-1 ring-zinc-200/60 dark:bg-zinc-800 dark:ring-zinc-700/60">
                  <div className="flex items-center gap-1">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-zinc-300 dark:bg-zinc-500" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-zinc-300 [animation-delay:0.15s] dark:bg-zinc-500" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-zinc-300 [animation-delay:0.3s] dark:bg-zinc-500" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-zinc-200/80 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={sessionId ? '输入消息，按 Enter 发送...' : '正在连接...'}
              disabled={sending || !sessionId}
              className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm outline-none transition-all placeholder:text-zinc-300 focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-500/10 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:placeholder:text-zinc-500 dark:focus:border-indigo-500/50 dark:focus:bg-zinc-800 dark:focus:ring-indigo-500/10"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || sending || !sessionId}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500 text-white shadow-sm shadow-indigo-500/25 transition-all hover:bg-indigo-600 hover:shadow-indigo-500/30 active:scale-95 disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-400 disabled:shadow-none dark:disabled:bg-zinc-700 dark:disabled:text-zinc-500"
            >
              <svg className="h-4 w-4 -translate-x-px translate-y-px" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
