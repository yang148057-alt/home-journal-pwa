import React from "react";
import {
  Mic,
  Image as ImageIcon,
  Wallet,
  Lightbulb,
  ChevronRight,
} from "lucide-react";
import { C, formatDate, formatMoney } from "../lib/utils";

export default function Dashboard({
  project,
  meetings,
  images,
  budget,
  ideas,
  goto,
}) {
  const spent = budget.reduce((s, i) => s + Number(i.amount || 0), 0);
  const totalBudget = project.total_budget || 0;
  const pct = totalBudget > 0 ? Math.min(100, (spent / totalBudget) * 100) : 0;
  const recentMeeting = meetings[0];
  const recentIdea = ideas[0];

  return (
    <div className="px-6 md:px-16 py-8 md:py-14 max-w-5xl fade-in">
      <div className="mb-8 md:mb-12">
        <div
          className="text-xs tracking-widest uppercase mb-3"
          style={{ color: C.clay }}
        >
          Chapter One · {formatDate(new Date())}
        </div>
        <h2
          className="font-display text-3xl md:text-5xl leading-tight mb-3 md:mb-4"
          style={{ color: C.ink }}
        >
          {project.name}，
          <br />
          <span className="italic" style={{ color: C.terracotta }}>
            今日進展如何？
          </span>
        </h2>
        <p
          className="font-display italic text-sm md:text-lg max-w-xl"
          style={{ color: C.muted }}
        >
          在這裡記下每一次會議、每一張剪貼、每一筆開銷，還有那些忽然冒出來的好主意。
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 mb-10 md:mb-14">
        <StatCard
          num="01"
          label="會議記錄"
          value={meetings.length}
          unit="場"
          onClick={() => goto("meetings")}
          accent={C.terracotta}
        />
        <StatCard
          num="02"
          label="靈感剪貼"
          value={images.length}
          unit="張"
          onClick={() => goto("inspiration")}
          accent={C.sage}
        />
        <StatCard
          num="03"
          label="預算使用"
          value={Math.round(pct)}
          unit="%"
          onClick={() => goto("budget")}
          accent={C.gold}
        />
        <StatCard
          num="04"
          label="概念發想"
          value={ideas.length}
          unit="則"
          onClick={() => goto("ideas")}
          accent={C.clay}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        <div
          className="p-6 md:p-8 rounded-xl cursor-pointer transition-all active:scale-[0.99]"
          style={{ backgroundColor: C.paper, border: `1px solid ${C.line}` }}
          onClick={() => goto("meetings")}
        >
          <div
            className="flex items-center gap-2 mb-4 text-xs tracking-widest uppercase"
            style={{ color: C.muted }}
          >
            <Mic className="w-3 h-3" />
            最近一次會議
          </div>
          {recentMeeting ? (
            <>
              <h3
                className="font-display text-xl md:text-2xl mb-2"
                style={{ color: C.ink }}
              >
                {recentMeeting.title}
              </h3>
              <p className="text-sm mb-3" style={{ color: C.muted }}>
                {formatDate(recentMeeting.meeting_date)}
              </p>
              <p
                className="text-sm leading-relaxed line-clamp-3"
                style={{ color: C.ink }}
              >
                {recentMeeting.summary ||
                  recentMeeting.notes ||
                  "尚無摘要"}
              </p>
            </>
          ) : (
            <div style={{ color: C.muted }}>
              <p className="font-display italic text-lg mb-2">
                還沒開始記錄
              </p>
              <p className="text-sm">
                第一次與設計師碰面時，就在這裡記下所有細節吧。
              </p>
            </div>
          )}
        </div>

        <div
          className="p-6 md:p-8 rounded-xl cursor-pointer transition-all active:scale-[0.99]"
          style={{ backgroundColor: C.paper, border: `1px solid ${C.line}` }}
          onClick={() => goto("ideas")}
        >
          <div
            className="flex items-center gap-2 mb-4 text-xs tracking-widest uppercase"
            style={{ color: C.muted }}
          >
            <Lightbulb className="w-3 h-3" />
            最新靈感
          </div>
          {recentIdea ? (
            <>
              <h3
                className="font-display text-xl md:text-2xl mb-2"
                style={{ color: C.ink }}
              >
                {recentIdea.title}
              </h3>
              <p className="text-sm mb-3" style={{ color: C.muted }}>
                {formatDate(recentIdea.created_at)}
              </p>
              <p
                className="text-sm leading-relaxed line-clamp-3"
                style={{ color: C.ink }}
              >
                {recentIdea.description}
              </p>
            </>
          ) : (
            <div style={{ color: C.muted }}>
              <p className="font-display italic text-lg mb-2">
                等待第一個念頭
              </p>
              <p className="text-sm">
                腦海中浮現的任何片段，都值得被寫下來。
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ num, label, value, unit, onClick, accent }) {
  return (
    <button
      onClick={onClick}
      className="text-left p-4 md:p-6 rounded-xl transition-all active:scale-95"
      style={{
        backgroundColor: C.paper,
        border: `1px solid ${C.line}`,
      }}
    >
      <div
        className="font-display text-xs tracking-widest mb-2 md:mb-4"
        style={{ color: accent }}
      >
        {num}
      </div>
      <div className="flex items-baseline gap-1 mb-1 md:mb-2">
        <span
          className="font-display text-2xl md:text-4xl"
          style={{ color: C.ink }}
        >
          {value}
        </span>
        <span className="text-xs md:text-sm" style={{ color: C.muted }}>
          {unit}
        </span>
      </div>
      <div
        className="text-xs md:text-sm flex items-center justify-between"
        style={{ color: C.muted }}
      >
        {label}
        <ChevronRight
          className="w-3 h-3 hidden md:block"
          style={{ color: accent }}
        />
      </div>
    </button>
  );
}
