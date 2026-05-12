'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { DrawIoEmbed, DrawIoEmbedRef } from 'react-drawio';
import ChatPanel from './ChatPanel';
import { getCookie } from '@/utils/cookie';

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
  const [checked, setChecked] = useState(false);
  const iframeReady = useRef(false);
  const pendingXml = useRef<string | null>(null);

  useEffect(() => {
    const userId = getCookie('userId');
    const agentId = getCookie('agentId');
    if (!userId || !agentId) {
      router.replace('/login');
    } else {
      setChecked(true);
    }
  }, [router]);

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

  if (!checked) return null;

  return (
    <div className="flex h-dvh w-full bg-zinc-100 dark:bg-black">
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
      <ChatPanel onDiagramXml={handleDiagramXml} />
    </div>
  );
}
