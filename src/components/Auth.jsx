import React, { useState } from "react";
import { supabase } from "../lib/supabase";
import { C } from "../lib/utils";
import { Input, Button } from "./UI";

export default function Auth() {
  const [mode, setMode] = useState("login"); // login | signup
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handle = async () => {
    setError("");
    setMessage("");
    if (!email.trim() || !password.trim()) {
      setError("請填寫信箱與密碼");
      return;
    }
    if (password.length < 6) {
      setError("密碼至少 6 個字元");
      return;
    }
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        setMessage("註冊成功！請到信箱點驗證信，之後回來這裡登入。");
        setMode("login");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
      }
    } catch (e) {
      setError(e.message || "發生錯誤，請稍後再試");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{ backgroundColor: C.cream }}
    >
      <div className="w-full max-w-md fade-in">
        <div className="text-center mb-10">
          <div
            className="text-xs tracking-widest uppercase mb-3"
            style={{ color: C.clay }}
          >
            A Home in the Making
          </div>
          <h1
            className="font-display text-5xl mb-3"
            style={{ color: C.ink }}
          >
            築家手札
          </h1>
          <p
            className="font-display italic text-base"
            style={{ color: C.muted }}
          >
            一磚一瓦，皆有記憶
          </p>
        </div>

        <div
          className="rounded-2xl p-8"
          style={{
            backgroundColor: C.paper,
            border: `1px solid ${C.line}`,
          }}
        >
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => {
                setMode("login");
                setError("");
                setMessage("");
              }}
              className="flex-1 py-2 text-sm rounded-lg transition-colors"
              style={{
                backgroundColor: mode === "login" ? C.ink : "transparent",
                color: mode === "login" ? C.paper : C.muted,
              }}
            >
              登入
            </button>
            <button
              onClick={() => {
                setMode("signup");
                setError("");
                setMessage("");
              }}
              className="flex-1 py-2 text-sm rounded-lg transition-colors"
              style={{
                backgroundColor: mode === "signup" ? C.ink : "transparent",
                color: mode === "signup" ? C.paper : C.muted,
              }}
            >
              註冊
            </button>
          </div>

          <div className="space-y-3">
            <Input
              type="email"
              placeholder="電子信箱"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
            <Input
              type="password"
              placeholder="密碼（至少 6 字元）"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handle()}
              autoComplete={
                mode === "signup" ? "new-password" : "current-password"
              }
            />
          </div>

          {error && (
            <div
              className="mt-4 px-3 py-2 rounded-lg text-xs"
              style={{
                backgroundColor: "#FDEEE7",
                color: C.terracotta,
              }}
            >
              {error}
            </div>
          )}
          {message && (
            <div
              className="mt-4 px-3 py-2 rounded-lg text-xs"
              style={{
                backgroundColor: C.soft,
                color: C.sage,
              }}
            >
              {message}
            </div>
          )}

          <Button
            onClick={handle}
            disabled={loading}
            className="w-full mt-6 py-3"
          >
            {loading ? "處理中…" : mode === "login" ? "登入" : "建立帳號"}
          </Button>
        </div>

        <p
          className="text-center text-xs mt-6"
          style={{ color: C.muted }}
        >
          註冊即表示建立自己的築家計畫，可以邀請朋友一起參與。
        </p>
      </div>
    </div>
  );
}
