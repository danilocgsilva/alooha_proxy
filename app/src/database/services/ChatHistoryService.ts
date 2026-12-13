import { AppDataSource } from "../dataSource.js";
import { ChatData } from "../../types/ChatData.js";
import { ChatHistory, ChatHistoryEntry } from "../../types/ChatHistory.js";
import LogImplementation from "../../server_domain/LogImplementation.js";

export default class ChatHistoryService {
  private logWritter: LogImplementation;

  constructor(dataSource = AppDataSource) {
    this.logWritter = new LogImplementation();
    this.dataSource = dataSource;
  }

  private dataSource;

  public async getChatHistory(limit: number, offset: number = 0): Promise<ChatHistory[]> {
    const sql = `
      WITH chat_page AS (
          SELECT
              lv_chat.string_meta_value AS chat_id,
              MAX(to_timestamp(lv_begin.string_meta_value::double precision)) AS chat_last_activity
          FROM meta_names mn_chat
          JOIN long_text_meta_value lv_chat
            ON lv_chat.meta_names_id = mn_chat.id
          JOIN meta_names mn_begin
            ON mn_begin.content_id = mn_chat.content_id
           AND mn_begin.meta_name  = 'begin'
          JOIN long_text_meta_value lv_begin
            ON lv_begin.meta_names_id = mn_begin.id
          WHERE mn_chat.meta_name = 'chatId'
            AND lv_chat.string_meta_value IS NOT NULL
          GROUP BY lv_chat.string_meta_value
          ORDER BY chat_last_activity DESC, chat_id ASC
          LIMIT $1 OFFSET $2
      )
      SELECT
          p.chat_id,
          p.content_id,
          MAX(p.string_meta_value) FILTER (WHERE p.meta_name = 'conclusion')                 AS conclusion,
          MAX(p.string_meta_value) FILTER (WHERE p.meta_name = 'time_difference_formatted') AS time_difference_formatted,
          MAX(p.string_meta_value) FILTER (WHERE p.meta_name = 'time_difference_seconds')   AS time_difference_seconds,
          MAX(p.string_meta_value) FILTER (WHERE p.meta_name = 'end')                       AS "end",
          MAX(p.string_meta_value) FILTER (WHERE p.meta_name = 'answer')                    AS answer,
          MAX(p.string_meta_value) FILTER (WHERE p.meta_name = 'full_question_payload')     AS full_question_payload,
          MAX(p.string_meta_value) FILTER (WHERE p.meta_name = 'proxy_version')             AS proxy_version,
          MAX(p.string_meta_value) FILTER (WHERE p.meta_name = 'model')                     AS model,
          MAX(p.string_meta_value) FILTER (WHERE p.meta_name = 'begin')                     AS "begin",
          MAX(p.string_meta_value) FILTER (WHERE p.meta_name = 'question')                  AS question,
          MAX(p.string_meta_value) FILTER (WHERE p.meta_name = 'kind')                      AS kind,
          MAX(to_timestamp(p.string_meta_value::double precision))
              FILTER (WHERE p.meta_name = 'begin')                                          AS begin_ts
      FROM (
          SELECT
              mn.content_id,
              mn.meta_name,
              lv.string_meta_value,
              chat_lv.string_meta_value AS chat_id
          FROM meta_names mn
          JOIN long_text_meta_value lv
            ON lv.meta_names_id = mn.id
          JOIN meta_names chat_mn
            ON chat_mn.content_id = mn.content_id
           AND chat_mn.meta_name  = 'chatId'
          JOIN long_text_meta_value chat_lv
            ON chat_lv.meta_names_id = chat_mn.id
          WHERE chat_lv.string_meta_value IN (SELECT chat_id FROM chat_page)
            AND mn.meta_name IN (
                'conclusion','time_difference_formatted','time_difference_seconds',
                'end','answer','chatId','full_question_payload','proxy_version',
                'model','begin','question','kind'
            )
      ) p
      GROUP BY p.chat_id, p.content_id
      ORDER BY p.chat_id ASC, begin_ts ASC;
    `;

    const rows: RawChatHistoryRow[] = await this.dataSource.query(sql, [limit, offset]);

    const chatMap = new Map<string, ChatHistory>();

    for (const row of rows) {
      if (!chatMap.has(row.chat_id)) {
        chatMap.set(row.chat_id, { chatId: row.chat_id, entries: [] });
      }

      const entry: ChatHistoryEntry = {
        contentId: Number(row.content_id),
        conclusion: row.conclusion ?? null,
        timeDifferenceFormatted: row.time_difference_formatted ?? null,
        timeDifferenceSeconds: row.time_difference_seconds != null ? Number(row.time_difference_seconds) : null,
        end: row.end ?? null,
        answer: row.answer ?? null,
        fullQuestionPayload: row.full_question_payload ?? null,
        proxyVersion: row.proxy_version ?? null,
        model: row.model ?? null,
        begin: row.begin ?? null,
        question: row.question ?? null,
        kind: row.kind ?? null,
        beginTs: row.begin_ts ? new Date(row.begin_ts) : null,
      };

      chatMap.get(row.chat_id)!.entries.push(entry);
    }

    return Array.from(chatMap.values());
  }
}

interface RawChatHistoryRow {
  chat_id: string;
  content_id: string;
  conclusion: string | null;
  time_difference_formatted: string | null;
  time_difference_seconds: string | null;
  end: string | null;
  answer: string | null;
  full_question_payload: string | null;
  proxy_version: string | null;
  model: string | null;
  begin: string | null;
  question: string | null;
  kind: string | null;
  begin_ts: string | null;
}