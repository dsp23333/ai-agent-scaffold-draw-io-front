'use client';

import type { Bookmark } from '@/types/bookmark';

interface BookmarkSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  bookmarks: Bookmark[];
  activeId: string | null;
  onSelect: (bm: Bookmark) => void;
  onDelete: (id: string) => void;
  onNew: () => void;
}

export default function BookmarkSidebar({
  collapsed,
  onToggle,
  bookmarks,
  activeId,
  onSelect,
  onDelete,
  onNew,
}: BookmarkSidebarProps) {
  return (
    <>
      {collapsed && (
        <button
          onClick={onToggle}
          className="group flex h-10 w-10 shrink-0 items-center justify-center border-r border-zinc-200 bg-white transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800"
          title="展开书签"
        >
          <svg className="h-5 w-5 text-zinc-400 transition-colors group-hover:text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
          </svg>
        </button>
      )}

      <div
        className={`flex flex-col border-r border-zinc-200 bg-white transition-all duration-300 ease-in-out dark:border-zinc-800 dark:bg-zinc-900 ${
          collapsed ? 'w-0 overflow-hidden border-r-0' : 'w-64'
        }`}
      >
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-zinc-200/80 px-3 dark:border-zinc-800">
          <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">对话书签</span>
          <div className="flex items-center gap-1">
            <button
              onClick={onNew}
              className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-indigo-500 dark:hover:bg-zinc-800"
              title="新建对话"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
            <button
              onClick={onToggle}
              className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
              title="收起书签"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {bookmarks.length === 0 ? (
            <div className="px-3 py-8 text-center text-xs text-zinc-400">
              暂无书签，开始对话后将自动保存
            </div>
          ) : (
            <div className="py-1">
              {bookmarks.map((bm) => (
                <div
                  key={bm.id}
                  className={`group flex items-center gap-2 px-3 py-2.5 cursor-pointer transition-colors ${
                    activeId === bm.id
                      ? 'bg-indigo-50 dark:bg-indigo-950/30'
                      : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/50'
                  }`}
                  onClick={() => onSelect(bm)}
                >
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-xs font-medium truncate ${
                        activeId === bm.id
                          ? 'text-indigo-600 dark:text-indigo-300'
                          : 'text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      {bm.title}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-zinc-400">
                      <span>{bm.agentName}</span>
                      <span>·</span>
                      <span>{new Date(bm.createdAt).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(bm.id);
                    }}
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded opacity-0 transition-opacity group-hover:opacity-100 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
                    title="删除书签"
                  >
                    <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
