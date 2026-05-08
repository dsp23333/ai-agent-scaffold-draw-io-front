'use client';

import { DrawIoEmbed } from 'react-drawio';
import ChatPanel from './ChatPanel';

export default function Home() {
  return (
    <div className="flex h-dvh w-full bg-zinc-100 dark:bg-black">
      <div className="flex flex-1 min-w-0 items-center justify-center p-3">
        <div className="h-full w-full overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-zinc-200/60 dark:bg-zinc-900 dark:ring-zinc-800">
          <DrawIoEmbed
            urlParameters={{
              ui: 'kennedy',
              spin: true,
              libraries: true,
              saveAndExit: true,
            }}
          />
        </div>
      </div>
      <ChatPanel />
    </div>
  );
}
