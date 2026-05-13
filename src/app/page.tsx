'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { DrawIoEmbed, DrawIoEmbedRef } from 'react-drawio';
import ChatPanel, { ChatPanelRef } from './ChatPanel';
import BookmarkSidebar from './BookmarkSidebar';
import { getCookie } from '@/utils/cookie';
import { loadBookmarks, saveBookmarks } from '@/utils/storage';
import type { Bookmark } from '@/types/bookmark';

function fixXmlLabels(xml: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, 'text/xml');

  const parserError = doc.querySelector('parsererror');
  if (parserError) return xml;

  const labelMap = new Map<string, string>();
  const objects = doc.querySelectorAll('object');
  objects.forEach((obj) => {
    const id = obj.getAttribute('id');
    const label = obj.getAttribute('label');
    if (id && label) labelMap.set(id, label);
    obj.remove();
  });

  const mxCells = doc.querySelectorAll('mxCell');
  mxCells.forEach((cell) => {
    const id = cell.getAttribute('id');
    if (id && labelMap.has(id)) {
      cell.setAttribute('value', labelMap.get(id)!);
    }
  });

  return new XMLSerializer().serializeToString(doc);
}

export default function Home() {
  const router = useRouter();
  const drawioRef = useRef<DrawIoEmbedRef>(null);
  const chatRef = useRef<ChatPanelRef>(null);
  const [checked, setChecked] = useState(false);
  const iframeReady = useRef(false);
  const pendingXml = useRef<string | null>(null);

  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [activeBookmarkId, setActiveBookmarkId] = useState<string | null>(null);
  const [bmSidebarCollapsed, setBmSidebarCollapsed] = useState(true);

  useEffect(() => {
    const userId = getCookie('userId');
    const agentId = getCookie('agentId');
    if (!userId || !agentId) {
      router.replace('/login');
    } else {
      setChecked(true);
      setBookmarks(loadBookmarks());
    }
  }, [router]);

  useEffect(() => {
    if (checked) {
      saveBookmarks(bookmarks);
    }
  }, [bookmarks, checked]);

  const doLoad = useCallback((xml: string) => {
    if (drawioRef.current) {
      drawioRef.current.load({ xml: fixXmlLabels(xml) });
    }
  }, []);

  const handleDiagramXml = useCallback((xml: string) => {
    if (iframeReady.current) {
      doLoad(xml);
    } else {
      pendingXml.current = xml;
    }
  }, [doLoad]);

  const handleIframeLoad = useCallback(() => {
    iframeReady.current = true;
    if (pendingXml.current) {
      doLoad(pendingXml.current);
      pendingXml.current = null;
    }
  }, [doLoad]);

  const handleBookmarkSave = useCallback(
    (data: { title: string; messages: Bookmark['messages']; diagramXml: string }) => {
      const agentId = getCookie('agentId') || '';
      const agentName = getCookie('agentName') || 'AI 助手';
      const newBm: Bookmark = {
        id: `bm-${Date.now()}`,
        title: data.title,
        messages: data.messages,
        diagramXml: data.diagramXml,
        createdAt: Date.now(),
        agentId,
        agentName,
      };

      setBookmarks((prev) => {
        const next = [newBm, ...prev];
        return next.length > 50 ? next.slice(0, 50) : next;
      });
      setActiveBookmarkId(newBm.id);
    },
    [],
  );

  const handleBookmarkSelect = useCallback(
    (bm: Bookmark) => {
      setActiveBookmarkId(bm.id);
      chatRef.current?.loadBookmark(bm.messages);
      doLoad(bm.diagramXml);
    },
    [doLoad],
  );

  const handleBookmarkDelete = useCallback(
    (id: string) => {
      setBookmarks((prev) => prev.filter((b) => b.id !== id));
      if (activeBookmarkId === id) {
        setActiveBookmarkId(null);
      }
    },
    [activeBookmarkId],
  );

  const handleNewConversation = useCallback(() => {
    setActiveBookmarkId(null);
    chatRef.current?.reset();
  }, []);

  if (!checked) return null;

  return (
    <div className="flex h-dvh w-full bg-zinc-100 dark:bg-black">
      <BookmarkSidebar
        collapsed={bmSidebarCollapsed}
        onToggle={() => setBmSidebarCollapsed(!bmSidebarCollapsed)}
        bookmarks={bookmarks}
        activeId={activeBookmarkId}
        onSelect={handleBookmarkSelect}
        onDelete={handleBookmarkDelete}
        onNew={handleNewConversation}
      />
      <div className="flex flex-1 min-w-0 items-center justify-center p-3">
        <div className="h-full w-full overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-zinc-200/60 dark:bg-zinc-900 dark:ring-zinc-800">
          <DrawIoEmbed
            ref={drawioRef}
            onLoad={handleIframeLoad}
            urlParameters={{
              ui: 'kennedy',
              spin: true,
              libraries: true,
              saveAndExit: true,
            }}
          />
        </div>
      </div>
      <ChatPanel
        ref={chatRef}
        onDiagramXml={handleDiagramXml}
        onBookmarkSave={handleBookmarkSave}
      />
    </div>
  );
}
