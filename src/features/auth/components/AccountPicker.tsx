import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { LoadingOverlay } from "../../../components/LoadingOverlay";
import { Note } from "../../../components/Note";
import { useSnackbar } from "../../../components/Snackbar";
import { Button } from "../../../components/ui";
import { norm } from "../../../lib/format.ts";
import { loginAs } from "../api/auth";
import { useAccounts } from "../hooks/useAccounts";

/** Bấm tên là vào luôn, không cần mã. */
export function AccountPicker({ currentId, onDone }: { currentId?: string; onDone: () => void }) {
  const { openSnackbar } = useSnackbar();
  const accounts = useAccounts();
  const [query, setQuery] = useState("");
  const pick = useMutation({
    mutationFn: loginAs,
    onSuccess: onDone,
    onError: () => openSnackbar({ text: "Không vào được tài khoản này, thử lại sau" }),
  });

  if (accounts.isPending) return <p role="status" className="text-sm text-muted-foreground">Đang tải danh sách…</p>;
  if (!accounts.data) return (
    <div className="grid gap-3">
      <Note danger>Chưa tải được danh sách tài khoản.</Note>
      <Button secondary onClick={() => void accounts.refetch()}>Thử lại</Button>
    </div>
  );
  if (!accounts.data.length) return <Note>Chưa có tài khoản nào được duyệt.</Note>;
  const found = accounts.data.filter(a => norm(`${a.name} ${a.employeeCode}`).includes(norm(query)));
  return (
    <div className="grid gap-3">
      {pick.isPending && <LoadingOverlay label="Đang đăng nhập…" />}
      <input
        type="search"
        aria-label="Tìm tên hoặc mã nhân viên"
        placeholder="Tìm tên hoặc mã nhân viên"
        autoComplete="off"
        className="h-12 w-full rounded-xl border border-input bg-transparent px-4 text-base placeholder:text-muted-foreground outline-none focus:border-foreground/80"
        value={query}
        onChange={e => setQuery(e.target.value)}
      />
      {!found.length && <p role="status" className="text-sm text-muted-foreground">Không tìm thấy ai khớp.</p>}
      {found.length > 0 && <ul key={query} className="max-h-80 divide-y divide-border overflow-y-auto rounded-xl border border-border">
        {found.map(({ id, name, employeeCode }) => (
          <li key={id}>
            <button
              type="button"
              className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 px-4 py-2 text-left text-base focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-default lg:text-sm"
              aria-current={id === currentId || undefined}
              disabled={id === currentId || pick.isPending}
              onClick={() => pick.mutate(id)}
            >
              <span className="min-w-0 break-words">{name || "(Chưa có tên)"}</span>
              <span className="flex-none text-sm text-muted-foreground">{id === currentId ? "Đang dùng" : employeeCode}</span>
            </button>
          </li>
        ))}
      </ul>}
    </div>
  );
}
