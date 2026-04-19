import React from "react";
import { X } from "lucide-react";
import { C } from "../lib/utils";

export function Modal({ children, onClose, title }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-6"
      style={{ backgroundColor: "rgba(43, 37, 32, 0.45)" }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full md:max-w-xl rounded-t-3xl md:rounded-2xl p-6 md:p-8 slide-up md:fade-in max-h-[90vh] overflow-y-auto"
        style={{ backgroundColor: C.paper }}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-display text-2xl" style={{ color: C.ink }}>
            {title}
          </h3>
          <button
            onClick={onClose}
            className="p-2 -m-2 rounded"
            style={{ color: C.muted }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <div>
      <label
        className="text-xs tracking-widest uppercase block mb-2"
        style={{ color: C.muted }}
      >
        {label}
      </label>
      {children}
    </div>
  );
}

export function Input(props) {
  return (
    <input
      {...props}
      className="w-full px-4 py-3 rounded-lg outline-none text-sm"
      style={{
        backgroundColor: C.cream,
        border: `1px solid ${C.line}`,
        color: C.ink,
        ...props.style,
      }}
    />
  );
}

export function TextArea(props) {
  return (
    <textarea
      {...props}
      className="w-full px-4 py-3 rounded-lg outline-none text-sm leading-relaxed resize-none"
      style={{
        backgroundColor: C.cream,
        border: `1px solid ${C.line}`,
        color: C.ink,
        ...props.style,
      }}
    />
  );
}

export function Button({ variant = "primary", children, ...props }) {
  const styles = {
    primary: { backgroundColor: C.terracotta, color: C.paper },
    dark: { backgroundColor: C.ink, color: C.paper },
    outline: {
      backgroundColor: "transparent",
      color: C.ink,
      border: `1px solid ${C.line}`,
    },
    ghost: { backgroundColor: "transparent", color: C.muted },
  };
  return (
    <button
      {...props}
      className={`px-5 py-2.5 rounded-lg text-sm transition-all active:scale-95 disabled:opacity-50 ${props.className || ""}`}
      style={{ ...styles[variant], ...props.style }}
    >
      {children}
    </button>
  );
}

export function Chip({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className="px-3 py-1.5 rounded-full text-xs transition-colors whitespace-nowrap"
      style={{
        backgroundColor: active ? C.ink : "transparent",
        color: active ? C.paper : C.muted,
        border: `1px solid ${active ? C.ink : C.line}`,
      }}
    >
      {children}
    </button>
  );
}

export function EmptyState({ title, hint, icon: Icon }) {
  return (
    <div
      className="rounded-xl p-10 text-center"
      style={{
        backgroundColor: C.paper,
        border: `1px dashed ${C.line}`,
      }}
    >
      {Icon && (
        <Icon
          className="w-6 h-6 mx-auto mb-3"
          style={{ color: C.muted }}
        />
      )}
      <div
        className="font-display italic text-lg mb-1"
        style={{ color: C.ink }}
      >
        {title}
      </div>
      <div className="text-sm" style={{ color: C.muted }}>
        {hint}
      </div>
    </div>
  );
}

export function PageHeader({ chapter, title, subtitle, action }) {
  return (
    <div className="flex items-end justify-between gap-4 mb-6 md:mb-8">
      <div className="min-w-0">
        <div
          className="text-xs tracking-widest uppercase mb-2"
          style={{ color: C.clay }}
        >
          Chapter {chapter}
        </div>
        <h2
          className="font-display text-2xl md:text-4xl mb-1 md:mb-2"
          style={{ color: C.ink }}
        >
          {title}
        </h2>
        <p
          className="font-display italic text-sm md:text-base hidden md:block"
          style={{ color: C.muted }}
        >
          {subtitle}
        </p>
      </div>
      {action}
    </div>
  );
}

export function LoadingScreen({ text = "載入中…" }) {
  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ backgroundColor: C.cream }}
    >
      <div className="flex flex-col items-center gap-3">
        <div
          className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin"
          style={{ borderColor: C.terracotta, borderTopColor: "transparent" }}
        />
        <p
          className="font-display italic text-sm"
          style={{ color: C.muted }}
        >
          {text}
        </p>
      </div>
    </div>
  );
}
