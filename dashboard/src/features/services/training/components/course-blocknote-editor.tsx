import {
	BlockNoteSchema,
	createFileBlockConfig,
	defaultBlockSpecs,
	type FileBlockConfig,
	fileParse,
	filterSuggestionItems,
	type PartialBlock,
} from "@blocknote/core";
import { SideMenuExtension } from "@blocknote/core/extensions";
import { ar } from "@blocknote/core/locales";
import { BlockNoteView } from "@blocknote/mantine";
import {
	BlockColorsItem,
	createReactBlockSpec,
	DragHandleMenu,
	FileBlockWrapper,
	FormattingToolbar,
	FormattingToolbarController,
	getDefaultReactSlashMenuItems,
	getFormattingToolbarItems,
	type ReactCustomBlockRenderProps,
	RemoveBlockItem,
	SideMenu,
	SideMenuController,
	type SideMenuProps,
	SuggestionMenuController,
	TableColumnHeaderItem,
	TableRowHeaderItem,
	useBlockNoteEditor,
	useComponentsContext,
	useCreateBlockNote,
	useDictionary,
	useExtensionState,
	usePortalElement,
	useSelectedBlocks,
} from "@blocknote/react";
import {
	getMultiColumnSlashMenuItems,
	multiColumnDropCursor,
	locales as multiColumnLocales,
	withMultiColumn,
} from "@blocknote/xl-multi-column";
import {
	IconArrowDown,
	IconArrowLeft,
	IconArrowUp,
	IconCheckbox,
	IconCode,
	IconCopy,
	IconDownload,
	IconExternalLink,
	IconEye,
	IconFile,
	IconH1,
	IconH2,
	IconH3,
	IconLayoutColumns,
	IconList,
	IconListNumbers,
	IconPalette,
	IconQuote,
	IconReplace,
	IconRowInsertBottom,
	IconRowInsertTop,
	IconTableColumn,
	IconTableRow,
	IconTrash,
	IconTypography,
	IconX,
} from "@tabler/icons-react";
import {
	createContext,
	createElement,
	useCallback,
	useContext,
	useEffect,
	useRef,
	useState,
} from "react";
import { toast } from "sonner";
import "@blocknote/mantine/style.css";
import { getFileUrl } from "@/lib/file-url";
import { cn } from "@/lib/utils";
import { uploadFileForEditor } from "../hooks/use-page-editor";

type FilePreviewTarget = { url: string; name: string };
const FilePreviewContext = createContext<((file: FilePreviewTarget) => void) | null>(null);

const fileBlockSpec = createReactBlockSpec(createFileBlockConfig, {
	render: (props) => <ClickableFileBlock {...props} />,
	parse: fileParse(),
	toExternalHTML: (props) => (
		<a href={props.block.props.url}>
			{props.block.props.name || props.block.props.url || "ملف مرفق"}
		</a>
	),
});

function ClickableFileBlock(props: ReactCustomBlockRenderProps<FileBlockConfig>) {
	const openFilePreview = useContext(FilePreviewContext);
	const fileUrl = props.block.props.url;
	const fileName = props.block.props.name || "ملف مرفق";
	const fileBlock = <FileBlockWrapper {...props} />;
	if (!fileUrl) return fileBlock;
	const extension = fileName.includes(".") ? fileName.split(".").pop()?.toUpperCase() : null;

	return (
		<a
			href={getFileUrl(fileUrl) ?? fileUrl}
			onClick={(event) => {
				if (!openFilePreview) return;
				event.preventDefault();
				event.stopPropagation();
				openFilePreview({ url: fileUrl, name: fileName });
			}}
			aria-label={`عرض الملف ${fileName}`}
			className="block w-full min-w-0 max-w-full cursor-pointer overflow-hidden text-inherit no-underline hover:opacity-90"
		>
			<div
				dir="rtl"
				className="flex w-full min-w-0 max-w-full items-center gap-3 overflow-hidden rounded-lg border border-[#E6E6EC] bg-white px-3 py-2.5 text-right shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:border-[#C7C8FF] hover:bg-[#FAFAFF]"
			>
				<span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#F0EFFF] text-[#625BF6]">
					<IconFile className="size-5" />
				</span>
				<span className="flex min-w-0 flex-1 flex-col gap-0.5 overflow-hidden">
					<span className="block truncate text-[12px] font-semibold leading-5 text-[#24242B]">
						{fileName}
					</span>
					<span className="block truncate text-[10px] leading-4 text-[#777783]">
						اضغط لمعاينة الملف
					</span>
				</span>
				{extension && (
					<span className="shrink-0 rounded-md bg-[#F4F4F6] px-2 py-1 text-[9px] font-bold text-[#666675]">
						{extension}
					</span>
				)}
				<IconEye className="size-4 shrink-0 text-[#8989A0]" />
			</div>
		</a>
	);
}

function InlineFilePreview({
	file,
	onClose,
}: {
	file: FilePreviewTarget;
	onClose: () => void;
}) {
	const fileUrl = getFileUrl(file.url) ?? file.url;
	const extension = file.name.split(".").pop()?.toLowerCase();
	const isPdf = extension === "pdf" || /\.pdf(?:$|[?#])/i.test(fileUrl);
	const isImage = ["png", "jpg", "jpeg", "gif", "webp", "svg"].includes(extension ?? "");
	const isVideo = ["mp4", "webm", "ogv", "mov"].includes(extension ?? "");
	const isAudio = ["mp3", "wav", "ogg", "m4a", "aac"].includes(extension ?? "");
	// إخفاء شريط وأشرطة تمرير عارض PDF الافتراضي مع ملاءمة الصفحة للمساحة المتاحة بالكامل
	const pdfUrl = `${fileUrl.split("#", 1)[0]}#toolbar=0&navpanes=0&scrollbar=0&view=Fit`;

	return (
		<div className="flex h-[clamp(360px,56vh,540px)] w-full min-w-0 flex-col overflow-hidden rounded-md border border-[#E5E5E5] dark:border-border bg-white dark:bg-card">
			<header className="flex shrink-0 items-center justify-between gap-2 border-b border-[#E5E5E5] dark:border-border bg-white dark:bg-card px-3 py-2">
				<div className="flex min-w-0 items-center gap-2">
					<button
						type="button"
						onClick={onClose}
						aria-label="العودة إلى الصفحة"
						className="flex size-8 shrink-0 items-center justify-center rounded-md text-[#6B6B67] dark:text-muted-foreground hover:bg-[#F4F4F6] dark:hover:bg-muted cursor-pointer"
					>
						<IconArrowLeft className="size-4" />
					</button>
					<IconFile className="size-4 shrink-0 text-primary" />
					<h2 className="truncate text-[12px] font-semibold text-[#08090A] dark:text-foreground">
						{file.name}
					</h2>
				</div>
				<div className="flex shrink-0 items-center gap-1.5">
					<a
						href={fileUrl}
						target="_blank"
						rel="noopener noreferrer"
						aria-label="فتح في تبويب جديد"
						title="فتح في تبويب جديد"
						className="inline-flex size-8 items-center justify-center rounded-md border border-[#E5E5E5] dark:border-border text-[#6B6B67] dark:text-muted-foreground hover:bg-[#F4F4F6] dark:hover:bg-muted"
					>
						<IconExternalLink className="size-4" />
					</a>
					<a
						href={fileUrl}
						download={file.name}
						aria-label="تنزيل الملف"
						title="تنزيل الملف"
						className="inline-flex size-8 items-center justify-center rounded bg-primary text-primary-foreground hover:bg-primary/90"
					>
						<IconDownload className="size-4" />
					</a>
					<button
						type="button"
						onClick={onClose}
						aria-label="إغلاق المعاينة"
						className="flex size-8 items-center justify-center rounded-md text-[#6B6B67] dark:text-muted-foreground hover:bg-[#F4F4F6] dark:hover:bg-muted cursor-pointer"
					>
						<IconX className="size-4" />
					</button>
				</div>
			</header>
			<div className="flex min-h-0 min-w-0 flex-1 items-center justify-center overflow-hidden bg-[#F5F5F7] dark:bg-muted/30">
				{isPdf ? (
					<iframe
						src={pdfUrl}
						title={file.name}
						className="h-full w-full min-h-0 min-w-0 overflow-hidden border-0 bg-white"
					/>
				) : isImage ? (
					<img
						src={fileUrl}
						alt={file.name}
						className="h-full w-full max-h-full max-w-full object-contain p-2"
					/>
				) : isVideo ? (
					// biome-ignore lint/a11y/useMediaCaption: معاينة لملف مرفوع داخل المحرر بلا ترجمات
					<video
						src={fileUrl}
						controls
						className="max-h-full max-w-full object-contain p-2"
					/>
				) : isAudio ? (
					// biome-ignore lint/a11y/useMediaCaption: معاينة لملف صوتي مرفوع داخل المحرر بلا ترجمات
					<audio
						src={fileUrl}
						controls
						className="w-full max-w-xl px-4"
					/>
				) : (
					<div className="flex max-w-md flex-col items-center gap-2 rounded-lg border bg-white dark:bg-card p-6 text-center">
						<IconFile className="size-8 text-primary" />
						<span className="text-[12px] font-semibold">
							لا تتوفر معاينة لهذا النوع من الملفات
						</span>
						<span className="text-[11px] text-muted-foreground">
							يمكنك تنزيله وفتحه بالتطبيق المناسب.
						</span>
					</div>
				)}
			</div>
		</div>
	);
}

const pageSchema = withMultiColumn(
	BlockNoteSchema.create({
		blockSpecs: {
			...defaultBlockSpecs,
			file: fileBlockSpec(),
		},
	}),
);
type PagePartialBlock = typeof pageSchema.PartialBlock;

type EditorPage = {
	id: string;
	content: PartialBlock[];
};

/** زر بشريط أدوات الصورة/الوسائط لإنشاء عمود نصي بجانب العنصر بنقرة واحدة */
function WriteBesideMediaButton() {
	const editor = useBlockNoteEditor(pageSchema);
	const Components = useComponentsContext();
	const selectedBlocks = useSelectedBlocks(editor);

	const targetBlock =
		selectedBlocks.length === 1 &&
		(selectedBlocks[0].type === "image" ||
			selectedBlocks[0].type === "video" ||
			selectedBlocks[0].type === "audio" ||
			selectedBlocks[0].type === "file")
			? selectedBlocks[0]
			: null;

	const parent = targetBlock ? editor.getParentBlock(targetBlock) : undefined;
	if (!Components || !targetBlock || parent?.type === "column") return null;

	return (
		<Components.FormattingToolbar.Button
			mainTooltip="كتابة نص بجانب العنصر"
			label="نص بجانبه"
			icon={<IconLayoutColumns className="size-4" />}
			onClick={() => {
				const cleanProps = { ...(targetBlock.props as Record<string, unknown>) };
				delete cleanProps.previewWidth;
				const { insertedBlocks } = editor.replaceBlocks(
					[targetBlock],
					[
						{
							type: "columnList",
							children: [
								{
									type: "column",
									props: { width: 1 },
									children: [{ type: "paragraph" }],
								},
								{
									type: "column",
									props: { width: 1 },
									children: [
										{
											type: targetBlock.type,
											props: cleanProps,
										} as PagePartialBlock,
									],
								},
							],
						},
					],
				);
				const firstParagraph = insertedBlocks[0]?.children?.[0]?.children?.[0];
				if (firstParagraph) {
					editor.setTextCursorPosition(firstParagraph, "start");
					editor.focus();
				}
			}}
		>
			<span className="px-1 text-[11px] font-medium">نص بجانبه</span>
		</Components.FormattingToolbar.Button>
	);
}

function CustomFormattingToolbar() {
	return (
		<FormattingToolbar>
			{getFormattingToolbarItems()}
			<WriteBesideMediaButton key="writeBesideMediaButton" />
		</FormattingToolbar>
	);
}

/** صف موحّد لقائمة إجراءات الفقرة يطابق تصميم قائمة الإضافة (+) */
function DragMenuRow({
	icon,
	title,
	subtitle,
	danger = false,
}: {
	icon: React.ReactNode;
	title: React.ReactNode;
	subtitle?: string;
	danger?: boolean;
}) {
	return (
		<div className={cn("bn-sanad-menu-row", danger && "bn-sanad-menu-row-danger")}>
			<span className="bn-sanad-menu-icon">{icon}</span>
			<span className="bn-sanad-menu-body">
				<span className="bn-sanad-menu-title">{title}</span>
				{subtitle && <span className="bn-sanad-menu-subtitle">{subtitle}</span>}
			</span>
		</div>
	);
}

const TURNABLE_BLOCK_TYPES = new Set([
	"paragraph",
	"heading",
	"bulletListItem",
	"numberedListItem",
	"checkListItem",
	"quote",
	"codeBlock",
]);

const TURN_INTO_OPTIONS = [
	{
		key: "paragraph",
		type: "paragraph",
		title: "فقرة عادية",
		subtitle: "نص اعتيادي",
		Icon: IconTypography,
	},
	{
		key: "heading-1",
		type: "heading",
		props: { level: 1 },
		title: "عنوان رئيسي 1",
		subtitle: "قسم كبير",
		Icon: IconH1,
	},
	{
		key: "heading-2",
		type: "heading",
		props: { level: 2 },
		title: "عنوان فرعي 2",
		subtitle: "قسم متوسط",
		Icon: IconH2,
	},
	{
		key: "heading-3",
		type: "heading",
		props: { level: 3 },
		title: "عنوان صغير 3",
		subtitle: "عنوان جزئي",
		Icon: IconH3,
	},
	{
		key: "bulletListItem",
		type: "bulletListItem",
		title: "قائمة نقطية",
		subtitle: "نقاط متسلسلة",
		Icon: IconList,
	},
	{
		key: "numberedListItem",
		type: "numberedListItem",
		title: "قائمة مرقمة",
		subtitle: "خطوات مرتبة",
		Icon: IconListNumbers,
	},
	{
		key: "checkListItem",
		type: "checkListItem",
		title: "قائمة مهام",
		subtitle: "عناصر قابلة للتحديد",
		Icon: IconCheckbox,
	},
	{
		key: "quote",
		type: "quote",
		title: "اقتباس",
		subtitle: "تمييز نص أو ملاحظة",
		Icon: IconQuote,
	},
	{
		key: "codeBlock",
		type: "codeBlock",
		title: "مربع كود",
		subtitle: "شيفرة برمجية",
		Icon: IconCode,
	},
] as const;

/** إدراج سطر جديد أعلى أو أسفل الفقرة الحالية */
function InsertParagraphMenuItem({ placement }: { placement: "before" | "after" }) {
	const Components = useComponentsContext();
	const editor = useBlockNoteEditor(pageSchema);
	const block = useExtensionState(SideMenuExtension, {
		editor,
		selector: (state) => state?.block,
	});
	if (!Components || !block) return null;

	const isBefore = placement === "before";
	return (
		<Components.Generic.Menu.Item
			className="bn-menu-item bn-sanad-drag-item"
			onClick={() => {
				const inserted = editor.insertBlocks([{ type: "paragraph" }], block.id, placement);
				if (inserted[0]) {
					editor.setTextCursorPosition(inserted[0], "start");
					editor.focus();
				}
			}}
		>
			<DragMenuRow
				icon={
					isBefore ? (
						<IconRowInsertTop className="size-4" />
					) : (
						<IconRowInsertBottom className="size-4" />
					)
				}
				title={isBefore ? "إضافة فقرة أعلى" : "إضافة فقرة أسفل"}
				subtitle={isBefore ? "إدراج سطر جديد قبل العنصر" : "إدراج سطر جديد بعد العنصر"}
			/>
		</Components.Generic.Menu.Item>
	);
}

/** تحريك الفقرة خطوة للأعلى أو للأسفل */
function MoveBlockMenuItem({ direction }: { direction: "up" | "down" }) {
	const Components = useComponentsContext();
	const editor = useBlockNoteEditor(pageSchema);
	const block = useExtensionState(SideMenuExtension, {
		editor,
		selector: (state) => state?.block,
	});
	if (!Components || !block) return null;

	const isUp = direction === "up";
	return (
		<Components.Generic.Menu.Item
			className="bn-menu-item bn-sanad-drag-item"
			onClick={() => {
				if (isUp) editor.moveBlocksUp(block.id);
				else editor.moveBlocksDown(block.id);
				editor.focus();
			}}
		>
			<DragMenuRow
				icon={isUp ? <IconArrowUp className="size-4" /> : <IconArrowDown className="size-4" />}
				title={isUp ? "تحريك للأعلى" : "تحريك للأسفل"}
				subtitle={isUp ? "تبديل الموضع مع الفقرة السابقة" : "تبديل الموضع مع الفقرة التالية"}
			/>
		</Components.Generic.Menu.Item>
	);
}

/** تحويل نوع الفقرة النصية (عنوان، قائمة، اقتباس، كود...) بنفس أسلوب قائمة (+) */
function TurnIntoBlockMenuItem() {
	const Components = useComponentsContext();
	const portalElement = usePortalElement();
	const editor = useBlockNoteEditor(pageSchema);
	const block = useExtensionState(SideMenuExtension, {
		editor,
		selector: (state) => state?.block,
	});

	if (!Components || !block || !TURNABLE_BLOCK_TYPES.has(block.type)) {
		return null;
	}

	return createElement(
		Components.Generic.Menu.Root,
		{
			position: "left",
			sub: true,
			portalElement,
		},
		createElement(
			Components.Generic.Menu.Trigger,
			{ sub: true },
			<Components.Generic.Menu.Item
				className="bn-menu-item bn-sanad-drag-item"
				subTrigger
			>
				<DragMenuRow
					icon={<IconReplace className="size-4" />}
					title="تحويل إلى"
					subtitle="تغيير نمط الفقرة مع حفظ النص"
				/>
			</Components.Generic.Menu.Item>,
		),
		createElement(
			Components.Generic.Menu.Dropdown,
			{
				sub: true,
				className: "bn-menu-dropdown bn-drag-handle-menu bn-sanad-submenu",
			},
			<div className="bn-sanad-menu-label">تحويل الفقرة إلى</div>,
			TURN_INTO_OPTIONS.map((opt) => {
				const Icon = opt.Icon;
				const currentLevel = (block.props as Record<string, unknown> | undefined)?.level;
				const targetLevel = "props" in opt ? opt.props.level : undefined;
				const isCurrent =
					block.type === opt.type &&
					(targetLevel === undefined || currentLevel === targetLevel);
				return (
					<Components.Generic.Menu.Item
						key={opt.key}
						className="bn-menu-item bn-sanad-drag-item"
						checked={isCurrent}
						onClick={() => {
							const nextProps = "props" in opt ? opt.props : undefined;
							editor.updateBlock(block.id, {
								type: opt.type,
								...(nextProps ? { props: nextProps } : {}),
							} as PagePartialBlock);
							editor.focus();
						}}
					>
						<DragMenuRow
							icon={<Icon className="size-4" />}
							title={opt.title}
							subtitle={opt.subtitle}
						/>
					</Components.Generic.Menu.Item>
				);
			}),
		),
	);
}

/** عنصر استنساخ الفقرة أو الكتل المحددة في قائمة مقبض السحب الجانبي */
function DuplicateBlockItem() {
	const Components = useComponentsContext();
	const editor = useBlockNoteEditor(pageSchema);

	const block = useExtensionState(SideMenuExtension, {
		editor,
		selector: (state) => state?.block,
	});

	if (!Components || !block) {
		return null;
	}

	const handleDuplicate = () => {
		try {
			const selectedBlocks = editor.getSelection()?.blocks;
			const blocksToDuplicate = selectedBlocks?.some((b) => b.id === block.id)
				? selectedBlocks
				: [block];

			// دالة استنساخ عميقة للكتلة مع حذف الـ id ليقوم BlockNote بتوليد id فريد جديد
			// biome-ignore lint/suspicious/noExplicitAny: BlockNote block recursive clone
			const cloneBlock = (b: any): any => ({
				type: b.type,
				props: b.props ? { ...b.props } : undefined,
				content: b.content ? JSON.parse(JSON.stringify(b.content)) : undefined,
				children: b.children?.length ? b.children.map(cloneBlock) : undefined,
			});

			const lastBlock = blocksToDuplicate[blocksToDuplicate.length - 1];
			const clonedBlocks = blocksToDuplicate.map(cloneBlock);

			const inserted = editor.insertBlocks(clonedBlocks, lastBlock.id, "after");

			if (Array.isArray(inserted) && inserted.length > 0) {
				editor.setTextCursorPosition(inserted[0], "end");
				editor.focus();
			}

			toast.success("تم استنساخ الفقرة بنجاح");
		} catch (err) {
			console.error("Failed to duplicate block:", err);
			toast.error("فشل استنساخ الفقرة");
		}
	};

	return (
		<Components.Generic.Menu.Item
			className="bn-menu-item bn-sanad-drag-item"
			onClick={handleDuplicate}
		>
			<DragMenuRow
				icon={<IconCopy className="size-4" />}
				title="استنساخ الفقرة"
				subtitle="إنشاء نسخة مطابقة أسفلها"
			/>
		</Components.Generic.Menu.Item>
	);
}

/** قائمة مقبض السحب المخصصة موحّدة التصميم والأسلوب مع قائمة الإضافة (+) */
function CustomDragHandleMenu() {
	const dict = useDictionary();

	return (
		<DragHandleMenu>
			<div className="bn-sanad-menu-label">إجراءات الفقرة</div>
			<InsertParagraphMenuItem placement="before" />
			<InsertParagraphMenuItem placement="after" />
			<DuplicateBlockItem />
			<MoveBlockMenuItem direction="up" />
			<MoveBlockMenuItem direction="down" />

			<hr className="bn-sanad-menu-divider border-0" />
			<div className="bn-sanad-menu-label">التنسيق والنمط</div>
			<TurnIntoBlockMenuItem />
			<BlockColorsItem>
				<DragMenuRow
					icon={<IconPalette className="size-4" />}
					title={dict.drag_handle.colors_menuitem}
					subtitle="تغيير لون النص أو الخلفية"
				/>
			</BlockColorsItem>
			<TableRowHeaderItem>
				<DragMenuRow
					icon={<IconTableRow className="size-4" />}
					title={dict.drag_handle.header_row_menuitem}
				/>
			</TableRowHeaderItem>
			<TableColumnHeaderItem>
				<DragMenuRow
					icon={<IconTableColumn className="size-4" />}
					title={dict.drag_handle.header_column_menuitem}
				/>
			</TableColumnHeaderItem>

			<hr className="bn-sanad-menu-divider border-0" />
			<RemoveBlockItem>
				<DragMenuRow
					danger
					icon={<IconTrash className="size-4" />}
					title={dict.drag_handle.delete_menuitem}
					subtitle="حذف هذا العنصر نهائياً"
				/>
			</RemoveBlockItem>
		</DragHandleMenu>
	);
}

/** القائمة الجانبية المخصصة للمحرر */
function CustomSideMenu(props: SideMenuProps) {
	return (
		<SideMenu
			{...props}
			dragHandleMenu={CustomDragHandleMenu}
		/>
	);
}

export function CourseBlockNoteEditor({
	page,
	onChange,
	bodyPlaceholder,
}: {
	page: EditorPage;
	onChange: (content: PartialBlock[]) => void;
	bodyPlaceholder?: string;
}) {
	const uploadFile = useCallback(uploadFileForEditor, []);
	const editor = useCreateBlockNote(
		{
			schema: pageSchema,
			dropCursor: multiColumnDropCursor,
			initialContent: (page.content.length
				? page.content
				: [{ type: "paragraph" }]) as PagePartialBlock[],
			uploadFile,
			dictionary: {
				...ar,
				multi_column: multiColumnLocales.ar,
				placeholders: {
					...ar.placeholders,
					default: bodyPlaceholder ?? "",
					emptyDocument: bodyPlaceholder ?? "",
				},
			},
		},
		[page.id],
	);
	const handleChange = useCallback(
		() => onChange(editor.document as unknown as PartialBlock[]),
		[editor, onChange],
	);
	const [filePreview, setFilePreview] = useState<FilePreviewTarget | null>(null);
	const openFilePreview = useCallback((file: FilePreviewTarget) => setFilePreview(file), []);
	return (
		<FilePreviewContext.Provider value={openFilePreview}>
			<div className="relative">
				<BlockNoteView
					editor={editor}
					dir="rtl"
					theme="light"
					sideMenu={false}
					slashMenu={false}
					formattingToolbar={false}
					onChange={handleChange}
					className={cn(
						"sanad-bn-rtl min-h-[420px]",
						filePreview && "invisible h-0 min-h-0 overflow-hidden pointer-events-none",
					)}
				>
					<FormattingToolbarController formattingToolbar={CustomFormattingToolbar} />
					<SideMenuController
						sideMenu={CustomSideMenu}
						floatingUIOptions={{
							useFloatingOptions: {
								placement: "right-start",
							},
						}}
					/>
					<SuggestionMenuController
						triggerCharacter="/"
						getItems={async (query) =>
							filterSuggestionItems(
								[
									...getDefaultReactSlashMenuItems(editor),
									...getMultiColumnSlashMenuItems(editor),
								],
								query,
							)
						}
						shouldOpen={(tr) => !tr.selection.$from.parent.type.isInGroup("tableContent")}
						floatingUIOptions={{
							useFloatingOptions: {
								placement: "bottom-end",
							},
						}}
					/>
				</BlockNoteView>
				{filePreview && (
					<InlineFilePreview
						file={filePreview}
						onClose={() => setFilePreview(null)}
					/>
				)}
			</div>
		</FilePreviewContext.Provider>
	);
}

export function CourseBlockNoteReader({ content }: { content: PartialBlock[] }) {
	const editor = useCreateBlockNote(
		{
			schema: pageSchema,
			initialContent: (content.length
				? content
				: [{ type: "paragraph" }]) as PagePartialBlock[],
			dictionary: {
				...ar,
				multi_column: multiColumnLocales.ar,
				placeholders: {
					...ar.placeholders,
					default: "",
					emptyDocument: "",
				},
			},
		},
		[],
	);
	const lastSyncedRef = useRef<string>(JSON.stringify(content));
	const [filePreview, setFilePreview] = useState<FilePreviewTarget | null>(null);
	const openFilePreview = useCallback((file: FilePreviewTarget) => setFilePreview(file), []);

	useEffect(() => {
		const nextBlocks = (
			content.length ? content : [{ type: "paragraph" }]
		) as PagePartialBlock[];
		const signature = JSON.stringify(nextBlocks);
		if (signature === lastSyncedRef.current) return;
		lastSyncedRef.current = signature;
		try {
			editor.replaceBlocks(editor.document, nextBlocks);
		} catch {
			// تجاهل أي حالة عابرة أثناء إعادة التزامن
		}
	}, [editor, content]);

	return (
		<FilePreviewContext.Provider value={openFilePreview}>
			<div className="relative">
				<BlockNoteView
					editor={editor}
					editable={false}
					dir="rtl"
					theme="light"
					sideMenu={false}
					formattingToolbar={false}
					slashMenu={false}
					linkToolbar={false}
					filePanel={false}
					tableHandles={false}
					className={cn(
						"sanad-bn-rtl sanad-bn-rtl-reader",
						filePreview && "invisible h-0 min-h-0 overflow-hidden pointer-events-none",
					)}
				/>
				{filePreview && (
					<InlineFilePreview
						file={filePreview}
						onClose={() => setFilePreview(null)}
					/>
				)}
			</div>
		</FilePreviewContext.Provider>
	);
}
