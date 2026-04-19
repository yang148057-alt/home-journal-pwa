import React, { useState } from "react";
import { Plus, Trash2, Wallet } from "lucide-react";
import { db } from "../lib/db";
import { C, today, formatMoney } from "../lib/utils";
import {
  PageHeader,
  Modal,
  Field,
  Input,
  Button,
  EmptyState,
} from "../components/UI";

export default function BudgetView({ project, budget, reload, onUpdateProject }) {
  const [creating, setCreating] = useState(false);
  const [editingTotal, setEditingTotal] = useState(false);
  const [totalInput, setTotalInput] = useState(
    String(project.total_budget || 0)
  );

  const items = budget || [];
  const spent = items.reduce((s, i) => s + Number(i.amount || 0), 0);
  const totalBudget = project.total_budget || 0;
  const remaining = totalBudget - spent;
  const pct =
    totalBudget > 0 ? Math.min(100, (spent / totalBudget) * 100) : 0;

  const categories = Array.from(new Set(items.map((i) => i.category)));
  const byCategory = categories.map((c) => ({
    name: c,
    amount: items
      .filter((i) => i.category === c)
      .reduce((s, i) => s + Number(i.amount || 0), 0),
  }));

  const addItem = async (item) => {
    try {
      await db.createBudgetItem(project.id, item);
      await reload();
      setCreating(false);
    } catch (e) {
      alert("新增失敗：" + e.message);
    }
  };

  const removeItem = async (id) => {
    if (!confirm("確定刪除這筆支出？")) return;
    try {
      await db.deleteBudgetItem(id);
      await reload();
    } catch (e) {
      alert("刪除失敗：" + e.message);
    }
  };

  const saveTotalBudget = async () => {
    try {
      await onUpdateProject({ total_budget: Number(totalInput) || 0 });
      setEditingTotal(false);
    } catch (e) {
      alert("更新失敗：" + e.message);
    }
  };

  return (
    <div className="px-6 md:px-16 py-8 md:py-14 max-w-6xl fade-in">
      <PageHeader
        chapter="04"
        title="預算帳本"
        subtitle="盯緊每一筆開銷，讓夢想家不超支。"
        action={
          <Button
            onClick={() => setCreating(true)}
            className="flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden md:inline">新增支出</span>
          </Button>
        }
      />

      {creating && (
        <NewBudgetModal
          onClose={() => setCreating(false)}
          onCreate={addItem}
          categories={categories}
        />
      )}

      <div
        className="mt-6 p-5 md:p-8 rounded-xl"
        style={{ backgroundColor: C.paper, border: `1px solid ${C.line}` }}
      >
        <div className="grid grid-cols-3 gap-4 md:gap-8 items-center">
          <div>
            <div
              className="text-xs tracking-widest uppercase mb-2"
              style={{ color: C.muted }}
            >
              總預算
            </div>
            {editingTotal ? (
              <div className="flex items-center gap-2">
                <input
                  autoFocus
                  type="number"
                  value={totalInput}
                  onChange={(e) => setTotalInput(e.target.value)}
                  onBlur={saveTotalBudget}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") saveTotalBudget();
                  }}
                  className="font-display text-xl md:text-3xl bg-transparent outline-none w-full"
                  style={{ color: C.ink }}
                />
              </div>
            ) : (
              <button
                onClick={() => {
                  setTotalInput(String(totalBudget));
                  setEditingTotal(true);
                }}
                className="font-display text-xl md:text-3xl text-left block truncate w-full"
                style={{ color: C.ink }}
              >
                {formatMoney(totalBudget)}
              </button>
            )}
          </div>
          <div>
            <div
              className="text-xs tracking-widest uppercase mb-2"
              style={{ color: C.muted }}
            >
              已支出
            </div>
            <div
              className="font-display text-xl md:text-3xl truncate"
              style={{ color: C.terracotta }}
            >
              {formatMoney(spent)}
            </div>
          </div>
          <div>
            <div
              className="text-xs tracking-widest uppercase mb-2"
              style={{ color: C.muted }}
            >
              剩餘
            </div>
            <div
              className="font-display text-xl md:text-3xl truncate"
              style={{ color: remaining < 0 ? C.terracotta : C.sage }}
            >
              {formatMoney(remaining)}
            </div>
          </div>
        </div>

        <div className="mt-6">
          <div
            className="flex items-center justify-between mb-2 text-xs"
            style={{ color: C.muted }}
          >
            <span>使用進度</span>
            <span>{Math.round(pct)}%</span>
          </div>
          <div
            className="h-2 rounded-full overflow-hidden"
            style={{ backgroundColor: C.line }}
          >
            <div
              className="h-full transition-all"
              style={{
                width: `${pct}%`,
                backgroundColor:
                  pct > 100 ? C.terracotta : pct > 80 ? C.clay : C.sage,
              }}
            />
          </div>
        </div>

        {byCategory.length > 0 && (
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
            {byCategory.map((c) => {
              const catPct =
                totalBudget > 0 ? (c.amount / totalBudget) * 100 : 0;
              return (
                <div
                  key={c.name}
                  className="p-3 rounded-lg"
                  style={{
                    backgroundColor: C.cream,
                    border: `1px solid ${C.line}`,
                  }}
                >
                  <div className="text-xs truncate" style={{ color: C.muted }}>
                    {c.name}
                  </div>
                  <div
                    className="font-display text-base md:text-lg mt-1 truncate"
                    style={{ color: C.ink }}
                  >
                    {formatMoney(c.amount)}
                  </div>
                  <div className="text-xs" style={{ color: C.muted }}>
                    佔 {catPct.toFixed(1)}%
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-6 md:mt-8">
        <div
          className="text-xs tracking-widest uppercase mb-4"
          style={{ color: C.muted }}
        >
          所有支出 · 共 {items.length} 筆
        </div>
        {items.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title="還沒有支出記錄"
            hint="記下每一筆開銷，看著夢想一步步成形"
          />
        ) : (
          <>
            {/* 桌機版：表格 */}
            <div
              className="hidden md:block rounded-xl overflow-hidden"
              style={{
                backgroundColor: C.paper,
                border: `1px solid ${C.line}`,
              }}
            >
              <div
                className="grid grid-cols-12 gap-4 px-6 py-3 text-xs tracking-widest uppercase"
                style={{
                  backgroundColor: C.soft,
                  color: C.muted,
                  borderBottom: `1px solid ${C.line}`,
                }}
              >
                <div className="col-span-2">日期</div>
                <div className="col-span-2">分類</div>
                <div className="col-span-5">項目</div>
                <div className="col-span-2 text-right">金額</div>
                <div className="col-span-1"></div>
              </div>
              {items.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-12 gap-4 px-6 py-3 text-sm items-center"
                  style={{
                    borderBottom: `1px solid ${C.line}`,
                    color: C.ink,
                  }}
                >
                  <div className="col-span-2" style={{ color: C.muted }}>
                    {item.item_date}
                  </div>
                  <div className="col-span-2">
                    <span
                      className="px-2 py-0.5 rounded text-xs"
                      style={{
                        backgroundColor: C.soft,
                        color: C.terracotta,
                      }}
                    >
                      {item.category}
                    </span>
                  </div>
                  <div className="col-span-5">
                    <div>{item.description}</div>
                    {item.vendor && (
                      <div
                        className="text-xs mt-0.5"
                        style={{ color: C.muted }}
                      >
                        {item.vendor}
                      </div>
                    )}
                  </div>
                  <div
                    className="col-span-2 text-right font-display"
                    style={{ color: C.ink }}
                  >
                    {formatMoney(item.amount)}
                  </div>
                  <div className="col-span-1 text-right">
                    <button
                      onClick={() => removeItem(item.id)}
                      className="p-1 rounded"
                      style={{ color: C.muted }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* 手機版：卡片 */}
            <div className="md:hidden space-y-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-lg"
                  style={{
                    backgroundColor: C.paper,
                    border: `1px solid ${C.line}`,
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className="px-2 py-0.5 rounded text-xs"
                          style={{
                            backgroundColor: C.soft,
                            color: C.terracotta,
                          }}
                        >
                          {item.category}
                        </span>
                        <span
                          className="text-xs"
                          style={{ color: C.muted }}
                        >
                          {item.item_date}
                        </span>
                      </div>
                      <div
                        className="text-sm truncate"
                        style={{ color: C.ink }}
                      >
                        {item.description}
                      </div>
                      {item.vendor && (
                        <div
                          className="text-xs mt-0.5 truncate"
                          style={{ color: C.muted }}
                        >
                          {item.vendor}
                        </div>
                      )}
                    </div>
                    <div className="flex items-start gap-2">
                      <div
                        className="font-display text-base"
                        style={{ color: C.ink }}
                      >
                        {formatMoney(item.amount)}
                      </div>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-1 rounded"
                        style={{ color: C.muted }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function NewBudgetModal({ onClose, onCreate, categories }) {
  const defaultCats = ["設計費", "工程", "家具", "家電", "軟裝", "其他"];
  const allCats = Array.from(new Set([...defaultCats, ...categories]));
  const [category, setCategory] = useState(allCats[0]);
  const [customCat, setCustomCat] = useState("");
  const [description, setDescription] = useState("");
  const [vendor, setVendor] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today());

  return (
    <Modal onClose={onClose} title="新增支出">
      <div className="space-y-4">
        <Field label="分類">
          <div className="flex flex-wrap gap-2">
            {allCats.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className="px-3 py-1.5 rounded-lg text-sm transition-colors"
                style={{
                  backgroundColor: category === c ? C.terracotta : C.cream,
                  color: category === c ? C.paper : C.muted,
                  border: `1px solid ${
                    category === c ? C.terracotta : C.line
                  }`,
                }}
              >
                {c}
              </button>
            ))}
            <input
              value={customCat}
              onChange={(e) => setCustomCat(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && customCat.trim()) {
                  setCategory(customCat.trim());
                  setCustomCat("");
                }
              }}
              placeholder="+ 自訂"
              className="px-3 py-1.5 rounded-lg text-sm outline-none"
              style={{
                backgroundColor: C.cream,
                border: `1px dashed ${C.line}`,
                color: C.ink,
                width: "90px",
              }}
            />
          </div>
        </Field>
        <Field label="項目">
          <Input
            autoFocus
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="例如：客廳沙發"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="金額">
            <Input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
            />
          </Field>
          <Field label="日期">
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </Field>
        </div>
        <Field label="廠商 / 來源（選填）">
          <Input
            value={vendor}
            onChange={(e) => setVendor(e.target.value)}
            placeholder="例如：宜家家居"
          />
        </Field>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            取消
          </Button>
          <Button
            onClick={() => {
              if (!description.trim() || !amount) {
                alert("請填寫項目與金額");
                return;
              }
              onCreate({
                category,
                description: description.trim(),
                vendor: vendor.trim(),
                amount: Number(amount),
                date,
              });
            }}
          >
            新增
          </Button>
        </div>
      </div>
    </Modal>
  );
}
