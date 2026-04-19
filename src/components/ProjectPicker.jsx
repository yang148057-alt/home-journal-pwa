import React, { useEffect, useState } from "react";
import { Plus, LogOut, Home, Users, Mail, Check, X } from "lucide-react";
import { supabase } from "../lib/supabase";
import { db } from "../lib/db";
import { C, formatDate } from "../lib/utils";
import { Modal, Field, Input, TextArea, Button, EmptyState } from "./UI";

export default function ProjectPicker({ user, onSelect }) {
  const [projects, setProjects] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const load = async () => {
    try {
      const [p, i] = await Promise.all([
        db.listProjects(),
        db.listMyPendingInvitations(),
      ]);
      setProjects(p);
      setInvitations(i);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAccept = async (inv) => {
    try {
      await db.acceptInvitation(inv.id);
      await load();
    } catch (e) {
      alert("接受邀請失敗：" + e.message);
    }
  };

  const handleDecline = async (inv) => {
    try {
      await db.deleteInvitation(inv.id);
      await load();
    } catch (e) {
      alert("操作失敗：" + e.message);
    }
  };

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: C.cream }}
    >
      <div className="max-w-2xl mx-auto px-6 py-10 md:py-16">
        <div className="flex items-start justify-between mb-10">
          <div>
            <div
              className="text-xs tracking-widest uppercase mb-2"
              style={{ color: C.clay }}
            >
              Welcome back
            </div>
            <h1
              className="font-display text-3xl md:text-4xl"
              style={{ color: C.ink }}
            >
              你好，{user.email?.split("@")[0]}
            </h1>
            <p
              className="font-display italic text-sm mt-2"
              style={{ color: C.muted }}
            >
              選一個築家計畫，繼續寫下去。
            </p>
          </div>
          <button
            onClick={() => supabase.auth.signOut()}
            className="p-2 rounded-lg"
            style={{ color: C.muted }}
            title="登出"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        {/* 待處理邀請 */}
        {invitations.length > 0 && (
          <div className="mb-8">
            <div
              className="text-xs tracking-widest uppercase mb-3"
              style={{ color: C.terracotta }}
            >
              收到 {invitations.length} 個邀請
            </div>
            <div className="space-y-3">
              {invitations.map((inv) => (
                <div
                  key={inv.id}
                  className="p-4 rounded-xl flex items-center gap-3"
                  style={{
                    backgroundColor: C.soft,
                    border: `1px solid ${C.clay}`,
                  }}
                >
                  <Mail
                    className="w-5 h-5 flex-shrink-0"
                    style={{ color: C.terracotta }}
                  />
                  <div className="flex-1 min-w-0">
                    <div
                      className="font-display text-base"
                      style={{ color: C.ink }}
                    >
                      {inv.projects?.name || "未命名計畫"}
                    </div>
                    <div className="text-xs" style={{ color: C.muted }}>
                      邀請你加入
                    </div>
                  </div>
                  <button
                    onClick={() => handleAccept(inv)}
                    className="px-3 py-1.5 rounded-lg text-xs flex items-center gap-1"
                    style={{
                      backgroundColor: C.terracotta,
                      color: C.paper,
                    }}
                  >
                    <Check className="w-3 h-3" />
                    接受
                  </button>
                  <button
                    onClick={() => handleDecline(inv)}
                    className="p-1.5 rounded-lg"
                    style={{ color: C.muted }}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 專案列表 */}
        <div className="flex items-center justify-between mb-4">
          <div
            className="text-xs tracking-widest uppercase"
            style={{ color: C.muted }}
          >
            我的計畫 · {projects.length}
          </div>
          <Button
            onClick={() => setCreating(true)}
            className="flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            新計畫
          </Button>
        </div>

        {loading ? (
          <div
            className="text-center py-10 text-sm"
            style={{ color: C.muted }}
          >
            載入中…
          </div>
        ) : projects.length === 0 ? (
          <EmptyState
            icon={Home}
            title="還沒有計畫"
            hint="建立第一個築家計畫，開始記錄你的家"
          />
        ) : (
          <div className="space-y-3">
            {projects.map((p) => (
              <button
                key={p.id}
                onClick={() => onSelect(p)}
                className="w-full text-left p-5 rounded-xl transition-all active:scale-[0.99]"
                style={{
                  backgroundColor: C.paper,
                  border: `1px solid ${C.line}`,
                }}
              >
                <div className="flex items-start gap-4">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{
                      backgroundColor: C.soft,
                    }}
                  >
                    <Home
                      className="w-5 h-5"
                      style={{ color: C.terracotta }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div
                      className="font-display text-xl"
                      style={{ color: C.ink }}
                    >
                      {p.name}
                    </div>
                    {p.description && (
                      <div
                        className="text-sm mt-1 line-clamp-1"
                        style={{ color: C.muted }}
                      >
                        {p.description}
                      </div>
                    )}
                    <div
                      className="text-xs mt-2"
                      style={{ color: C.muted }}
                    >
                      建立於 {formatDate(p.created_at)}
                      {p.owner_id !== user.id && " · 受邀加入"}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {creating && (
        <NewProjectModal
          onClose={() => setCreating(false)}
          onCreate={async (name, description) => {
            try {
              const p = await db.createProject(name, description);
              setCreating(false);
              onSelect(p);
            } catch (e) {
              alert("建立失敗：" + e.message);
            }
          }}
        />
      )}
    </div>
  );
}

function NewProjectModal({ onClose, onCreate }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  return (
    <Modal title="新計畫" onClose={onClose}>
      <div className="space-y-4">
        <Field label="計畫名稱">
          <Input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="例如：內湖新家"
          />
        </Field>
        <Field label="描述（選填）">
          <TextArea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="簡短描述這個計畫…"
            rows={3}
          />
        </Field>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            取消
          </Button>
          <Button
            onClick={() => {
              if (!name.trim()) return;
              onCreate(name.trim(), description.trim());
            }}
          >
            建立
          </Button>
        </div>
      </div>
    </Modal>
  );
}
