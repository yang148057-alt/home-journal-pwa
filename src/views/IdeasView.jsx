import React, { useEffect, useState } from "react";
import { Plus, Lightbulb, Trash2, ArrowLeft } from "lucide-react";
import { db } from "../lib/db";
import { C, formatDate } from "../lib/utils";
import {
  PageHeader,
  Modal,
  Field,
  Input,
  TextArea,
  Button,
  EmptyState,
} from "../components/UI";

export default function IdeasView({ project, ideas, reload }) {
  const [creating, setCreating] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const selected = ideas.find((i) => i.id === selectedId);

  const handleCreate = async (payload) => {
    try {
      const idea = await db.createIdea(project.id, payload);
      await reload();
      setSelectedId(idea.id);
      setCreating(false);
    } catch (e) {
      alert("建立失敗：" + e.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("確定刪除這個概念？")) return;
    try {
      await db.deleteIdea(id);
      await reload();
      setSelectedId(null);
    } catch (e) {
      alert("刪除失敗：" + e.message);
    }
  };

  return (
    <div className="px-6 md:px-16 py-8 md:py-14 max-w-6xl fade-in">
      <PageHeader
        chapter="05"
        title="概念發想"
        subtitle="所有天馬行空的念頭，都在這裡慢慢發酵。"
        action={
          <Button
            onClick={() => setCreating(true)}
            className="flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden md:inline">新概念</span>
          </Button>
        }
      />

      {creating && (
        <NewIdeaModal
          onClose={() => setCreating(false)}
          onCreate={handleCreate}
        />
      )}

      <div className="md:grid md:grid-cols-12 md:gap-8 md:mt-6">
        <div className={`md:col-span-5 ${selected ? "hidden md:block" : "block"}`}>
          {ideas.length === 0 ? (
            <EmptyState
              icon={Lightbulb}
              title="還沒有概念"
              hint="浴缸想要嵌入式？書房要不要做成閱讀角？都寫下來吧"
            />
          ) : (
            <div className="space-y-3">
              {ideas.map((idea) => (
                <button
                  key={idea.id}
                  onClick={() => setSelectedId(idea.id)}
                  className="w-full text-left p-4 md:p-5 rounded-xl transition-all active:scale-[0.99]"
                  style={{
                    backgroundColor:
                      selectedId === idea.id ? C.soft : C.paper,
                    border: `1px solid ${
                      selectedId === idea.id ? C.clay : C.line
                    }`,
                  }}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{
                        backgroundColor: C.cream,
                        border: `1px solid ${C.line}`,
                      }}
                    >
                      <Lightbulb
                        className="w-4 h-4"
                        style={{ color: C.gold }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div
                        className="font-display text-base md:text-lg line-clamp-1"
                        style={{ color: C.ink }}
                      >
                        {idea.title}
                      </div>
                      <div
                        className="text-sm line-clamp-2 mt-1"
                        style={{ color: C.muted }}
                      >
                        {idea.description}
                      </div>
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        {(idea.tags || []).slice(0, 3).map((t) => (
                          <span
                            key={t}
                            className="text-xs"
                            style={{ color: C.clay }}
                          >
                            #{t}
                          </span>
                        ))}
                        <span
                          className="text-xs ml-auto"
                          style={{ color: C.muted }}
                        >
                          {formatDate(idea.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div
          className={`md:col-span-7 ${selected ? "block" : "hidden md:block"}`}
        >
          {selected ? (
            <IdeaDetail
              idea={selected}
              onBack={() => setSelectedId(null)}
              onUpdate={async (patch) => {
                try {
                  await db.updateIdea(selected.id, patch);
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
              <Lightbulb
                className="w-8 h-8 mx-auto mb-4"
                style={{ color: C.muted }}
              />
              <p
                className="font-display italic text-lg mb-2"
                style={{ color: C.ink }}
              >
                選一個概念開始深入
              </p>
              <p className="text-sm" style={{ color: C.muted }}>
                或新增一個天馬行空的想法
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function NewIdeaModal({ onClose, onCreate }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");

  return (
    <Modal onClose={onClose} title="新概念">
      <div className="space-y-4">
        <Field label="概念名稱">
          <Input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="例如：玄關做成洞洞板收納牆"
          />
        </Field>
        <Field label="描述">
          <TextArea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="想做什麼、為什麼想做、需要考慮什麼…"
            rows={5}
          />
        </Field>
        <Field label="標籤">
          <Input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="例如：玄關 收納 待評估"
          />
        </Field>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            取消
          </Button>
          <Button
            onClick={() => {
              if (!title.trim()) return;
              onCreate({
                title: title.trim(),
                description: description.trim(),
                tags: tags
                  .split(/[,，\s]+/)
                  .map((t) => t.trim())
                  .filter(Boolean),
                status: "發想中",
              });
            }}
          >
            建立
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function IdeaDetail({ idea, onUpdate, onDelete, onBack }) {
  const [title, setTitle] = useState(idea.title);
  const [desc, setDesc] = useState(idea.description || "");

  useEffect(() => {
    setTitle(idea.title);
    setDesc(idea.description || "");
  }, [idea.id]);

  useEffect(() => {
    if (title === idea.title) return;
    const t = setTimeout(() => onUpdate({ title }), 600);
    return () => clearTimeout(t);
  }, [title]);

  useEffect(() => {
    if (desc === (idea.description || "")) return;
    const t = setTimeout(() => onUpdate({ description: desc }), 600);
    return () => clearTimeout(t);
  }, [desc]);

  const statuses = ["發想中", "評估中", "已採納", "暫緩"];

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

      <div className="flex items-start justify-between mb-4 gap-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="font-display text-2xl md:text-3xl bg-transparent outline-none flex-1 min-w-0"
          style={{ color: C.ink }}
        />
        <button
          onClick={onDelete}
          className="p-2 rounded-lg flex-shrink-0"
          style={{ color: C.muted }}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center gap-2 mb-6 flex-wrap">
        {statuses.map((s) => (
          <button
            key={s}
            onClick={() => onUpdate({ status: s })}
            className="px-3 py-1 rounded-full text-xs transition-colors"
            style={{
              backgroundColor:
                idea.status === s ? C.terracotta : "transparent",
              color: idea.status === s ? C.paper : C.muted,
              border: `1px solid ${
                idea.status === s ? C.terracotta : C.line
              }`,
            }}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="mb-6">
        <div
          className="text-xs tracking-widest uppercase mb-3"
          style={{ color: C.muted }}
        >
          描述
        </div>
        <TextArea
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="想法的細節…"
          rows={8}
        />
      </div>

      <div>
        <div
          className="text-xs tracking-widest uppercase mb-3"
          style={{ color: C.muted }}
        >
          標籤
        </div>
        <div className="flex flex-wrap gap-2">
          {(idea.tags || []).map((t) => (
            <span
              key={t}
              onClick={() =>
                onUpdate({
                  tags: idea.tags.filter((x) => x !== t),
                })
              }
              className="px-3 py-1 rounded-full text-xs cursor-pointer"
              style={{ backgroundColor: C.soft, color: C.terracotta }}
            >
              #{t} ×
            </span>
          ))}
          <TagAdder
            onAdd={(t) =>
              onUpdate({ tags: [...(idea.tags || []), t] })
            }
          />
        </div>
      </div>
    </div>
  );
}

function TagAdder({ onAdd }) {
  const [val, setVal] = useState("");
  return (
    <input
      value={val}
      onChange={(e) => setVal(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && val.trim()) {
          onAdd(val.trim());
          setVal("");
        }
      }}
      placeholder="+ 標籤"
      className="px-3 py-1 rounded-full text-xs outline-none"
      style={{
        backgroundColor: "transparent",
        border: `1px dashed ${C.line}`,
        color: C.muted,
        width: "80px",
      }}
    />
  );
}
