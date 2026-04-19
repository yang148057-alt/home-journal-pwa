import React, { useEffect, useState } from "react";
import {
  Home,
  Mic,
  Image as ImageIcon,
  Wallet,
  Lightbulb,
  Users,
  LogOut,
  ArrowLeft,
  Menu,
  X,
} from "lucide-react";
import { supabase } from "./lib/supabase";
import { db } from "./lib/db";
import { C, formatMoney } from "./lib/utils";
import Auth from "./components/Auth";
import ProjectPicker from "./components/ProjectPicker";
import MembersModal from "./components/MembersModal";
import { LoadingScreen } from "./components/UI";
import Dashboard from "./views/Dashboard";
import MeetingsView from "./views/MeetingsView";
import InspirationView from "./views/InspirationView";
import BudgetView from "./views/BudgetView";
import IdeasView from "./views/IdeasView";

export default function App() {
  const [session, setSession] = useState(null);
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [project, setProject] = useState(null);
  const [view, setView] = useState("dashboard");
  const [showMembers, setShowMembers] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const [meetings, setMeetings] = useState([]);
  const [images, setImages] = useState([]);
  const [budget, setBudget] = useState([]);
  const [ideas, setIdeas] = useState([]);
  const [dataLoaded, setDataLoaded] = useState(false);

  // 登入狀態
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setSessionLoaded(true);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => subscription.unsubscribe();
  }, []);

  // 載入專案資料
  const loadAll = async () => {
    if (!project) return;
    try {
      const [m, i, b, d] = await Promise.all([
        db.listMeetings(project.id),
        db.listImages(project.id),
        db.listBudgetItems(project.id),
        db.listIdeas(project.id),
      ]);
      setMeetings(m);
      setImages(i);
      setBudget(b);
      setIdeas(d);
      setDataLoaded(true);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (project) {
      setDataLoaded(false);
      loadAll();
    }
  }, [project?.id]);

  // 即時同步：訂閱資料變動
  useEffect(() => {
    if (!project) return;
    const unsubscribe = db.subscribeToProject(project.id, () => {
      loadAll();
    });
    return unsubscribe;
  }, [project?.id]);

  const handleUpdateProject = async (patch) => {
    const updated = await db.updateProject(project.id, patch);
    setProject(updated);
  };

  // ─── Render 流程 ──────────────────────────────────
  if (!sessionLoaded) {
    return <LoadingScreen text="載入中…" />;
  }

  if (!session) {
    return <Auth />;
  }

  if (!project) {
    return (
      <ProjectPicker
        user={session.user}
        onSelect={(p) => setProject(p)}
      />
    );
  }

  if (!dataLoaded) {
    return <LoadingScreen text="正在翻開你的手札…" />;
  }

  const nav = [
    { id: "dashboard", label: "家的願景", icon: Home, num: "01" },
    { id: "meetings", label: "會議記事", icon: Mic, num: "02" },
    { id: "inspiration", label: "靈感剪貼", icon: ImageIcon, num: "03" },
    { id: "budget", label: "預算帳本", icon: Wallet, num: "04" },
    { id: "ideas", label: "概念發想", icon: Lightbulb, num: "05" },
  ];

  const spent = budget.reduce((s, i) => s + Number(i.amount || 0), 0);
  const pct =
    project.total_budget > 0
      ? Math.min(100, (spent / project.total_budget) * 100)
      : 0;

  const NavContent = () => (
    <>
      <div className="px-6 md:px-7 pt-8 md:pt-10 pb-6 md:pb-8">
        <button
          onClick={() => {
            setProject(null);
            setMobileMenu(false);
          }}
          className="flex items-center gap-1.5 text-xs mb-3"
          style={{ color: C.muted }}
        >
          <ArrowLeft className="w-3 h-3" />
          切換計畫
        </button>
        <div
          className="text-xs tracking-widest uppercase mb-2"
          style={{ color: C.clay }}
        >
          {project.name}
        </div>
        <h1
          className="font-display text-2xl md:text-3xl leading-none"
          style={{ color: C.ink }}
        >
          築家手札
        </h1>
      </div>

      <div
        className="mx-6 md:mx-7 border-t"
        style={{ borderColor: C.line }}
      />

      <nav className="flex-1 px-3 md:px-4 py-4 md:py-6 space-y-1">
        {nav.map((n) => {
          const active = view === n.id;
          const Icon = n.icon;
          return (
            <button
              key={n.id}
              onClick={() => {
                setView(n.id);
                setMobileMenu(false);
              }}
              className="w-full text-left px-3 py-3 rounded-lg transition-all flex items-center gap-3"
              style={{
                backgroundColor: active ? C.soft : "transparent",
                color: active ? C.ink : C.muted,
              }}
            >
              <span
                className="font-display text-xs tracking-wider"
                style={{ color: active ? C.terracotta : C.muted }}
              >
                {n.num}
              </span>
              <Icon className="w-4 h-4" strokeWidth={active ? 2 : 1.5} />
              <span
                className={`text-sm flex-1 ${active ? "font-medium" : ""}`}
              >
                {n.label}
              </span>
              {active && (
                <div
                  className="w-1 h-1 rounded-full"
                  style={{ backgroundColor: C.terracotta }}
                />
              )}
            </button>
          );
        })}
      </nav>

      <div
        className="mx-6 md:mx-7 border-t"
        style={{ borderColor: C.line }}
      />

      <div className="px-6 md:px-7 py-4 md:py-6 space-y-3">
        {project.total_budget > 0 && (
          <div>
            <div
              className="text-xs tracking-widest uppercase mb-2"
              style={{ color: C.muted }}
            >
              進度總覽
            </div>
            <div className="flex items-baseline justify-between mb-2">
              <span
                className="font-display text-2xl"
                style={{ color: C.ink }}
              >
                {Math.round(pct)}%
              </span>
              <span className="text-xs" style={{ color: C.muted }}>
                已使用
              </span>
            </div>
            <div
              className="h-1 rounded-full overflow-hidden"
              style={{ backgroundColor: C.line }}
            >
              <div
                className="h-full transition-all"
                style={{
                  width: `${pct}%`,
                  backgroundColor: pct > 90 ? C.terracotta : C.sage,
                }}
              />
            </div>
            <div
              className="mt-2 text-xs"
              style={{ color: C.muted }}
            >
              {formatMoney(spent)} / {formatMoney(project.total_budget)}
            </div>
          </div>
        )}

        <button
          onClick={() => {
            setShowMembers(true);
            setMobileMenu(false);
          }}
          className="w-full flex items-center gap-2 text-xs py-2 rounded-lg transition-colors hover:opacity-80"
          style={{ color: C.muted }}
        >
          <Users className="w-3.5 h-3.5" />
          成員與邀請
        </button>

        <button
          onClick={() => supabase.auth.signOut()}
          className="w-full flex items-center gap-2 text-xs py-2 rounded-lg transition-colors hover:opacity-80"
          style={{ color: C.muted }}
        >
          <LogOut className="w-3.5 h-3.5" />
          登出（{session.user.email?.split("@")[0]}）
        </button>
      </div>
    </>
  );

  return (
    <div
      className="min-h-screen font-body md:flex"
      style={{ backgroundColor: C.cream, color: C.ink }}
    >
      {/* 手機上方欄 */}
      <div
        className="md:hidden sticky top-0 z-30 px-4 py-3 flex items-center justify-between border-b"
        style={{
          backgroundColor: C.paper,
          borderColor: C.line,
        }}
      >
        <button
          onClick={() => setMobileMenu(true)}
          className="p-2 -ml-2"
          style={{ color: C.ink }}
        >
          <Menu className="w-5 h-5" />
        </button>
        <div
          className="font-display text-lg"
          style={{ color: C.ink }}
        >
          {nav.find((n) => n.id === view)?.label}
        </div>
        <button
          onClick={() => setShowMembers(true)}
          className="p-2 -mr-2"
          style={{ color: C.muted }}
        >
          <Users className="w-5 h-5" />
        </button>
      </div>

      {/* 手機選單抽屜 */}
      {mobileMenu && (
        <div
          className="md:hidden fixed inset-0 z-40"
          style={{ backgroundColor: "rgba(43, 37, 32, 0.4)" }}
          onClick={() => setMobileMenu(false)}
        >
          <aside
            className="absolute left-0 top-0 bottom-0 w-72 flex flex-col"
            style={{ backgroundColor: C.paper }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setMobileMenu(false)}
              className="absolute top-4 right-4 p-2"
              style={{ color: C.muted }}
            >
              <X className="w-5 h-5" />
            </button>
            <NavContent />
          </aside>
        </div>
      )}

      {/* 桌機側邊欄 */}
      <aside
        className="hidden md:flex w-64 flex-shrink-0 border-r flex-col"
        style={{ borderColor: C.line, backgroundColor: C.paper }}
      >
        <NavContent />
      </aside>

      {/* 主內容 */}
      <main className="flex-1 overflow-auto">
        {view === "dashboard" && (
          <Dashboard
            project={project}
            meetings={meetings}
            images={images}
            budget={budget}
            ideas={ideas}
            goto={setView}
          />
        )}
        {view === "meetings" && (
          <MeetingsView
            project={project}
            meetings={meetings}
            reload={loadAll}
          />
        )}
        {view === "inspiration" && (
          <InspirationView
            project={project}
            images={images}
            reload={loadAll}
          />
        )}
        {view === "budget" && (
          <BudgetView
            project={project}
            budget={budget}
            reload={loadAll}
            onUpdateProject={handleUpdateProject}
          />
        )}
        {view === "ideas" && (
          <IdeasView project={project} ideas={ideas} reload={loadAll} />
        )}
      </main>

      {showMembers && (
        <MembersModal
          project={project}
          onClose={() => setShowMembers(false)}
        />
      )}
    </div>
  );
}
