export interface ChatHistoryEntry {
  contentId: number;
  conclusion: string | null;
  timeDifferenceFormatted: string | null;
  timeDifferenceSeconds: number | null;
  end: string | null;
  answer: string | null;
  fullQuestionPayload: string | null;
  proxyVersion: string | null;
  model: string | null;
  begin: string | null;
  question: string | null;
  kind: string | null;
  beginTs: Date | null;
}

export interface ChatHistory {
  chatId: string;
  entries: ChatHistoryEntry[];
}
