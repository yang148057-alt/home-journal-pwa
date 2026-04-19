import React, { useRef, useState } from "react";
import { Plus, X, Upload, Link as LinkIcon, Image as ImageIcon } from "lucide-react";
import { db } from "../lib/db";
import { C } from "../lib/utils";
import {
  PageHeader,
  Modal,
  Field,
  Input,
  Button,
  Chip,
  EmptyState,
} from "../components/UI";

export default function InspirationView({ project, images, reload }) {
  const [creating, setCreating] = useState(false);
  const [filter, setFilter] = useState("all");

  const tags = Array.from(new Set(images.flatMap((i) => i.tags || [])));
  const filtered =
    filter === "all"
      ? images
      : images.filter((i) => (i.tags || []).includes(filter));

  const handleCreate = async (payload) => {
    try {
      await db.createImage(project.id, payload);
      await reload();
      setCreating(false);
    } catch (e) {
      alert("新增失敗：" + e.message);
    }
  };

  const handleRemove = async (id) => {
    if (!confirm("確定刪除這張圖片？")) return;
    try {
      await db.deleteImage(id);
      await reload();
    } catch (e) {
      alert("刪除失敗：" + e.message);
    }
  };

  const handleUpdate = async (id, patch) => {
    try {
      await db.updateImage(id, patch);
      await reload();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="px-6 md:px-16 py-8 md:py-14 max-w-6xl fade-in">
      <PageHeader
        chapter="03"
        title="靈感剪貼"
        subtitle="收集觸動你的畫面，拼湊家的輪廓。"
        action={
          <Button
            onClick={() => setCreating(true)}
            className="flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden md:inline">新增靈感</span>
          </Button>
        }
      />

      {creating && (
        <NewImageModal
          project={project}
          onClose={() => setCreating(false)}
          onCreate={handleCreate}
        />
      )}

      {tags.length > 0 && (
        <div className="mt-4 md:mt-6 flex gap-2 flex-wrap overflow-x-auto pb-2 -mx-1 px-1">
          <Chip active={filter === "all"} onClick={() => setFilter("all")}>
            全部 {images.length}
          </Chip>
          {tags.map((t) => (
            <Chip
              key={t}
              active={filter === t}
              onClick={() => setFilter(t)}
            >
              {t}
            </Chip>
          ))}
        </div>
      )}

      <div className="mt-6 md:mt-8">
        {images.length === 0 ? (
          <EmptyState
            icon={ImageIcon}
            title="還沒收集任何靈感"
            hint="看到喜歡的畫面就存下來，慢慢拼出家的樣子"
          />
        ) : (
          <div
            className="columns-2 md:columns-3 lg:columns-4"
            style={{ columnGap: "1rem" }}
          >
            {filtered.map((img) => (
              <ImageCard
                key={img.id}
                image={img}
                onRemove={() => handleRemove(img.id)}
                onUpdate={(patch) => handleUpdate(img.id, patch)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ImageCard({ image, onRemove, onUpdate }) {
  const [editCap, setEditCap] = useState(false);
  const [cap, setCap] = useState(image.caption || "");
  const [tagInput, setTagInput] = useState("");

  const addTag = () => {
    const t = tagInput.trim();
    if (!t) return;
    const tags = [...(image.tags || []), t];
    onUpdate({ tags });
    setTagInput("");
  };

  const removeTag = (t) => {
    onUpdate({ tags: (image.tags || []).filter((x) => x !== t) });
  };

  return (
    <div
      className="mb-4 rounded-xl overflow-hidden break-inside-avoid group"
      style={{
        backgroundColor: C.paper,
        border: `1px solid ${C.line}`,
      }}
    >
      <div className="relative">
        <img
          src={image.src}
          alt={image.caption || ""}
          className="w-full block"
          loading="lazy"
          onError={(e) => {
            e.target.style.display = "none";
          }}
        />
        <button
          onClick={onRemove}
          className="absolute top-2 right-2 p-1.5 rounded-full opacity-0 group-hover:opacity-100 md:transition-opacity"
          style={{ backgroundColor: C.ink, color: C.paper }}
        >
          <X className="w-3 h-3" />
        </button>
      </div>
      <div className="p-3 md:p-4">
        {editCap ? (
          <input
            autoFocus
            value={cap}
            onChange={(e) => setCap(e.target.value)}
            onBlur={() => {
              onUpdate({ caption: cap });
              setEditCap(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                onUpdate({ caption: cap });
                setEditCap(false);
              }
            }}
            className="w-full bg-transparent outline-none text-sm"
            style={{ color: C.ink }}
          />
        ) : (
          <div
            onClick={() => setEditCap(true)}
            className="text-sm cursor-text"
            style={{ color: image.caption ? C.ink : C.muted }}
          >
            {image.caption || "加入說明…"}
          </div>
        )}
        <div className="flex flex-wrap gap-1.5 mt-2">
          {(image.tags || []).map((t) => (
            <span
              key={t}
              onClick={() => removeTag(t)}
              className="px-2 py-0.5 rounded text-xs cursor-pointer"
              style={{ backgroundColor: C.soft, color: C.terracotta }}
            >
              {t} ×
            </span>
          ))}
          <input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") addTag();
            }}
            onBlur={addTag}
            placeholder="+ 標籤"
            className="bg-transparent outline-none text-xs"
            style={{ color: C.muted, width: "50px" }}
          />
        </div>
      </div>
    </div>
  );
}

function NewImageModal({ project, onClose, onCreate }) {
  const [mode, setMode] = useState("upload");
  const [url, setUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [tags, setTags] = useState("");
  const [preview, setPreview] = useState("");
  const [fileToUpload, setFileToUpload] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const handleFile = (file) => {
    if (!file) return;
    setFileToUpload(file);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(file);
  };

  const save = async () => {
    setUploading(true);
    try {
      let finalSrc;
      if (mode === "url") {
        if (!url.trim()) {
          alert("請貼上圖片網址");
          setUploading(false);
          return;
        }
        finalSrc = url.trim();
      } else {
        if (!fileToUpload) {
          alert("請選擇圖片");
          setUploading(false);
          return;
        }
        finalSrc = await db.uploadImage(project.id, fileToUpload);
      }
      await onCreate({
        src: finalSrc,
        caption: caption.trim(),
        tags: tags
          .split(/[,，\s]+/)
          .map((t) => t.trim())
          .filter(Boolean),
      });
    } catch (e) {
      alert("上傳失敗：" + e.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal onClose={onClose} title="新增靈感">
      <div className="space-y-4">
        <div className="flex gap-2">
          <button
            onClick={() => setMode("upload")}
            className="flex-1 py-2.5 rounded-lg flex items-center justify-center gap-2 text-sm"
            style={{
              backgroundColor: mode === "upload" ? C.ink : C.cream,
              color: mode === "upload" ? C.paper : C.muted,
              border: `1px solid ${C.line}`,
            }}
          >
            <Upload className="w-4 h-4" />
            上傳圖片
          </button>
          <button
            onClick={() => setMode("url")}
            className="flex-1 py-2.5 rounded-lg flex items-center justify-center gap-2 text-sm"
            style={{
              backgroundColor: mode === "url" ? C.ink : C.cream,
              color: mode === "url" ? C.paper : C.muted,
              border: `1px solid ${C.line}`,
            }}
          >
            <LinkIcon className="w-4 h-4" />
            貼上網址
          </button>
        </div>

        {mode === "upload" ? (
          <div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleFile(e.target.files[0])}
              className="hidden"
            />
            {preview ? (
              <div className="relative">
                <img
                  src={preview}
                  alt=""
                  className="w-full rounded-lg"
                  style={{ maxHeight: "240px", objectFit: "cover" }}
                />
                <button
                  onClick={() => {
                    setPreview("");
                    setFileToUpload(null);
                  }}
                  className="absolute top-2 right-2 p-1.5 rounded-full"
                  style={{ backgroundColor: C.ink, color: C.paper }}
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => fileRef.current.click()}
                className="w-full py-12 rounded-lg text-sm"
                style={{
                  backgroundColor: C.cream,
                  border: `1px dashed ${C.line}`,
                  color: C.muted,
                }}
              >
                <Upload className="w-5 h-5 mx-auto mb-2" />
                點擊選擇圖片
              </button>
            )}
          </div>
        ) : (
          <Field label="圖片網址">
            <Input
              autoFocus
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://…"
            />
          </Field>
        )}

        <Field label="說明（選填）">
          <Input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="例如：客廳想要的光線氛圍"
          />
        </Field>

        <Field label="標籤（用空格或逗號分隔）">
          <Input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="例如：客廳 北歐風 木質"
          />
        </Field>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            取消
          </Button>
          <Button onClick={save} disabled={uploading}>
            {uploading ? "上傳中…" : "儲存"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
