"use client";

import type { PartialBlock } from "@blocknote/core";
import { IconCheck, IconDots, IconFileText } from "@tabler/icons-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Spinner } from "@/components/common/spinner";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { readPages } from "./course-page-inline-editor";

type ReaderComponent = typeof import("./course-blocknote-editor").CourseBlockNoteReader;

export function CoursePageContent({
	content,
	preferredPageId,
	className,
}: {
	content: string;
	preferredPageId?: string | null;
	className?: string;
}) {
	const pages = useMemo(() => readPages(content), [content]);
	const [activePageId, setActivePageId] = useState<string | null>(null);
	const [Reader, setReader] = useState<ReaderComponent | null>(null);
	const lastPreferredRef = useRef<string | null | undefined>(null);

	// مزامنة الصفحة النشطة في المعاينة عند تغيير الصفحة المختارة داخل المحرر
	useEffect(() => {
		if (!preferredPageId || preferredPageId === lastPreferredRef.current) return;
		lastPreferredRef.current = preferredPageId;
		if (pages.some((p) => p.id === preferredPageId)) {
			setActivePageId(preferredPageId);
		}
	}, [preferredPageId, pages]);

	const activePage = pages.find((page) => page.id === activePageId) ?? pages[0];

	useEffect(() => {
		let cancelled = false;
		void import("./course-blocknote-editor").then((module) => {
			if (!cancelled) setReader(() => module.CourseBlockNoteReader);
		});
		return () => {
			cancelled = true;
		};
	}, []);

	return (
		<div
			className={cn("space-y-3", className)}
			dir="rtl"
		>
			{activePage && (
				<>
					<div className="flex items-center justify-between gap-2">
						{activePage.title.trim() ? (
							<h4
								dir="auto"
								className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground"
							>
								{activePage.title}
							</h4>
						) : (
							<div className="flex-1" />
						)}

						<DropdownMenu dir="rtl">
							<DropdownMenuTrigger asChild>
								<button
									type="button"
									aria-label="عرض الصفحات المضافة"
									title="الصفحات المضافة والتبديل بينها"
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
								className="flex w-[212px] flex-col gap-1 rounded-[4px] border border-[#E5E5E5] dark:border-border bg-white dark:bg-card px-1.5 py-2 shadow-[0px_4px_12px_rgba(0,0,0,0.12)] ring-0 z-50"
							>
								<DropdownMenuLabel className="flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-[#6B6B67] dark:text-muted-foreground">
									<span>الصفحات المضافة</span>
									<span className="tabular-nums text-[10px]">{pages.length}</span>
								</DropdownMenuLabel>
								<DropdownMenuSeparator className="my-0.5 bg-[#EFEFEF] dark:bg-border" />
								<div className="max-h-56 overflow-y-auto space-y-0.5">
									{pages.map((page, index) => {
										const isCurrent = activePage.id === page.id;
										return (
											<DropdownMenuItem
												key={page.id}
												onSelect={() => setActivePageId(page.id)}
												className={cn(
													"flex h-[31px] items-center justify-between gap-2 rounded-[4px] px-2 text-[12px] cursor-pointer",
													isCurrent
														? "bg-primary/10 dark:bg-primary/15 font-bold text-primary focus:bg-primary/10 focus:text-primary"
														: "font-medium text-[#08090A] dark:text-foreground focus:bg-[#F2F2F2] dark:focus:bg-muted",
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
										);
									})}
								</div>
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
					{Reader ? (
						<Reader content={activePage.content as PartialBlock[]} />
					) : (
						<Spinner
							containerClassName="py-6 min-h-0"
							className="size-6 text-primary"
						/>
					)}
				</>
			)}
		</div>
	);
}
