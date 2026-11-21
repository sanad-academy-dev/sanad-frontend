import { BlockNoteSchema, filterSuggestionItems, type PartialBlock } from "@blocknote/core";
import { SideMenuExtension } from "@blocknote/core/extensions";
import { ar } from "@blocknote/core/locales";
import { BlockNoteView } from "@blocknote/mantine";
import {
	BlockColorsItem,
	DragHandleMenu,
	FormattingToolbar,
	FormattingToolbarController,
	getDefaultReactSlashMenuItems,
	getFormattingToolbarItems,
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
	useSelectedBlocks,
} from "@blocknote/react";
import {
	getMultiColumnSlashMenuItems,
	multiColumnDropCursor,
	locales as multiColumnLocales,
	withMultiColumn,
} from "@blocknote/xl-multi-column";
import { IconLayoutColumns } from "@tabler/icons-react";
import { useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";
import "@blocknote/mantine/style.css";
import { uploadFileForEditor } from "../hooks/use-page-editor";

const pageSchema = withMultiColumn(BlockNoteSchema.create());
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

/** عنصر استنساخ الفقرة أو الكتل المحددة في قائمة مقبض السحب الجانبي */
function DuplicateBlockItem({ children }: { children?: React.ReactNode }) {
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
			className="bn-menu-item"
			onClick={handleDuplicate}
		>
			{children || "استنساخ الفقرة"}
		</Components.Generic.Menu.Item>
	);
}

/** قائمة مقبض السحب المخصصة وتحتوي على الحذف، استنساخ الفقرة، والألوان */
function CustomDragHandleMenu() {
	const dict = useDictionary();

	return (
		<DragHandleMenu>
			<RemoveBlockItem>{dict.drag_handle.delete_menuitem}</RemoveBlockItem>
			<DuplicateBlockItem>استنساخ الفقرة</DuplicateBlockItem>
			<BlockColorsItem>{dict.drag_handle.colors_menuitem}</BlockColorsItem>
			<TableRowHeaderItem>{dict.drag_handle.header_row_menuitem}</TableRowHeaderItem>
			<TableColumnHeaderItem>{dict.drag_handle.header_column_menuitem}</TableColumnHeaderItem>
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
}: {
	page: EditorPage;
	onChange: (content: PartialBlock[]) => void;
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
					default: "اكتب هنا أو اكتب / لإضافة محتوى أو أعمدة...",
					emptyDocument:
						"ابدأ بكتابة محتوى الصفحة، أو اكتب / لإدراج صورة أو عمودين متجاورين...",
				},
			},
		},
		[page.id],
	);
	const handleChange = useCallback(
		() => onChange(editor.document as unknown as PartialBlock[]),
		[editor, onChange],
	);
	const isBlank =
		editor.document.length === 1 &&
		editor.document[0].type === "paragraph" &&
		!editor.document[0].content?.length;
	const applyTemplate = (blocks: PagePartialBlock[]) => {
		if (isBlank) {
			editor.replaceBlocks(editor.document, blocks);
		} else {
			const cursor = editor.getTextCursorPosition();
			editor.insertBlocks(blocks, cursor.block.id, "after");
		}
		editor.focus();
	};

	return (
		<div>
			<div className="mb-2 flex flex-wrap items-center gap-2 rounded-md bg-[#F8F8FC] px-3 py-2">
				<div className="min-w-[145px] flex-1">
					<p className="text-[11px] font-semibold text-[#30303A]">
						{isBlank ? "ابدأ بقالب أو اكتب بطريقتك" : "أضيفي جزءًا جاهزًا للصفحة"}
					</p>
					<p className="mt-0.5 text-[10px] text-muted-foreground">
						{isBlank
							? "استخدمي / لإضافة صور وجداول وأعمدة ومحتوى متنوع."
							: "يُدرج الجزء بعد موضع المؤشر من غير حذف المحتوى الحالي."}
					</p>
				</div>
				<button
					type="button"
					onClick={() =>
						applyTemplate([
							{ type: "heading", props: { level: 2 }, content: "الفكرة الرئيسية" },
							{
								type: "paragraph",
								content: "اشرح الفكرة ببساطة، ثم أضف مثالًا يربطها بتطبيق عملي.",
							},
							{ type: "heading", props: { level: 3 }, content: "مثال تطبيقي" },
							{ type: "paragraph", content: "اكتب المثال أو أدرج صورة توضيحية من قائمة /." },
						])
					}
					className="rounded border border-[#E5E5E5] bg-white px-2 py-1 text-[10px] font-medium text-[#4F46E5] hover:bg-primary/5"
				>
					شرح ومثال
				</button>
				<button
					type="button"
					onClick={() =>
						applyTemplate([
							{ type: "heading", props: { level: 2 }, content: "خطوات التنفيذ" },
							{ type: "numberedListItem", content: "الخطوة الأولى" },
							{ type: "numberedListItem", content: "الخطوة الثانية" },
							{ type: "numberedListItem", content: "الخطوة الثالثة" },
						])
					}
					className="rounded border border-[#E5E5E5] bg-white px-2 py-1 text-[10px] font-medium text-[#4F46E5] hover:bg-primary/5"
				>
					خطوات عملية
				</button>
				<button
					type="button"
					onClick={() =>
						applyTemplate([
							{ type: "heading", props: { level: 2 }, content: "أهداف الصفحة" },
							{ type: "checkListItem", content: "الهدف الأول" },
							{ type: "checkListItem", content: "الهدف الثاني" },
							{ type: "checkListItem", content: "الهدف الثالث" },
						])
					}
					className="rounded border border-[#E5E5E5] bg-white px-2 py-1 text-[10px] font-medium text-[#4F46E5] hover:bg-primary/5"
				>
					أهداف الصفحة
				</button>
			</div>
			<BlockNoteView
				editor={editor}
				dir="rtl"
				theme="light"
				sideMenu={false}
				slashMenu={false}
				formattingToolbar={false}
				onChange={handleChange}
				className="sanad-bn-rtl min-h-[420px]"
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
		</div>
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
			className="sanad-bn-rtl sanad-bn-rtl-reader"
		/>
	);
}
