import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { AppNav } from "./components/AppNav";
import { InboxSkeleton } from "./components/InboxSkeleton";
import { NoticeDetail } from "./components/NoticeDetail";
import { SnackbarProvider, useSnackbar } from "./components/Snackbar";
import { useApps } from "./hooks/useApps";
import { useInbox } from "./hooks/useInbox";
import { useNow } from "./hooks/useNow";
import { useScrollTop } from "./hooks/useScrollTop";
import { SHEET_EDIT_URL } from "./lib/catalog";
import { tabTitles, type Tab } from "./lib/constants";
import { todayLabel } from "./lib/format";
import type { Notice } from "./lib/inboxStore";
import { loginToken } from "./lib/loginToken";
import { AppsPage } from "./pages/AppsPage";
import { InboxPage } from "./pages/InboxPage";
import { LoginPage } from "./pages/LoginPage";
import { PendingPage } from "./pages/PendingPage";
import { SettingsPage } from "./pages/SettingsPage";
import { SourcesPage } from "./pages/SourcesPage";

function Hub() {
  const { openSnackbar } = useSnackbar();
  const { me, notices, sources, offline, signedOut, loading, srcOf, refresh, sessionChanged, setDone, toggleMuted } = useInbox();
  const apps = useApps();
  const now = useNow();
  const { showTop, toTop } = useScrollTop();

  // State giao diện giữ ở đây để đổi tab rồi quay lại không mất bộ lọc.
  const [linkToken, setLinkToken] = useState(() => loginToken(window.location.search));
  const [tab, setTab] = useState<Tab>("inbox");
  const [app, setApp] = useState<string | null>(null);
  const [dayLimit, setDayLimit] = useState(2);
  const [selected, setSelected] = useState<number | null>(null);
  const detailTrigger = useRef<HTMLButtonElement | null>(null);
  const activeFilterButton = useRef<HTMLButtonElement>(null);
  const activeTabButton = useRef<HTMLButtonElement>(null);

  const openDetail = useCallback((notice: Notice, button: HTMLButtonElement) => {
    detailTrigger.current = button;
    setSelected(notice.id);
  }, []);

  const toggleDone = useCallback(async (n: Notice) => {
    const done = !n.done;
    const save = async (value: boolean, saved: () => void) => {
      if (await setDone(n.id, value)) return saved();
      openSnackbar({ text: "Không lưu được trạng thái.", action: { text: "Thử lại", onClick: () => void save(value, saved) } });
    };
    const inList = document.activeElement?.closest("li");
    await save(done, () => {
      openSnackbar({
        text: done ? "Đã đánh dấu đã xử lý" : "Đã đánh dấu chưa xử lý",
        duration: 6000,
        action: { text: "Hoàn tác", onClick: () => void save(!done, () => {}) },
      });
      // Mục vừa đánh dấu rời danh sách, đừng để mất luôn focus của người dùng bàn phím.
      const focused = document.activeElement;
      if (inList && (focused === document.body || inList.contains(focused))) activeFilterButton.current?.focus({ preventScroll: true });
    });
  }, [setDone, openSnackbar]);

  const openSource = (id: string) => {
    setApp(id);
    setTab("inbox");
    window.scrollTo(0, 0);
  };

  const sel = notices.find(n => n.id === selected) ?? null;
  const closeDetail = () => setSelected(null);
  // Đóng chi tiết thì trả focus về chỗ đã mở (nút notice, filter hoặc tab).
  useLayoutEffect(() => {
    const trigger = detailTrigger.current;
    if (sel || !trigger) return;
    detailTrigger.current = null;
    if (tab !== "inbox") activeTabButton.current?.focus();
    else if (trigger.isConnected) trigger.focus({ preventScroll: true });
    else activeFilterButton.current?.focus({ preventScroll: true });
  }, [sel, tab]);

  const selectTab = (key: Tab, inDetail: boolean) => {
    setTab(key);
    if (inDetail) closeDetail();
    else if (tab === key) toTop();
  };

  const loggedIn = () => {
    window.history.replaceState(null, "", window.location.pathname);
    setLinkToken(null);
    sessionChanged();
  };

  const inbox = tab === "inbox";
  const gutter = tab === "apps" ? "apps-gutter" : "inbox-gutter";
  const needsLogin = signedOut || linkToken !== null;
  const subtitle =
    tab === "apps" ? "Bấm vào ô để mở app"
    : needsLogin ? "Chưa đăng nhập"
    : loading ? "Đang cập nhật…"
    : inbox ? todayLabel()
    : tab === "sources" ? `${sources.length} nguồn đang kết nối`
    : "Tài khoản & Zalo Bot";
  return (
    <div className="min-h-dvh">
      <header
        className={`${gutter} fixed inset-x-0 top-0 z-50 flex h-[calc(env(safe-area-inset-top)+--spacing(15))] items-center pt-[calc(env(safe-area-inset-top)+--spacing(2.5))] pb-2.5 ${inbox ? "border-b border-border bg-card" : "bg-main-content"}`}
      >
        <span className="flex min-w-0 flex-1 items-center gap-3">
          <span className={`flex-none place-items-center grid rounded-lg size-10 overflow-hidden ${loading && !needsLogin && tab !== "apps" ? "animate-pulse motion-reduce:animate-none" : ""}`} aria-hidden="true">
            <img src={`${import.meta.env.BASE_URL}logo-192.png`} alt="" width={40} height={40} className="size-full rounded-[inherit]" />
          </span>
          <span className="grid min-w-0">
            <h1 className="truncate text-lg leading-6 font-bold tracking-tight">{tabTitles[tab]}</h1>
            <span className="truncate text-xs font-medium">{subtitle}</span>
          </span>
        </span>
        {tab === "apps" && (
          <a
            className="rounded-md border border-border bg-card px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring max-md:hidden"
            href={SHEET_EDIT_URL}
            target="_blank"
            rel="noopener"
          >
            Sửa danh sách
          </a>
        )}
      </header>
      <main
        className={`${gutter} overflow-x-clip ${inbox
          ? "flex flex-col gap-4 pt-[calc(env(safe-area-inset-top)+--spacing(19))] pb-[calc(env(safe-area-inset-bottom)+--spacing(20))]"
          : "pt-[calc(env(safe-area-inset-top)+--spacing(17))] pb-[calc(env(safe-area-inset-bottom)+--spacing(22))]"
          }`}
      >
        {/* Có cache thì hiện dữ liệu cũ ngay, chỉ báo đang cập nhật ở header. */}
        {tab === "apps" ? (
          <AppsPage {...apps} />
        ) : needsLogin ? (
          <LoginPage linkToken={linkToken} signedIn={!signedOut} onDone={loggedIn} />
        ) : me && me.status !== "active" && tab !== "settings" ? ( // Cài đặt vẫn mở để còn đăng xuất được
          <PendingPage me={me} refresh={refresh} />
        ) : inbox && loading && !notices.length ? (
          <InboxSkeleton />
        ) : inbox ? (
          <InboxPage
            notices={notices}
            sources={sources}
            srcOf={srcOf}
            now={now}
            offline={offline}
            app={app}
            setApp={setApp}
            dayLimit={dayLimit}
            setDayLimit={setDayLimit}
            activeFilterRef={activeFilterButton}
            onOpen={openDetail}
            onToggleDone={toggleDone}
          />
        ) : tab === "sources" ? (
          <SourcesPage sources={sources} notices={notices} now={now} onOpenSource={openSource} onToggleMuted={toggleMuted} />
        ) : (
          <SettingsPage me={me} onSignedOut={sessionChanged} />
        )}
      </main>
      {showTop && (
        <button
          type="button"
          className="right-4 bottom-[calc(env(safe-area-inset-bottom)+--spacing(25))] z-50 fixed place-items-center grid bg-card shadow-lg border border-border rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring size-11 text-foreground active:scale-[.94]"
          aria-label="Lên đầu trang"
          onClick={toTop}
        >
          <ArrowUp className="size-5" strokeWidth={2} />
        </button>
      )}

      <AppNav tab={tab} activeRef={activeTabButton} onSelect={key => selectTab(key, false)} />
      {sel && (
        <NoticeDetail
          key={sel.id}
          notice={sel}
          source={srcOf(sel.app)}
          now={now}
          onClose={closeDetail}
          navigation={<AppNav tab={tab} inDetail onSelect={key => selectTab(key, true)} />}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <SnackbarProvider>
      <Hub />
    </SnackbarProvider>
  );
}
