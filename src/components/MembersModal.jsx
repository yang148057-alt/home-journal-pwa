import React, { useEffect, useState } from "react";
import { Mail, Trash2, UserPlus, Copy, Check } from "lucide-react";
import { db } from "../lib/db";
import { supabase } from "../lib/supabase";
import { C, formatDate } from "../lib/utils";
import { Modal, Field, Input, Button } from "./UI";

export default function MembersModal({ project, onClose }) {
  const [members, setMembers] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [email, setEmail] = useState("");
  const [inviting, setInviting] = useState(false);
  const [me, setMe] = useState(null);
  const [copied, setCopied] = useState(null);

  const load = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setMe(user);
    try {
      const [m, i] = await Promise.all([
        db.listMembers(project.id),
        db.listInvitations(project.id),
      ]);
      setMembers(m);
      setInvitations(i);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const invite = async () => {
    if (!email.trim()) return;
    setInviting(true);
    try {
      await db.createInvitation(project.id, email.trim());
      setEmail("");
      await load();
    } catch (e) {
      alert("邀請失敗：" + e.message);
    } finally {
      setInviting(false);
    }
  };

  const removeInvite = async (id) => {
    if (!confirm("確定取消這個邀請？")) return;
    try {
      await db.deleteInvitation(id);
      await load();
    } catch (e) {
      alert("操作失敗：" + e.message);
    }
  };

  const copyInviteInfo = (inv) => {
    const text = `我想邀請你一起用「築家手札」記錄 ${project.name} 的築家過程。

請到：${window.location.origin}
用這個信箱註冊或登入：${inv.email}
登入後會自動看到邀請，點「接受」就能加入 ✨`;
    navigator.clipboard.writeText(text);
    setCopied(inv.id);
    setTimeout(() => setCopied(null), 2000);
  };

  const isOwner = me && project.owner_id === me.id;

  return (
    <Modal title="成員與邀請" onClose={onClose}>
      <div className="space-y-6">
        {/* 邀請新成員 */}
        {isOwner && (
          <div>
            <Field label="邀請朋友加入">
              <div className="flex gap-2">
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="對方的 Email"
                  onKeyDown={(e) => e.key === "Enter" && invite()}
                />
                <Button
                  onClick={invite}
                  disabled={inviting || !email.trim()}
                  className="flex items-center gap-1.5 whitespace-nowrap"
                >
                  <UserPlus className="w-4 h-4" />
                  邀請
                </Button>
              </div>
            </Field>
            <p
              className="text-xs mt-2 px-1"
              style={{ color: C.muted }}
            >
              對方用這個 email 註冊 / 登入後，會自動看到邀請
            </p>
          </div>
        )}

        {/* 待接受邀請 */}
        {invitations.length > 0 && (
          <div>
            <div
              className="text-xs tracking-widest uppercase mb-2"
              style={{ color: C.muted }}
            >
              待接受的邀請 · {invitations.length}
            </div>
            <div className="space-y-2">
              {invitations.map((inv) => (
                <div
                  key={inv.id}
                  className="p-3 rounded-lg flex items-center gap-3"
                  style={{
                    backgroundColor: C.cream,
                    border: `1px solid ${C.line}`,
                  }}
                >
                  <Mail
                    className="w-4 h-4 flex-shrink-0"
                    style={{ color: C.clay }}
                  />
                  <div className="flex-1 min-w-0">
                    <div
                      className="text-sm truncate"
                      style={{ color: C.ink }}
                    >
                      {inv.email}
                    </div>
                    <div
                      className="text-xs"
                      style={{ color: C.muted }}
                    >
                      邀請於 {formatDate(inv.created_at)}
                    </div>
                  </div>
                  <button
                    onClick={() => copyInviteInfo(inv)}
                    className="p-1.5 rounded"
                    style={{ color: C.muted }}
                    title="複製邀請訊息"
                  >
                    {copied === inv.id ? (
                      <Check
                        className="w-4 h-4"
                        style={{ color: C.sage }}
                      />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                  {isOwner && (
                    <button
                      onClick={() => removeInvite(inv.id)}
                      className="p-1.5 rounded"
                      style={{ color: C.muted }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 現有成員 */}
        <div>
          <div
            className="text-xs tracking-widest uppercase mb-2"
            style={{ color: C.muted }}
          >
            成員 · {members.length}
          </div>
          <div className="space-y-2">
            {members.map((m) => (
              <div
                key={m.user_id}
                className="p-3 rounded-lg flex items-center gap-3"
                style={{
                  backgroundColor: C.cream,
                  border: `1px solid ${C.line}`,
                }}
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{
                    backgroundColor: C.soft,
                    color: C.terracotta,
                  }}
                >
                  <span className="text-xs font-medium">
                    {m.role === "owner" ? "主" : "成"}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div
                    className="text-sm"
                    style={{ color: C.ink }}
                  >
                    {m.user_id === me?.id ? "我" : "成員"}
                  </div>
                  <div
                    className="text-xs"
                    style={{ color: C.muted }}
                  >
                    {m.role === "owner"
                      ? "擁有者"
                      : m.role === "editor"
                      ? "可編輯"
                      : "僅檢視"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
