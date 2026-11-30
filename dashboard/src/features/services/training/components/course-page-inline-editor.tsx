"use client";

import type { PartialBlock } from "@blocknote/core";
import {
	IconAlertCircle,
	IconCheck,
	IconCopy,
	IconDots,
	IconFileText,
	IconPlus,
	IconTrash,
	IconX,
} from "@tabler/icons-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export type EditorPage = {
	id: string;
	title: string;
	content: PartialBlock[];
};

type SerializedPages = {
	version: 1;
	pages: EditorPage[];
};

type BlockNoteEditorComponent =
	typeof import("./course-blocknote-editor").CourseBlockNoteEditor;

const EMPTY_DOCUMENT: PartialBlock[] = [{ type: "paragraph" }];

function newPage(title = ""): EditorPage {
	return {
		id: `page-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
		title,
		content: [...EMPTY_DOCUMENT],
	};
}

function toInlineContent(text: string) {
	return text ? [{ type: "text" as const, text, styles: {} }] : [];
}

/** Migrate the hand-written editor's legacy blocks and old plain text to BlockNote blocks. */
function normalizeLegacyContent(value: unknown): PartialBlock[] {
	if (typeof value === "string") {
		return value.trim()
			? [{ type: "paragraph", content: toInlineContent(value) }]
			: [...EMPTY_DOCUMENT];
	}
	if (!Array.isArray(value) || value.length === 0) return [...EMPTY_DOCUMENT];

	return value.map((raw): PartialBlock => {
		if (!raw || typeof raw !== "object") return { type: "paragraph" };
		const block = raw as {
			id?: unknown;
			type?: string;
			content?: unknown;
			children?: unknown;
			props?: Record<string, unknown>;
		};
		// مستندات BlockNote الحقيقية تحتوي id أو children أو مصفوفة content أو أنواع أعمدة/جداول/وسائط — تُمرَّر كما هي دون تجريد
		const isBlockNoteBlock =
			typeof block.id === "string" ||
			Array.isArray(block.children) ||
			Array.isArray(block.content) ||
			block.type === "columnList" ||
			block.type === "column" ||
			block.type === "table" ||
			block.type === "divider" ||
			block.type === "video" ||
			block.type === "audio" ||
			block.type === "file" ||
			(block.content !== undefined && typeof block.content === "object");

		if (isBlockNoteBlock) {
			return raw as PartialBlock;
		}

		const text = typeof block.content === "string" ? block.content : "";
		const content = toInlineContent(text);
		switch (block.type) {
			case "heading":
				return {
					type: "heading",
					props: {
						level: block.props?.level === 1 ? 1 : block.props?.level === 3 ? 3 : 2,
					},
					content,
				};
			case "bulletListItem":
				return { type: "bulletListItem", content };
			case "numberedListItem":
				return { type: "numberedListItem", content };
			case "codeBlock":
				return { type: "codeBlock", props: { language: "text" }, content: text };
			case "quote":
				return { type: "paragraph", props: { textColor: "gray" }, content };
			case "image":
				return block.props?.url
					? {
							type: "image",
							props: {
								url: String(block.props.url),
								caption: String(block.props.caption ?? ""),
							},
						}
					: { type: "paragraph", content };
			default:
				return { type: "paragraph", content };
		}
	});
}

export function readPages(initialContent?: string | null): EditorPage[] {
	if (!initialContent) return [newPage()];
	try {
		const parsed: unknown = JSON.parse(initialContent);
		if (
			parsed &&
			typeof parsed === "object" &&
			"version" in parsed &&
			"pages" in parsed &&
			Array.isArray(parsed.pages)
		) {
			const pages = parsed.pages as Partial<EditorPage>[];
			if (pages.length) {
				return pages.map((page, index) => ({
					id: page.id || `page-${index + 1}`,
					title: typeof page.title === "string" ? page.title : `الصفحة ${index + 1}`,
					content: normalizeLegacyContent(page.content),
				}));
			}
		}
		return [{ ...newPage(), content: normalizeLegacyContent(parsed) }];
	} catch {
		return [{ ...newPage(), content: normalizeLegacyContent(initialContent) }];
	}
}

export function serializePages(pages: EditorPage[]): string {
	const data: SerializedPages = { version: 1, pages };
	return JSON.stringify(data);
}

export function createInitialPageContent(): string {
	return serializePages([newPage()]);
}

function blockHasContent(block: PartialBlock): boolean {
	const blockType = block.type as string | undefined;
	if (blockType === "columnList" || blockType === "column") {
		return Array.isArray(block.children) && block.children.some(blockHasContent);
	}
	if (blockType && blockType !== "paragraph") return true;
	if (typeof block.content === "string" && block.content.trim().length > 0) return true;
	if (Array.isArray(block.content)) {
		const hasInline = block.content.some((item) => {
			if (!item || typeof item !== "object") return false;
			if ("text" in item && typeof item.text === "string") return item.text.trim().length > 0;
			return true;
		});
		if (hasInline) return true;
	}
	return Array.isArray(block.children) && block.children.some(blockHasContent);
}

function hasMeaningfulPageContent(pages: EditorPage[]): boolean {
	return (
		pages.length > 1 ||
		pages.some((page) => Boolean(page.title.trim() || page.content.some(blockHasContent)))
	);
}

interface CoursePageBlocksFieldProps {
	value?: string | null;
	onChange: (serialized: string) => void;
	onActivePageChange?: (pageId: string) => void;
	showPageTitle?: boolean;
	bodyPlaceholder?: string;
	disabled?: boolean;
	/** Return empty string when only a blank default paragraph remains so form validation can flag empty lessons. */
	emitEmptyWhenBlank?: boolean;
	minEditorHeightClassName?: string;
	className?: string;
}

export function CoursePageBlocksField({
	value,
	onChange,
	onActivePageChange,
	showPageTitle = false,
	bodyPlaceholder,
	disabled = false,
	emitEmptyWhenBlank = true,
	minEditorHeightClassName = "min-h-[260px]",
	className,
}: CoursePageBlocksFieldProps) {
	const [pages, setPages] = useState<EditorPage[]>(() => readPages(value));
	const [activePageId, setActivePageId] = useState<string | null>(null);
	const [BlockNoteEditor, setBlockNoteEditor] = useState<BlockNoteEditorComponent | null>(
		null,
	);
	const lastEmittedRef = useRef<string | null | undefined>(value);

	const activePage = pages.find((page) => page.id === activePageId) ?? pages[0];

	useEffect(() => {
		if (activePage?.id) onActivePageChange?.(activePage.id);
	}, [activePage?.id, onActivePageChange]);

	useEffect(() => {
		let cancelled = false;
		void import("./course-blocknote-editor").then((module) => {
			if (!cancelled) setBlockNoteEditor(() => module.CourseBlockNoteEditor);
		});
		return () => {
			cancelled = true;
		};
	}, []);

	useEffect(() => {
		if (value === lastEmittedRef.current) return;
		lastEmittedRef.current = value;
		const parsed = readPages(value);
		setPages(parsed);
		setActivePageId(parsed[0]?.id ?? null);
	}, [value]);

	const commitPages = useCallback(
		(next: EditorPage[]) => {
			const nextSerialized =
				!emitEmptyWhenBlank || hasMeaningfulPageContent(next) ? serializePages(next) : "";
			lastEmittedRef.current = nextSerialized;
			onChange(nextSerialized);
		},
		[emitEmptyWhenBlank, onChange],
	);

	const updatePage = (id: string, update: Partial<EditorPage>) => {
		setPages((current) => {
			const next = current.map((page) => (page.id === id ? { ...page, ...update } : page));
			commitPages(next);
			return next;
		});
	};

	const addPage = () => {
		const page = newPage();
		const next = [...pages, page];
		setPages(next);
		setActivePageId(page.id);
		commitPages(next);
	};

	const duplicatePage = (id: string) => {
		const sourceIndex = pages.findIndex((page) => page.id === id);
		if (sourceIndex === -1) return;
		const source = pages[sourceIndex];
		const baseTitle = source.title.trim() || `الصفحة ${sourceIndex + 1}`;
		const copy: EditorPage = {
			...newPage(`${baseTitle} (نسخة)`),
			content: structuredClone(source.content),
		};
		const next = [...pages.slice(0, sourceIndex + 1), copy, ...pages.slice(sourceIndex + 1)];
		setPages(next);
		setActivePageId(copy.id);
		commitPages(next);
	};

	const deletePage = (id: string) => {
		if (pages.length <= 1) return;
		const next = pages.filter((page) => page.id !== id);
		setPages(next);
		if (activePage?.id === id) setActivePageId(next[0].id);
		commitPages(next);
	};

	return (
		<div
			className={cn(
				"sanad-page-canvas overflow-hidden",
				showPageTitle
					? "rounded-none border-0 bg-transparent"
					: "rounded-[6px] border border-[#E5E5E5] dark:border-border bg-white dark:bg-card",
				disabled && "pointer-events-none opacity-60",
				className,
			)}
			dir="rtl"
		>
			{/* عنوان الصفحة + زر الثلاث نقاط لإضافة ورؤية والتبديل بين الصفحات */}
			{(showPageTitle || pages.length > 0) && activePage && (
				<div
					className={cn(
						"flex items-center justify-between gap-2 px-4 pt-3 ps-[54px]",
						showPageTitle ? "pe-10" : "pe-3",
					)}
				>
					{showPageTitle || pages.length > 1 ? (
						<input
							value={activePage.title}
							onChange={(event) => updatePage(activePage.id, { title: event.target.value })}
							aria-label="اسم الصفحة"
							className="sanad-page-text-input min-w-0 flex-1 border-0 bg-transparent p-0 text-[24px] font-bold leading-snug text-[#08090A] dark:text-foreground outline-none placeholder:text-[#9B9B9D]"
							placeholder="بدون عنوان"
						/>
					) : (
						<div className="flex-1" />
					)}

					<DropdownMenu dir="rtl">
						<DropdownMenuTrigger asChild>
							<button
								type="button"
								aria-label="إدارة صفحات الدرس"
								title="صفحات الدرس وإضافة صفحة جديدة"
								className="flex h-[22px] shrink-0 items-center gap-1 rounded-[4px] border-[0.75px] border-[#E5E5E5] dark:border-border bg-white dark:bg-card px-1.5 text-[10px] font-semibold text-[#161616] dark:text-foreground hover:border-primary/60 hover:bg-[#FAFAFA] dark:hover:bg-muted transition-colors cursor-pointer"
							>
								<IconDots className="size-3.5" />
								{pages.length > 1 && (
									<span className="text-[10px] font-bold text-primary tabular-nums">
										{pages.length}
									</span>
								)}
							</button>
						</DropdownMenuTrigger>
						<DropdownMenuContent
							align="end"
							className="flex w-[228px] flex-col gap-1 rounded-[4px] border border-[#E5E5E5] dark:border-border bg-white dark:bg-card px-1.5 py-2 shadow-[0px_4px_12px_rgba(0,0,0,0.12)] ring-0 z-50"
						>
							<DropdownMenuLabel className="flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-[#6B6B67] dark:text-muted-foreground">
								<span>صفحات الدرس</span>
								<span className="tabular-nums text-[10px]">{pages.length}</span>
							</DropdownMenuLabel>
							<DropdownMenuSeparator className="my-0.5 bg-[#EFEFEF] dark:bg-border" />
							<div className="max-h-56 overflow-y-auto space-y-0.5">
								{pages.map((page, index) => {
									const isCurrent = activePage.id === page.id;
									return (
										<div
											key={page.id}
											className={cn(
												"flex h-[31px] items-center gap-1 rounded-[4px] px-1 transition-colors",
												isCurrent
													? "bg-primary/10 dark:bg-primary/15"
													: "hover:bg-[#F2F2F2] dark:hover:bg-muted",
											)}
										>
											<DropdownMenuItem
												onSelect={() => setActivePageId(page.id)}
												className={cn(
													"flex flex-1 min-w-0 items-center justify-between gap-2 rounded-[4px] bg-transparent! px-1.5 py-1 text-[12px] focus:bg-transparent cursor-pointer",
													isCurrent
														? "font-bold text-primary"
														: "font-medium text-[#08090A] dark:text-foreground",
												)}
											>
												<span className="flex min-w-0 items-center gap-2">
													<IconFileText
														className={cn(
															"size-4 shrink-0",
															isCurrent
																? "text-primary"
																: "text-[#6B6B67] dark:text-muted-foreground",
														)}
													/>
													<span className="truncate">
														{page.title || `الصفحة ${index + 1}`}
													</span>
												</span>
												{isCurrent && <IconCheck className="size-3.5 shrink-0 text-primary" />}
											</DropdownMenuItem>
											<div className="flex shrink-0 items-center gap-0.5">
												<button
													type="button"
													onClick={(e) => {
														e.stopPropagation();
														duplicatePage(page.id);
													}}
													aria-label={`استنساخ ${page.title || `الصفحة ${index + 1}`}`}
													title="استنساخ"
													className="flex size-6 items-center justify-center rounded-[4px] text-[#6B6B67] dark:text-muted-foreground hover:bg-white dark:hover:bg-background hover:text-[#08090A] dark:hover:text-foreground transition-colors cursor-pointer"
												>
													<IconCopy className="size-3.5" />
												</button>
												{pages.length > 1 && (
													<button
														type="button"
														onClick={(e) => {
															e.stopPropagation();
															deletePage(page.id);
														}}
														aria-label={`حذف ${page.title || `الصفحة ${index + 1}`}`}
														title="حذف"
														className="flex size-6 items-center justify-center rounded-[4px] text-[#9B9B9D] hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-[#DC2626] transition-colors cursor-pointer"
													>
														<IconTrash className="size-3.5" />
													</button>
												)}
											</div>
										</div>
									);
								})}
							</div>
							<DropdownMenuSeparator className="my-0.5 bg-[#EFEFEF] dark:bg-border" />
							<DropdownMenuItem
								onSelect={addPage}
								className="h-[29px] justify-start gap-2 rounded-[4px] px-2 text-[12px] font-bold text-[#08090A] dark:text-foreground focus:bg-[#F2F2F2] dark:focus:bg-muted cursor-pointer"
							>
								<IconPlus className="size-4 text-primary" />
								<span>إضافة صفحة جديدة</span>
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			)}

			{/* محرر BlockNote مفتوح بمقبض + و ⋮⋮ على اليمين */}
			<div className="py-2">
				{activePage && BlockNoteEditor ? (
					<BlockNoteEditor
						key={activePage.id}
						page={activePage}
						bodyPlaceholder={bodyPlaceholder}
						onChange={(content) => updatePage(activePage.id, { content })}
					/>
				) : (
					<Spinner containerClassName={cn("py-8 min-h-0", minEditorHeightClassName)} />
				)}
			</div>
		</div>
	);
}

interface CoursePageInlineEditorProps {
	initialTitle?: string;
	initialContent?: string | null;
	unitTitle?: string;
	onSave: (data: { title: string; content: string }) => Promise<void> | void;
	onValuesChange?: (data: { title: string; content: string }) => void;
	onCancel: () => void;
	isSaving?: boolean;
	autoSave?: boolean;
}

export function CoursePageInlineEditor({
	initialTitle = "",
	initialContent,
	unitTitle,
	onSave,
	onValuesChange,
	onCancel,
	isSaving = false,
	autoSave = true,
}: CoursePageInlineEditorProps) {
	const [title, setTitle] = useState(initialTitle);
	const [content, setContent] = useState<string>(
		() => initialContent ?? createInitialPageContent(),
	);
	const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
	const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const titleTextareaRef = useRef<HTMLTextAreaElement>(null);

	const save = useCallback(
		(nextTitle: string, nextContent: string) => {
			onValuesChange?.({ title: nextTitle, content: nextContent });
			if (!autoSave) return;
			if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
			setSaveState("saving");
			debounceTimerRef.current = setTimeout(async () => {
				try {
					await onSave({ title: nextTitle, content: nextContent });
					setSaveState("saved");
				} catch {
					setSaveState("error");
				}
			}, 1200);
		},
		[autoSave, onSave, onValuesChange],
	);

	useEffect(
		() => () => {
			if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
		},
		[],
	);

	// biome-ignore lint/correctness/useExhaustiveDependencies: resize the textarea when its value changes.
	useEffect(() => {
		const el = titleTextareaRef.current;
		if (el) {
			el.style.height = "auto";
			el.style.height = `${el.scrollHeight}px`;
		}
	}, [title]);

	const updateTitle = (value: string) => {
		setTitle(value);
		save(value, content);
	};

	const updateContent = (nextContent: string) => {
		setContent(nextContent);
		save(title, nextContent);
	};

	const saveNewLesson = () => {
		if (!title.trim()) {
			toast.error("يرجى إدخال عنوان الدرس أولاً");
			titleTextareaRef.current?.focus();
			return;
		}
		return onSave({ title: title.trim(), content });
	};

	return (
		<div
			className="flex min-h-0 flex-1 flex-col bg-white font-sans text-right"
			dir="rtl"
		>
			{/* شريط ترويسة موحّد مع بقية محررات الدروس في المنصة */}
			<div className="sticky top-0 z-20 flex shrink-0 items-center justify-between border-b border-[#E5E5E5] bg-white px-4 py-2.5 shadow-2xs">
				<div className="flex items-center gap-2">
					<span className="flex size-7 items-center justify-center rounded-md bg-[#6366F1]/10 text-[#6366F1]">
						<IconFileText className="size-4" />
					</span>
					<div className="flex flex-col">
						<div className="flex items-center gap-1.5">
							<span className="text-[12px] font-bold text-[#08090A]">
								{autoSave ? "محرر الصفحة التعليمية" : "إنشاء صفحة تعليمية"}
							</span>
							<span className="rounded bg-[#6366F1]/10 px-1.5 py-0.5 text-[9px] font-semibold text-[#6366F1]">
								صفحة
							</span>
						</div>
						{unitTitle && (
							<span className="text-[10px] text-[#6B6B67]">
								القسم: <span className="font-semibold text-[#08090A]">{unitTitle}</span>
							</span>
						)}
					</div>
				</div>

				<div className="flex items-center gap-2">
					<div className="px-1.5 py-0.5 text-[11px] font-medium">
						{saveState === "saving" || isSaving ? (
							<span className="flex items-center gap-1 text-[#4F6AE0]">
								<span className="size-1.5 animate-pulse rounded-full bg-[#4F6AE0]" />
								جارٍ الحفظ...
							</span>
						) : saveState === "saved" ? (
							<span className="flex items-center gap-1 text-emerald-600">
								<IconCheck className="size-3.5" />
								تم الحفظ
							</span>
						) : saveState === "error" ? (
							<span className="flex items-center gap-1 text-rose-600">
								<IconAlertCircle className="size-3.5" />
								فشل الحفظ
							</span>
						) : (
							<span className="text-[10px] text-[#9B9B9D]">
								{autoSave ? "حفظ تلقائي" : "مسودة جديدة"}
							</span>
						)}
					</div>

					{!autoSave && (
						<Button
							type="button"
							size="sm"
							onClick={saveNewLesson}
							disabled={isSaving}
							className="h-[26px] rounded-[4px] bg-[#4F6AE0] px-3 text-[11px] font-semibold text-white hover:bg-[#4F6AE0]/90 cursor-pointer"
						>
							{isSaving ? "جارٍ الحفظ..." : "حفظ الصفحة"}
						</Button>
					)}

					<button
						type="button"
						onClick={onCancel}
						className="flex size-6 items-center justify-center rounded-md text-[#9B9B9D] transition-colors hover:bg-[#FAFAFA] hover:text-[#08090A] cursor-pointer"
						aria-label="إغلاق المحرر"
						title="إغلاق"
					>
						<IconX className="size-4" />
					</button>
				</div>
			</div>

			{/* مساحة صفحة Notion المنسّقة — خلفية هادئة تحيط ببطاقة الصفحة، ومقبض +/:: في الهامش الأيمن */}
			<div className="flex-1 overflow-y-auto bg-[#F7F8FB] px-4 py-5 sm:px-6">
				<div className="mx-auto w-full max-w-[820px] rounded-[8px] border border-[#E5E5E5] bg-white py-6 shadow-[0_1px_3px_rgba(16,24,40,0.04)]">
					<div className="ps-[54px] pe-4 pb-3">
						<textarea
							ref={titleTextareaRef}
							value={title}
							onChange={(event) => updateTitle(event.target.value)}
							rows={1}
							placeholder="عنوان الصفحة أو الدرس..."
							className="sanad-page-text-input w-full resize-none bg-transparent p-0 text-[24px] font-bold leading-snug text-[#08090A] outline-none placeholder:text-[#9B9B9D] sm:text-[26px]"
						/>
					</div>

					<CoursePageBlocksField
						value={content}
						onChange={updateContent}
						emitEmptyWhenBlank={false}
						minEditorHeightClassName="min-h-[360px]"
						className="rounded-none border-0"
					/>
				</div>
			</div>
		</div>
	);
}
