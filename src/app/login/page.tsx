'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { queryAiAgentConfigList } from '@/api/agent';
import { setCookie } from '@/utils/cookie';
import type { AiAgentConfig } from '@/types/api';

export default function LoginPage() {
  const router = useRouter();
  const [agents, setAgents] = useState<AiAgentConfig[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<string>('');
  const [userId, setUserId] = useState('user001');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    queryAiAgentConfigList()
      .then((res) => {
        if (res.code === '0000' && res.data) {
          setAgents(res.data);
          if (res.data.length > 0) setSelectedAgent(res.data[0].agentId);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleLogin = () => {
    if (!selectedAgent || !userId.trim()) return;
    const agent = agents.find((a) => a.agentId === selectedAgent);
    setCookie('userId', userId.trim());
    setCookie('agentId', selectedAgent);
    setCookie('agentName', agent?.agentName ?? '');
    router.push('/');
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-zinc-100 p-4 dark:bg-black">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm ring-1 ring-zinc-200/60 dark:bg-zinc-900 dark:ring-zinc-800">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-lg font-bold text-white shadow-md shadow-indigo-500/20">
            AI
          </div>
          <h1 className="text-xl font-semibold text-zinc-800 dark:text-zinc-100">
            AI 智能体工作台
          </h1>
          <p className="mt-1 text-sm text-zinc-400">选择智能体开始对话</p>
        </div>

        <div className="space-y-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-zinc-600 dark:text-zinc-400">
              用户标识
            </label>
            <input
              type="text"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder="输入用户 ID"
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm outline-none transition-all placeholder:text-zinc-300 focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-500/10 dark:border-zinc-700 dark:bg-zinc-800 dark:focus:border-indigo-500/50 dark:focus:bg-zinc-800"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-zinc-600 dark:text-zinc-400">
              选择智能体
            </label>
            {loading ? (
              <div className="flex items-center justify-center py-6">
                <div className="flex items-center gap-1">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-zinc-300 dark:bg-zinc-500" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-zinc-300 [animation-delay:0.15s] dark:bg-zinc-500" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-zinc-300 [animation-delay:0.3s] dark:bg-zinc-500" />
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {agents.map((agent) => (
                  <button
                    key={agent.agentId}
                    onClick={() => setSelectedAgent(agent.agentId)}
                    className={`w-full rounded-xl border px-4 py-3 text-left transition-all ${
                      selectedAgent === agent.agentId
                        ? 'border-indigo-300 bg-indigo-50 ring-2 ring-indigo-500/10 dark:border-indigo-500/50 dark:bg-indigo-950/30'
                        : 'border-zinc-200 bg-white hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:hover:bg-zinc-750'
                    }`}
                  >
                    <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">
                      {agent.agentName}
                    </div>
                    <div className="mt-0.5 text-xs text-zinc-400">
                      {agent.agentDesc}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={handleLogin}
            disabled={!selectedAgent || !userId.trim() || loading}
            className="mt-2 flex h-11 w-full items-center justify-center rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-sm font-semibold text-white shadow-sm shadow-indigo-500/25 transition-all hover:from-indigo-600 hover:to-purple-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
          >
            进入工作台
          </button>
        </div>
      </div>
    </div>
  );
}
