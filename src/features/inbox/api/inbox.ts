import { z } from "zod";
import { http } from "../../../lib/http";
import { noticeSchema, sourceSchema } from "../notice";

export async function fetchNotices() {
  const [sources, notices] = await Promise.all([http.get<unknown>("/sources"), http.get<unknown>("/notices")]);
  return { sources: z.array(sourceSchema).parse(sources.data), notices: z.array(noticeSchema).parse(notices.data) };
}

export const setMuted = (id: string, muted: boolean) => http.put(`/sources/${id}/mute`, { muted });
