"use client";

import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useRef, useState, type RefObject, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { IMAGE_ACCEPT, absoluteUrl, checkImageFile, htmlStats, uploadImage, type ImageStorage } from "../../lib/blogsApi";
import { Icon, Spinner, inputClass, type IconName } from "../ui";

type Mode = "visual" | "html";

/**
 * HTML the visual editor can't represent exactly: wrappers, tables, embeds,
 * scripts, inline styles and classes. Only then is the "edit in HTML" note shown.
 */
const CUSTOM_HTML = /<(script|style|iframe|video|audio|table|div|span|section|article|figure|figcaption|form|svg|picture|source|embed|object)\b|\s(class|style|id|data-[\w-]+)=/i;
const hasCustomHtml = (html: string) => CUSTOM_HTML.test(html);

function ToolButton({ label, icon, text, active, disabled, onClick }: { label: string; icon?: IconName; text?: ReactNode; active?: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()} // keep the editor's selection
      onClick={onClick}
      className={cn(
        "flex h-8 min-w-8 shrink-0 cursor-pointer items-center justify-center rounded-md px-1.5 text-[14px] text-(--d-ink-2) transition-colors hover:bg-(color:--d-hover) hover:text-(--d-ink) disabled:cursor-not-allowed disabled:opacity-35",
        active && "bg-(color:--d-chip) text-(--d-accent) shadow-[inset_0_0_0_1px_var(--d-line)]"
      )}
    >
      {icon ? <Icon name={icon} className="size-[17px]" /> : text}
    </button>
  );
}

const Divider = () => <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-(color:--d-line)" />;

function Toolbar({ editor, onLink, onImage, uploading, canUpload }: { editor: Editor; onLink: () => void; onImage: () => void; uploading: boolean; canUpload: boolean }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      h4: e.isActive("heading", { level: 4 }),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      code: e.isActive("code"),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      codeBlock: e.isActive("codeBlock"),
      link: e.isActive("link"),
      left: e.isActive({ textAlign: "left" }),
      center: e.isActive({ textAlign: "center" }),
      right: e.isActive({ textAlign: "right" }),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });
  const chain = () => editor.chain().focus();

  return (
    <div role="toolbar" aria-label="Formatting" className="flex flex-wrap items-center gap-0.5 px-2 py-1.5">
      <ToolButton label="Undo" icon="undo" disabled={!s.canUndo} onClick={() => chain().undo().run()} />
      <ToolButton label="Redo" icon="redo" disabled={!s.canRedo} onClick={() => chain().redo().run()} />
      <Divider />
      <ToolButton label="Paragraph" text={<span className="font-serif-roman text-[17px]">¶</span>} active={!s.h2 && !s.h3 && !s.h4 && !s.codeBlock} onClick={() => chain().setParagraph().run()} />
      <ToolButton label="Heading 2" text={<b className="text-[13px]">H2</b>} active={s.h2} onClick={() => chain().toggleHeading({ level: 2 }).run()} />
      <ToolButton label="Heading 3" text={<b className="text-[13px]">H3</b>} active={s.h3} onClick={() => chain().toggleHeading({ level: 3 }).run()} />
      <ToolButton label="Heading 4" text={<b className="text-[13px]">H4</b>} active={s.h4} onClick={() => chain().toggleHeading({ level: 4 }).run()} />
      <Divider />
      <ToolButton label="Bold (Ctrl+B)" text={<b className="text-[15px]">B</b>} active={s.bold} onClick={() => chain().toggleBold().run()} />
      <ToolButton label="Italic (Ctrl+I)" text={<i className="font-serif-italic text-[17px]">I</i>} active={s.italic} onClick={() => chain().toggleItalic().run()} />
      <ToolButton label="Underline (Ctrl+U)" text={<u className="text-[15px]">U</u>} active={s.underline} onClick={() => chain().toggleUnderline().run()} />
      <ToolButton label="Strikethrough" icon="strike" active={s.strike} onClick={() => chain().toggleStrike().run()} />
      <ToolButton label="Inline code" text={<span className="font-typewriter text-[13px] font-bold">{"<>"}</span>} active={s.code} onClick={() => chain().toggleCode().run()} />
      <Divider />
      <ToolButton label="Bulleted list" icon="list" active={s.bullet} onClick={() => chain().toggleBulletList().run()} />
      <ToolButton label="Numbered list" icon="listOrdered" active={s.ordered} onClick={() => chain().toggleOrderedList().run()} />
      <ToolButton label="Quote" icon="quote" active={s.quote} onClick={() => chain().toggleBlockquote().run()} />
      <ToolButton label="Code block" icon="code" active={s.codeBlock} onClick={() => chain().toggleCodeBlock().run()} />
      <ToolButton label="Divider line" icon="minus" onClick={() => chain().setHorizontalRule().run()} />
      <Divider />
      <ToolButton label="Align left" icon="alignLeft" active={s.left} onClick={() => chain().setTextAlign("left").run()} />
      <ToolButton label="Align centre" icon="alignCenter" active={s.center} onClick={() => chain().setTextAlign("center").run()} />
      <ToolButton label="Align right" icon="alignRight" active={s.right} onClick={() => chain().setTextAlign("right").run()} />
      <Divider />
      <ToolButton label={s.link ? "Edit link" : "Add link"} icon="link" active={s.link} onClick={onLink} />
      <ToolButton
        label={canUpload ? "Insert image (JPG / WEBP, max 600 KB)" : "Add a title first: images are filed under the blog's slug"}
        text={uploading ? <Spinner /> : <Icon name="image" className="size-[17px]" />}
        disabled={uploading || !canUpload}
        onClick={onImage}
      />
    </div>
  );
}

/**
 * Blog body editor. Visual mode is a TipTap editor; HTML mode edits the raw
 * HTML. The HTML string is the source of truth and is only rewritten when
 * someone types in Visual mode, so hand-written HTML is kept exactly.
 */
export function RichTextEditor({
  value,
  onChange,
  slug,
  storage,
  invalid,
  onNotify,
  onImageUploaded,
  insertRef,
}: {
  value: string;
  onChange: (html: string) => void;
  slug: string;
  /** Where the toolbar's image button uploads story images. */
  storage: ImageStorage;
  invalid?: boolean;
  onNotify: (tone: "success" | "error", text: string) => void;
  /** Called after the toolbar uploaded an image (so the image list can refresh). */
  onImageUploaded?: () => void;
  /** Filled with a function that inserts an image at the cursor (used by the story-images panel). */
  insertRef?: RefObject<((src: string, alt: string) => void) | null>;
}) {
  const [mode, setMode] = useState<Mode>("visual");
  const [lossy, setLossy] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https", HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" } },
      }),
      Image.configure({ HTMLAttributes: { loading: "lazy" } }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder: "Start writing your story… Use the toolbar for headings, lists, links and images." }),
    ],
    content: value,
    editorProps: { attributes: { class: "blog-prose min-h-[420px] px-5 py-5 outline-none sm:px-8 sm:py-7", "aria-label": "Blog content" } },
    onCreate: () => setLossy(hasCustomHtml(value)),
    onUpdate: ({ editor: e }) => {
      setLossy(false);
      onChangeRef.current(e.isEmpty ? "" : e.getHTML());
    },
  });

  const switchMode = (next: Mode) => {
    if (next === mode) return;
    if (next === "visual" && editor) {
      // load the (possibly hand-edited) HTML without treating it as a visual edit
      editor.commands.setContent(value, { emitUpdate: false });
      setLossy(hasCustomHtml(value));
    }
    setLinkOpen(false);
    setMode(next);
  };

  const openLink = () => {
    if (!editor) return;
    setLinkUrl((editor.getAttributes("link").href as string | undefined) ?? "");
    setLinkOpen(true);
  };
  const applyLink = () => {
    if (!editor) return;
    const url = linkUrl.trim();
    const chain = editor.chain().focus().extendMarkRange("link");
    if (!url) chain.unsetLink().run();
    else {
      const href = /^(https?:|mailto:|tel:|\/|#)/i.test(url) ? url : `https://${url}`;
      if (editor.state.selection.empty && !editor.isActive("link")) {
        chain.insertContent({ type: "text", text: url, marks: [{ type: "link", attrs: { href } }] }).run();
      } else chain.setLink({ href }).run();
    }
    setLinkOpen(false);
  };

  const insertImage = async (file: File) => {
    const problem = checkImageFile(file);
    if (problem) return onNotify("error", problem);
    setUploading(true);
    const result = await uploadImage(file, slug, storage);
    setUploading(false);
    if (!result.ok) return onNotify("error", result.message);
    const alt = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
    editor?.chain().focus().setImage({ src: absoluteUrl(result.image.url), alt }).run();
    onImageUploaded?.();
    onNotify("success", "Image added to the story.");
  };

  // Lets the story-images panel drop an image in, in either mode
  useEffect(() => {
    if (!insertRef) return;
    insertRef.current = (src, alt) => {
      const safeAlt = alt.replace(/"/g, "&quot;");
      if (mode === "html" || !editor) {
        const separator = !value || value.endsWith("\n") ? "" : "\n";
        onChangeRef.current(`${value}${separator}<p><img src="${src}" alt="${safeAlt}"></p>`);
      } else {
        editor.chain().focus().setImage({ src, alt }).run();
      }
      onNotify("success", "Image inserted into the story.");
    };
  });

  const stats = htmlStats(value);

  return (
    <div
      className={cn(
        "overflow-clip rounded-[3px] bg-(color:--d-paper) shadow-[0_10px_24px_-10px_var(--d-shadow),0_1px_2px_var(--d-shadow)]",
        invalid && "shadow-[0_0_0_2px_#e05a47,0_10px_24px_-10px_var(--d-shadow)]"
      )}
    >
      <div className="sticky top-16 z-20 border-b-2 border-dashed border-(--d-line) bg-(color:--d-paper)/95 backdrop-blur">
        <div className="flex items-center justify-between gap-2 border-b border-(--d-rule) px-3 pt-2">
          <div role="tablist" aria-label="Editor mode" className="flex gap-1">
            {(["visual", "html"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => switchMode(m)}
                className={cn(
                  "-mb-px flex cursor-pointer items-center gap-1.5 rounded-t-md border-b-2 px-3 py-2 font-typewriter text-[11px] font-bold tracking-[1.4px] uppercase transition-colors",
                  mode === m ? "border-(--d-accent) text-(--d-ink)" : "border-transparent text-(--d-ink-3) hover:text-(--d-ink)"
                )}
              >
                <Icon name={m === "visual" ? "pen" : "code"} className="size-3.5" />
                {m === "visual" ? "Visual" : "HTML"}
              </button>
            ))}
          </div>
          <span className="hidden pb-1.5 font-typewriter text-[11px] text-(--d-ink-3) sm:block">
            {stats.words.toLocaleString("en-IN")} words · {stats.minutes} min read
          </span>
        </div>
        {mode === "visual" && editor && <Toolbar editor={editor} onLink={openLink} onImage={() => fileRef.current?.click()} uploading={uploading} canUpload={Boolean(slug)} />}
        {mode === "visual" && linkOpen && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              applyLink();
            }}
            className="flex flex-wrap items-center gap-2 border-t border-(--d-rule) px-3 py-2"
          >
            <Icon name="link" className="size-4 text-(--d-ink-3)" />
            <input
              autoFocus
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && setLinkOpen(false)}
              placeholder="https://example.com or /contact"
              aria-label="Link address"
              className={cn(inputClass, "h-9 min-w-0 flex-1 text-[14px]")}
            />
            <button type="submit" className="h-9 cursor-pointer rounded-full bg-(color:--d-accent) px-4 text-[13px] font-bold text-white">
              {linkUrl.trim() ? "Apply" : "Remove link"}
            </button>
            <button type="button" onClick={() => setLinkOpen(false)} className="h-9 cursor-pointer rounded-full px-3 text-[13px] font-semibold text-(--d-ink-2) hover:bg-(color:--d-hover)">
              Cancel
            </button>
          </form>
        )}
      </div>

      {mode === "visual" && lossy && (
        <p className="flex items-start gap-2 border-b border-(--d-rule) bg-[#fbe9a6]/60 px-5 py-2.5 text-[13px] leading-snug text-[#5a4716] dark:bg-[#b98b29]/15 dark:text-[#e9d49a]">
          <Icon name="alert" className="mt-px size-4 shrink-0" />
          <span>
            This story has HTML the visual editor can&apos;t show exactly (custom classes, scripts, embeds…). It&apos;s saved untouched unless you type here. To keep it exact, edit in the <b>HTML</b> tab.
          </span>
        </p>
      )}

      {mode === "visual" ? (
        editor ? (
          <EditorContent editor={editor} />
        ) : (
          <div className="flex min-h-[420px] items-center justify-center gap-2 text-sm text-(--d-ink-3)">
            <Spinner /> Loading editor…
          </div>
        )
      ) : (
        <div>
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            spellCheck={false}
            aria-label="Blog content HTML"
            placeholder="<h2>Your heading</h2>&#10;<p>Your paragraph…</p>"
            className="block min-h-[460px] w-full resize-y bg-[#fbf8f1] px-5 py-5 font-typewriter text-[13.5px] leading-relaxed text-(--d-ink) outline-none placeholder:text-(--d-ink-3) sm:px-8 dark:bg-[#232024]"
          />
          <p className="border-t border-(--d-rule) px-5 py-2 text-[12px] text-(--d-ink-3)">This is exactly the HTML that will be saved. Nothing is removed or rewritten.</p>
        </div>
      )}

      <input
        ref={fileRef}
        type="file"
        accept={IMAGE_ACCEPT}
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void insertImage(file);
        }}
      />
    </div>
  );
}
