import React, { useEffect, useRef, useState } from "react";
import {
  Plus,
  Mic,
  Square,
  Pause,
  Play,
  Trash2,
  Calendar,
  Tag,
  Sparkles,
  X,
  ArrowLeft,
} from "lucide-react";
import { db } from "../lib/db";
import { C, formatDate, today } from "../lib/utils";
import {
  PageHeader,
  Modal,
  Field,
  Input,
  TextArea,
  Button,
  EmptyState,
} from "../components/UI";

export default function MeetingsView({ project, meetings, reload }) {
  const [selectedId, setSelectedId] = useState(null);
  const [creating, setCreating] = useState(false);

  const selected = meetings.find((m) => m.id === selectedId);

  const handleCreate = async (payload) => {
    try {
      const m = await db.createMeeting(project.id, payload);
      await reload();
      setSelectedId(m.id);
      setCreating(false);
    } catch (e) {
      alert("建立失敗：" + e.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("確定刪除這筆會議記錄？")) return;
    try {
      await db.deleteMeeting(id);
      await reload();
      setSelectedId(null);
    } catch (e) {
      alert("刪除失敗：" + e.message);
    }
  };

  return (
    <div className="px-6 md:px-16 py-8 md:py-14 max-w-6xl fade-in">
      <PageHeader
        chapter="02"
        title="會議記事"
        subtitle="錄下每一次討論，整理成可追蹤的決策。"
        action={
          <Button
            onClick={() => setCreating(true)}
            className="flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden md:inline">新增會議</span>
          </Button>
        }
      />

      {creating && (
        <NewMeetingModal
          onClose={() => setCreating(false)}
          onCreate={handleCreate}
        />
      )}

      {/* 手機：若選中則顯示詳情，否則顯示列表 */}
      {/* 桌機：並排 */}
      <div className="md:grid md:grid-cols-12 md:gap-8 md:mt-6">
        <div
          className={`md:col-span-4 ${selected ? "hidden md:block" : "block"}`}
        >
          <div
            className="text-xs tracking-widest uppercase mb-4"
            style={{ color: C.muted }}
          >
            共 {meetings.length} 場會議
          </div>
          <div className="space-y-2">
            {meetings.length === 0 && (
              <EmptyState
                icon={Mic}
                title="還沒有會議記錄"
                hint="點選「新增會議」開始第一筆記錄"
              />
            )}
            {meetings.map((m) => (
              <button
                key={m.id}
                onClick={() => setSelectedId(m.id)}
                className="w-full text-left p-4 rounded-lg transition-all active:scale-[0.99]"
                style={{
                  backgroundColor:
                    selectedId === m.id ? C.soft : C.paper,
                  border: `1px solid ${
                    selectedId === m.id ? C.clay : C.line
                  }`,
                }}
              >
                <div
                  className="font-display text-base mb-1 line-clamp-1"
                  style={{ color: C.ink }}
                >
                  {m.title || "未命名會議"}
                </div>
                <div
                  className="text-xs flex items-center gap-2"
                  style={{ color: C.muted }}
                >
                  <Calendar className="w-3 h-3" />
                  {formatDate(m.meeting_date)}
                  {m.summary && (
                    <span
                      className="ml-auto px-1.5 py-0.5 rounded text-xs"
                      style={{
                        backgroundColor: C.soft,
                        color: C.terracotta,
                      }}
                    >
                      已摘要
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div
          className={`md:col-span-8 ${selected ? "block" : "hidden md:block"}`}
        >
          {selected ? (
            <MeetingDetail
              meeting={selected}
              onBack={() => setSelectedId(null)}
              onUpdate={async (patch) => {
                try {
                  await db.updateMeeting(selected.id, patch);
                  await reload();
                } catch (e) {
                  console.error(e);
                }
              }}
              onDelete={() => handleDelete(selected.id)}
            />
          ) : (
            <div
              className="hidden md:block rounded-xl p-16 text-center"
              style={{
                backgroundColor: C.paper,
                border: `1px dashed ${C.line}`,
              }}
            >
              <Mic
                className="w-8 h-8 mx-auto mb-4"
                style={{ color: C.muted }}
              />
              <p
                className="font-display italic text-lg mb-2"
                style={{ color: C.ink }}
              >
                選擇一場會議開始編輯
              </p>
              <p className="text-sm" style={{ color: C.muted }}>
                或新增一場新的會議記錄
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function NewMeetingModal({ onClose, onCreate }) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(today());
  const [attendees, setAttendees] = useState("");

  return (
    <Modal onClose={onClose} title="新增會議">
      <div className="space-y-4">
        <Field label="會議主題">
          <Input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="例如：與設計師討論客廳配置"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="日期">
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </Field>
          <Field label="與會者">
            <Input
              value={attendees}
              onChange={(e) => setAttendees(e.target.value)}
              placeholder="例如：設計師 Alice、我"
            />
          </Field>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            取消
          </Button>
          <Button
            onClick={() => {
              if (!title.trim()) return;
              onCreate({ title: title.trim(), date, attendees });
            }}
          >
            建立
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function MeetingDetail({ meeting, onUpdate, onDelete, onBack }) {
  const [title, setTitle] = useState(meeting.title);
  const [notes, setNotes] = useState(meeting.notes || "");
  const [summarizing, setSummarizing] = useState(false);

  useEffect(() => {
    setTitle(meeting.title);
    setNotes(meeting.notes || "");
  }, [meeting.id]);

  // 自動儲存標題
  useEffect(() => {
    if (title === meeting.title) return;
    const t = setTimeout(() => onUpdate({ title }), 600);
    return () => clearTimeout(t);
  }, [title]);

  // 自動儲存筆記
  useEffect(() => {
    if (notes === (meeting.notes || "")) return;
    const t = setTimeout(() => onUpdate({ notes }), 600);
    return () => clearTimeout(t);
  }, [notes]);

  const handleSummary = async () => {
    if (!notes.trim()) {
      alert("請先寫下會議筆記再產生摘要");
      return;
    }
    setSummarizing(true);
    try {
      // 在部署階段，這裡會呼叫雲端函數或後端 API。
      // 目前先用 placeholder 讓介面可用。
      await new Promise((r) => setTimeout(r, 1500));
      const summary = `📝 會議摘要（AI 功能稍後上線）

此功能會在部署 App 並設定 Anthropic API 金鑰後啟用。

屆時它會自動幫你整理：
• 重點決議
• 待確認事項
• 下一步行動`;
      onUpdate({ summary });
    } catch (e) {
      alert("摘要產生失敗");
    } finally {
      setSummarizing(false);
    }
  };

  return (
    <div
      className="rounded-xl p-5 md:p-8"
      style={{ backgroundColor: C.paper, border: `1px solid ${C.line}` }}
    >
      <button
        onClick={onBack}
        className="flex items-center gap-1 text-sm mb-4 md:hidden"
        style={{ color: C.muted }}
      >
        <ArrowLeft className="w-4 h-4" />
        返回列表
      </button>

      <div className="flex items-start justify-between mb-6 gap-3">
        <div className="flex-1 min-w-0">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="font-display text-2xl md:text-3xl bg-transparent outline-none w-full mb-2"
            style={{ color: C.ink }}
          />
          <div
            className="flex items-center gap-3 text-sm flex-wrap"
            style={{ color: C.muted }}
          >
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <input
                type="date"
                value={meeting.meeting_date || ""}
                onChange={(e) => onUpdate({ date: e.target.value })}
                className="bg-transparent outline-none"
                style={{ color: C.muted }}
              />
            </span>
            {meeting.attendees && (
              <span className="flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5" />
                {meeting.attendees}
              </span>
            )}
          </div>
        </div>
        <button
          onClick={onDelete}
          className="p-2 rounded-lg"
          style={{ color: C.muted }}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <AudioRecorder />

      <div className="mt-6">
        <div
          className="text-xs tracking-widest uppercase mb-3"
          style={{ color: C.muted }}
        >
          會議筆記
        </div>
        <TextArea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="記下會議重點、決定、待辦事項，以及任何需要提醒自己的細節…"
          rows={8}
        />
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between mb-3">
          <div
            className="text-xs tracking-widest uppercase"
            style={{ color: C.muted }}
          >
            AI 摘要
          </div>
          <Button
            variant="dark"
            onClick={handleSummary}
            disabled={summarizing}
            className="flex items-center gap-1.5 text-xs !py-1.5 !px-3"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {summarizing ? "整理中…" : "產生摘要"}
          </Button>
        </div>
        {meeting.summary ? (
          <div
            className="px-4 py-4 rounded-lg text-sm leading-relaxed whitespace-pre-wrap"
            style={{
              backgroundColor: C.soft,
              border: `1px solid ${C.line}`,
              color: C.ink,
            }}
          >
            {meeting.summary}
          </div>
        ) : (
          <div
            className="px-4 py-6 rounded-lg text-sm text-center"
            style={{
              backgroundColor: C.cream,
              border: `1px dashed ${C.line}`,
              color: C.muted,
            }}
          >
            寫完筆記後，讓 AI 幫你整理重點決議、待辦事項。
          </div>
        )}
      </div>
    </div>
  );
}

function AudioRecorder() {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [recordings, setRecordings] = useState([]);
  const [playingId, setPlayingId] = useState(null);
  const mediaRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const audioRef = useRef(null);

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setRecordings((rs) => [
          ...rs,
          {
            id: Math.random().toString(36).slice(2, 8),
            url,
            duration: elapsed,
            label: `錄音 ${rs.length + 1}`,
          },
        ]);
        stream.getTracks().forEach((t) => t.stop());
      };
      mr.start();
      mediaRef.current = mr;
      setRecording(true);
      setElapsed(0);
      timerRef.current = setInterval(() => setElapsed((t) => t + 1), 1000);
    } catch {
      alert("無法存取麥克風，請確認瀏覽器權限");
    }
  };

  const stop = () => {
    if (mediaRef.current && mediaRef.current.state !== "inactive") {
      mediaRef.current.stop();
    }
    clearInterval(timerRef.current);
    setRecording(false);
  };

  const fmtTime = (s) => {
    const m = Math.floor(s / 60);
    const ss = String(s % 60).padStart(2, "0");
    return `${m}:${ss}`;
  };

  return (
    <div
      className="rounded-lg p-4 md:p-5"
      style={{
        backgroundColor: recording ? C.soft : C.cream,
        border: `1px solid ${recording ? C.terracotta : C.line}`,
      }}
    >
      <div className="flex items-center gap-4">
        <button
          onClick={recording ? stop : start}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
            recording ? "animate-pulse" : "active:scale-95"
          }`}
          style={{ backgroundColor: C.terracotta, color: C.paper }}
        >
          {recording ? (
            <Square className="w-4 h-4" fill="currentColor" />
          ) : (
            <Mic className="w-5 h-5" />
          )}
        </button>
        <div>
          <div className="font-display text-lg" style={{ color: C.ink }}>
            {recording ? fmtTime(elapsed) : "即時錄音"}
          </div>
          <div className="text-xs" style={{ color: C.muted }}>
            {recording
              ? "正在錄音中…"
              : `${recordings.length} 段錄音（本次）`}
          </div>
        </div>
      </div>

      {recordings.length > 0 && (
        <div className="mt-4 space-y-2">
          {recordings.map((r) => (
            <div
              key={r.id}
              className="flex items-center gap-3 px-3 py-2 rounded-lg"
              style={{
                backgroundColor: C.paper,
                border: `1px solid ${C.line}`,
              }}
            >
              <button
                onClick={() => {
                  if (audioRef.current) audioRef.current.pause();
                  if (playingId === r.id) {
                    setPlayingId(null);
                  } else {
                    const audio = new Audio(r.url);
                    audioRef.current = audio;
                    audio.play();
                    audio.onended = () => setPlayingId(null);
                    setPlayingId(r.id);
                  }
                }}
                className="w-7 h-7 rounded-full flex items-center justify-center"
                style={{ backgroundColor: C.ink, color: C.paper }}
              >
                {playingId === r.id ? (
                  <Pause className="w-3 h-3" fill="currentColor" />
                ) : (
                  <Play className="w-3 h-3 ml-0.5" fill="currentColor" />
                )}
              </button>
              <div className="flex-1">
                <div className="text-sm" style={{ color: C.ink }}>
                  {r.label}
                </div>
                <div className="text-xs" style={{ color: C.muted }}>
                  長度 {fmtTime(r.duration)}
                </div>
              </div>
              <button
                onClick={() =>
                  setRecordings((rs) => rs.filter((x) => x.id !== r.id))
                }
                className="p-1 rounded"
                style={{ color: C.muted }}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          <p
            className="text-xs italic px-1"
            style={{ color: C.muted }}
          >
            * 音檔只保留於本次使用；筆記和摘要會永久保存到雲端
          </p>
        </div>
      )}
    </div>
  );
}
