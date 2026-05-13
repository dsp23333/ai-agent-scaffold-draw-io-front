export interface Bookmark {
  id: string;
  title: string;
  messages: BookmarkMessage[];
  diagramXml: string;
  createdAt: number;
  agentId: string;
  agentName: string;
}

export interface BookmarkMessage {
  id: string;
  role: 'user' | 'agent';
  content: string;
  timestamp: number;
}
