import { z } from "zod";
import { readUserCache, writeUserCache } from "../../lib/session.ts";
import { noticeSchema, sourceSchema } from "./notice.ts";

const cacheSchema = z.object({
  notices: z.array(noticeSchema).catch([]),
  sources: z.array(sourceSchema).catch([]),
});
export type Cache = z.infer<typeof cacheSchema>;

// Cache offline để mở app có ngay dữ liệu cũ trong lúc chờ mạng.
export function loadCache(): Cache {
  try {
    return cacheSchema.parse(JSON.parse(readUserCache() ?? "{}"));
  } catch {
    return { notices: [], sources: [] };
  }
}

export const saveCache = ({ notices, sources }: Cache) => writeUserCache(JSON.stringify({ notices, sources }));
