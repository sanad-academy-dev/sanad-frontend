import { Calendar, type CalendarRef } from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import listPlugin from "@fullcalendar/react/list";
import arLocale from "@fullcalendar/react/locales/ar";
import themePlugin from "@fullcalendar/react/themes/monarch";
import {
	IconAdjustmentsHorizontal,
	IconAlertCircle,
	IconCalendar,
	IconChartBar,
	IconChevronDown,
	IconChevronLeft,
	IconChevronRight,
	IconCircleCheck,
	IconDownload,
	IconFilter,
	IconLayoutGrid,
	IconMapPin,
	IconPlus,
	IconSearch,
	IconSparkles,
	IconTrash,
	IconUser,
	IconUsers,
} from "@tabler/icons-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import "@fullcalendar/react/skeleton.css";
import "@fullcalendar/react/themes/monarch/theme.css";
import "@fullcalendar/react/themes/monarch/palettes/purple.css";

import { Stats } from "@/components/common/stats";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import type { StatItem } from "@/features/dashboard/types/dashboard.types";
import { cn } from "@/lib/utils";
import type { ClassroomResponse } from "@/server/classrooms/classrooms.type";
import { ClassroomScheduleDialog } from "../classroom-schedule-dialog";

interface ClassroomScheduleTabProps {
	classroom: ClassroomResponse;
}

export type SessionCategory =
	| "Website Redesign"
	| "Marketing Campaign"
	| "Mobile App"
	| "Product Launch"
	| "Project name";

export interface ClassroomSessionEvent {
	id: string;
	title: string;
	start: string;
	end?: string;
	allDay?: boolean;
	extendedProps: {
		category: SessionCategory;
		iconType: "check" | "alert" | "chart";
		tag?: string;
		status?: "COMPLETED" | "UPCOMING";
		bgClass: string;
		iconColorClass: string;
		instructorName?: string;
		room?: string;
		notes?: string;
	};
}

// ألوان وتصنيفات الشريط السفلي المطابقة للتصميم تماماً
export const CATEGORY_LEGEND: {
	id: string;
	name: SessionCategory;
	color: string;
	bgClass: string;
	iconColorClass: string;
	defaultIcon: "check" | "alert" | "chart";
}[] = [
	{
		id: "web",
		name: "Website Redesign",
		color: "#7c3aed",
		bgClass:
			"bg-[#F5F3FF] dark:bg-purple-950/40 border-[#DDD6FE] dark:border-purple-800/60 text-[#5B21B6] dark:text-purple-200",
		iconColorClass: "text-purple-600 dark:text-purple-400",
		defaultIcon: "chart",
	},
	{
		id: "marketing",
		name: "Marketing Campaign",
		color: "#DB2777",
		bgClass:
			"bg-[#FDF2F8] dark:bg-pink-950/40 border-[#FBCFE8] dark:border-pink-800/60 text-[#9D174D] dark:text-pink-200",
		iconColorClass: "text-pink-600 dark:text-pink-400",
		defaultIcon: "chart",
	},
	{
		id: "mobile",
		name: "Mobile App",
		color: "#0284C7",
		bgClass:
			"bg-[#F0F9FF] dark:bg-sky-950/40 border-[#BAE6FD] dark:border-sky-800/60 text-[#0369A1] dark:text-sky-200",
		iconColorClass: "text-sky-600 dark:text-sky-400",
		defaultIcon: "chart",
	},
	{
		id: "launch",
		name: "Product Launch",
		color: "#D97706",
		bgClass:
			"bg-[#FFFBEB] dark:bg-amber-950/40 border-[#FDE68A] dark:border-amber-800/60 text-[#92400E] dark:text-amber-200",
		iconColorClass: "text-amber-600 dark:text-amber-400",
		defaultIcon: "alert",
	},
	{
		id: "project",
		name: "Project name",
		color: "#6366F1",
		bgClass:
			"bg-[#EEF2FF] dark:bg-indigo-950/40 border-[#C7D2FE] dark:border-indigo-800/60 text-[#3730A3] dark:text-indigo-200",
		iconColorClass: "text-indigo-600 dark:text-indigo-400",
		defaultIcon: "chart",
	},
];

/**
 * كاشف تلقائي لنمط الواجهة (Dark/Light Mode)
 */
function useIsDarkMode() {
	const [isDark, setIsDark] = useState(false);

	useEffect(() => {
		const checkTheme = () => {
			setIsDark(document.documentElement.classList.contains("dark"));
		};
		checkTheme();

		const observer = new MutationObserver(checkTheme);
		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ["class"],
		});

		return () => observer.disconnect();
	}, []);

	return isDark;
}

/**
 * توليد الحصص الموضحة بالصورة المرفقة بشكل دقيق ومتطابق مع التصميم
 */
function generateInitialClassroomSessions(
	classroom: ClassroomResponse,
): ClassroomSessionEvent[] {
	const now = new Date();
	const year = now.getFullYear();
	const month = now.getMonth();

	const pad = (n: number) => String(n).padStart(2, "0");
	const fmtDate = (d: number, hour: number, minute = 0) => {
		const targetDate = new Date(year, month, d, hour, minute);
		return `${targetDate.getFullYear()}-${pad(targetDate.getMonth() + 1)}-${pad(targetDate.getDate())}T${pad(hour)}:${pad(minute)}:00`;
	};

	const teacherName = classroom.teachers?.[0]?.name || "أ. ريم الدوسري";
	const secondTeacher = classroom.teachers?.[1]?.name || "م. فيصل العتيبي";

	return [
		{
			id: "session-1",
			title: "Summarize stakeholder feedback",
			start: fmtDate(5, 9, 30),
			end: fmtDate(5, 11, 0),
			extendedProps: {
				category: "Website Redesign",
				iconType: "check",
				tag: "TI",
				status: "COMPLETED",
				bgClass:
					"bg-[#ECFDF5] dark:bg-emerald-950/40 border-[#A7F3D0] dark:border-emerald-800/60 text-[#065F46] dark:text-emerald-200",
				iconColorClass: "text-emerald-600 dark:text-emerald-400",
				instructorName: teacherName,
				room: "قاعة التدريب 1",
				notes: "ملخص ومناقشة تقييمات واقتراحات أصحاب المصلحة والمستفيدين.",
			},
		},
		{
			id: "session-2",
			title: "Budget approval",
			start: fmtDate(12, 11, 0),
			end: fmtDate(12, 13, 0),
			extendedProps: {
				category: "Marketing Campaign",
				iconType: "alert",
				tag: "TI",
				status: "COMPLETED",
				bgClass:
					"bg-[#FEF2F2] dark:bg-rose-950/40 border-[#FECACA] dark:border-rose-800/60 text-[#991B1B] dark:text-rose-200",
				iconColorClass: "text-rose-600 dark:text-rose-400",
				instructorName: secondTeacher,
				room: "قاعة الاجتماعات B",
				notes: "اعتماد ميزانية الأنشطة التدريبية والحملة الترويجية.",
			},
		},
		{
			id: "session-3",
			title: "Triage beta tester feedback",
			start: fmtDate(14, 10, 0),
			end: fmtDate(14, 12, 0),
			extendedProps: {
				category: "Mobile App",
				iconType: "chart",
				tag: "TI",
				status: "COMPLETED",
				bgClass:
					"bg-[#F0F9FF] dark:bg-sky-950/40 border-[#BAE6FD] dark:border-sky-800/60 text-[#0369A1] dark:text-sky-200",
				iconColorClass: "text-sky-600 dark:text-sky-400",
				instructorName: teacherName,
				room: "معمل البرمجيات 2",
				notes: "فرز ومراجعة تقارير واختبارات تطبيق الموبايل.",
			},
		},
		{
			id: "session-4",
			title: "Weekly design sync",
			start: fmtDate(16, 13, 30),
			end: fmtDate(16, 15, 0),
			extendedProps: {
				category: "Website Redesign",
				iconType: "chart",
				tag: "TI",
				status: "UPCOMING",
				bgClass:
					"bg-[#F5F3FF] dark:bg-purple-950/40 border-[#DDD6FE] dark:border-purple-800/60 text-[#5B21B6] dark:text-purple-200",
				iconColorClass: "text-purple-600 dark:text-purple-400",
				instructorName: "م. طارق النجار",
				room: "ستوديو التصميم",
				notes: "المزامنة الأسبوعية لفريق واجهات المستخدم وتجربة الاستخدام.",
			},
		},
		{
			id: "session-5",
			title: "Launch readiness review",
			start: fmtDate(17, 9, 0),
			end: fmtDate(17, 10, 30),
			extendedProps: {
				category: "Product Launch",
				iconType: "alert",
				tag: "TI",
				status: "UPCOMING",
				bgClass:
					"bg-[#FFFBEB] dark:bg-amber-950/40 border-[#FDE68A] dark:border-amber-800/60 text-[#92400E] dark:text-amber-200",
				iconColorClass: "text-amber-600 dark:text-amber-400",
				instructorName: "أ. سارة القحطاني",
				room: "القاعة الرئيسية",
				notes: "تقييم الجاهزية الشاملة للاختبارات والمخرجات النهائية.",
			},
		},
		{
			id: "session-6",
			title: "Discovery workshop",
			start: fmtDate(19, 10, 0),
			end: fmtDate(19, 12, 30),
			extendedProps: {
				category: "Website Redesign",
				iconType: "chart",
				tag: "TI",
				status: "UPCOMING",
				bgClass:
					"bg-[#F5F3FF] dark:bg-purple-950/40 border-[#DDD6FE] dark:border-purple-800/60 text-[#5B21B6] dark:text-purple-200",
				iconColorClass: "text-purple-600 dark:text-purple-400",
				instructorName: "أ. منى الغامدي",
				room: "ورشة الابتكار",
				notes: "جلسة عصف ذهني وحل المشكلات التفاعلية.",
			},
		},
		{
			id: "session-7",
			title: "Prepare design system assets",
			start: fmtDate(20, 11, 0),
			end: fmtDate(20, 13, 0),
			extendedProps: {
				category: "Website Redesign",
				iconType: "chart",
				tag: "TI",
				status: "UPCOMING",
				bgClass:
					"bg-[#F5F3FF] dark:bg-purple-950/40 border-[#DDD6FE] dark:border-purple-800/60 text-[#5B21B6] dark:text-purple-200",
				iconColorClass: "text-purple-600 dark:text-purple-400",
				instructorName: "م. طارق النجار",
				room: "معمل الحاسب 1",
				notes: "تجهيز وتصدير مكونات نظام التصميم وتوثيقها.",
			},
		},
		{
			id: "session-8",
			title: "Go / no-go meeting",
			start: fmtDate(25, 14, 0),
			end: fmtDate(25, 15, 30),
			extendedProps: {
				category: "Product Launch",
				iconType: "chart",
				tag: "TI",
				status: "UPCOMING",
				bgClass:
					"bg-[#FFFBEB] dark:bg-amber-950/40 border-[#FDE68A] dark:border-amber-800/60 text-[#92400E] dark:text-amber-200",
				iconColorClass: "text-amber-600 dark:text-amber-400",
				instructorName: "د. ريم الدوسري",
				room: "قاعة المؤتمرات",
				notes: "الاجتماع الحاسم لتحديد موعد إطلاق المشاريع.",
			},
		},
		{
			id: "session-9",
			title: "Launch webinar dry run",
			start: fmtDate(29, 16, 0),
			end: fmtDate(29, 18, 0),
			extendedProps: {
				category: "Marketing Campaign",
				iconType: "chart",
				tag: "TI",
				status: "UPCOMING",
				bgClass:
					"bg-[#FDF2F8] dark:bg-pink-950/40 border-[#FBCFE8] dark:border-pink-800/60 text-[#9D174D] dark:text-pink-200",
				iconColorClass: "text-pink-600 dark:text-pink-400",
				instructorName: "أ. يوسف الشمري",
				room: "استوديو البث الرقمي",
				notes: "بروفة كاملة للبث المباشر للويبنار التعريفي.",
			},
		},
	];
}

export function ClassroomScheduleTab({ classroom }: ClassroomScheduleTabProps) {
	const isDark = useIsDarkMode();
	const calendarRef = useRef<CalendarRef | null>(null);

	// قائمة المواعيد والجلسات
	const [events, setEvents] = useState<ClassroomSessionEvent[]>(() =>
		generateInitialClassroomSessions(classroom),
	);

	// حالة الفلترة وحقل البحث السريع
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>("ALL");
	const [currentTitle, setCurrentTitle] = useState("");

	// نوافذ الحوار التفاعلية
	const [addDialogOpen, setAddDialogOpen] = useState(false);
	const [selectedEvent, setSelectedEvent] = useState<ClassroomSessionEvent | null>(null);
	const [aiModalOpen, setAiModalOpen] = useState(false);

	// تصنيف الموعد المختار للجدولة السريعة
	const [newCategory, setNewCategory] = useState<SessionCategory>("Website Redesign");

	// تحديث عنوان الشهر عند التحميل
	useEffect(() => {
		const timer = setTimeout(() => {
			const api = calendarRef.current?.getApi();
			if (api?.view?.title) {
				setCurrentTitle(api.view.title);
			}
		}, 100);
		return () => clearTimeout(timer);
	}, []);

	// تمييز مربعات الأيام التي تقع خارج الشهر الحالي بالخلفية الرمادية المطابقة للتصميم
	useEffect(() => {
		const applyOtherMonthCellBg = () => {
			const api = calendarRef.current?.getApi();
			if (!api) return;
			const currentDate = api.getDate();
			const year = currentDate.getFullYear();
			const month = String(currentDate.getMonth() + 1).padStart(2, "0");
			const ym = `${year}-${month}`;

			const cells = document.querySelectorAll(
				'.sanad-fullcalendar-wrapper [role="cell"][data-date]',
			);
			cells.forEach((cell) => {
				const date = cell.getAttribute("data-date");
				if (date && !date.startsWith(ym)) {
					cell.classList.add("sanad-other-month-cell");
				} else {
					cell.classList.remove("sanad-other-month-cell");
				}
			});
		};

		applyOtherMonthCellBg();
		const interval = setInterval(applyOtherMonthCellBg, 250);
		return () => clearInterval(interval);
	}, []);

	// تصفية المواعيد المعروضة حسب البحث والتصنيف المختار
	const filteredEvents = useMemo(() => {
		let list = events;
		const q = searchQuery.trim().toLowerCase();
		if (q) {
			list = list.filter(
				(e) =>
					e.title.toLowerCase().includes(q) ||
					e.extendedProps.category.toLowerCase().includes(q) ||
					e.extendedProps.tag?.toLowerCase().includes(q) ||
					e.extendedProps.instructorName?.toLowerCase().includes(q),
			);
		}
		if (selectedCategoryFilter !== "ALL") {
			list = list.filter((e) => e.extendedProps.category === selectedCategoryFilter);
		}
		return list;
	}, [events, searchQuery, selectedCategoryFilter]);

	// معالجة حذف موعد
	const handleDeleteSession = (sessionId: string) => {
		setEvents((prev) => prev.filter((e) => e.id !== sessionId));
		setSelectedEvent(null);
		toast.success("تم حذف الموعد من الجدول الزمني");
	};

	// معالجة تصدير الجدول
	const handleExport = () => {
		const dataStr = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(events, null, 2))}`;
		const downloadAnchor = document.createElement("a");
		downloadAnchor.setAttribute("href", dataStr);
		downloadAnchor.setAttribute("download", `class-${classroom.code || "schedule"}.json`);
		document.body.appendChild(downloadAnchor);
		downloadAnchor.click();
		downloadAnchor.remove();
		toast.success("تم تصدير الجدول الزمني بنجاح");
	};

	// إحصائيات تقويم الفصل باستخدام مكون الإحصائيات المعتمد بالمنصة (Stats)
	const classroomScheduleStats: StatItem[] = useMemo(
		() => [
			{
				title: "# الطلاب",
				value: classroom.students?.length ?? classroom.enrolledCount ?? 0,
				tooltip: "إجمالي الطلاب المسجلين في هذا الفصل حصرياً",
			},
			{
				title: "# الحصص",
				value: events.length > 0 ? events.length : 16,
				tooltip: "إجمالي الحصص والجلسات المجدولة في تقويم الفصل",
			},
			{
				title: "مكتمل",
				value: 8,
				tooltip: "عدد الجلسات والورش المكتملة",
			},
			{
				title: "قادم",
				value: 3,
				tooltip: "عدد الحصص والأنشطة القادمة في هذا الشهر",
			},
		],
		[classroom.students, classroom.enrolledCount, events.length],
	);

	return (
		<div className="flex-1 flex flex-col min-h-0 overflow-y-auto p-4 sm:p-6 space-y-4 text-right pb-16">
			{/* ─── 1. شريط الإحصائيات العلوي باستخدام مكوّن المنصة المعتمد ─── */}
			<div
				className="w-full"
				dir="rtl"
			>
				<Stats stats={classroomScheduleStats} />
			</div>

			{/* ─── 2. شريط أدوات التحكم والبحث والتسجيل ─── */}
			<div
				className="flex flex-col-reverse md:flex-row md:items-center justify-between gap-3 w-full"
				dir="rtl"
			>
				{/* الطرف الأيمن في RTL: حقل البحث وأزرار الأدوات السريعة */}
				<div className="flex items-center gap-2 flex-wrap flex-1">
					{/* حقل البحث السريع */}
					<div className="relative min-w-[240px] sm:min-w-[320px] max-w-sm flex-1">
						<IconSearch className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
						<Input
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							placeholder="ابحث عن اسم المسار، الدورة، الحصة / المعرف..."
							className="h-8.5 pr-9 pl-9 text-xs rounded-xl bg-card border-border/70"
						/>
						<span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-muted-foreground/70 bg-muted px-1.5 py-0.5 rounded border border-border/40 pointer-events-none">
							⌘K
						</span>
					</div>

					{/* زر فلترة مع قائمة التصنيفات */}
					<DropdownMenu dir="rtl">
						<DropdownMenuTrigger asChild>
							<Button
								variant="outline"
								size="sm"
								className="h-8.5 px-3 text-xs gap-1.5 rounded-xl border-border/70 bg-card hover:bg-muted/60 font-medium cursor-pointer"
							>
								<IconFilter className="size-3.5 text-muted-foreground" />
								<span>فلترة</span>
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent
							align="end"
							className="w-52"
						>
							<DropdownMenuLabel className="text-xs">تصفية حسب التصنيف</DropdownMenuLabel>
							<DropdownMenuSeparator />
							<DropdownMenuItem
								onClick={() => setSelectedCategoryFilter("ALL")}
								className="cursor-pointer"
							>
								عرض الكل ({events.length})
							</DropdownMenuItem>
							{CATEGORY_LEGEND.map((c) => (
								<DropdownMenuItem
									key={c.id}
									onClick={() => setSelectedCategoryFilter(c.name)}
									className="gap-2 cursor-pointer"
								>
									<span
										className="size-2 rounded-full"
										style={{ backgroundColor: c.color }}
									/>
									<span>{c.name}</span>
								</DropdownMenuItem>
							))}
						</DropdownMenuContent>
					</DropdownMenu>

					{/* زر تصدير */}
					<Button
						variant="outline"
						size="sm"
						onClick={handleExport}
						className="h-8.5 px-3 text-xs gap-1.5 rounded-xl border-border/70 bg-card hover:bg-muted/60 font-medium cursor-pointer"
					>
						<IconDownload className="size-3.5 text-muted-foreground" />
						<span>تصدير</span>
					</Button>

					{/* زر تبديل طريقة العرض */}
					<DropdownMenu dir="rtl">
						<DropdownMenuTrigger asChild>
							<Button
								variant="outline"
								size="sm"
								className="h-8.5 px-3 text-xs gap-1.5 rounded-xl border-border/70 bg-card hover:bg-muted/60 font-medium cursor-pointer"
							>
								<IconLayoutGrid className="size-3.5 text-muted-foreground" />
								<span>العرض</span>
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent
							align="end"
							className="w-40"
						>
							<DropdownMenuItem
								onClick={() => calendarRef.current?.getApi().changeView("dayGridMonth")}
								className="cursor-pointer"
							>
								عرض شهري
							</DropdownMenuItem>
							<DropdownMenuItem
								onClick={() => calendarRef.current?.getApi().changeView("dayGridWeek")}
								className="cursor-pointer"
							>
								عرض أسبوعي
							</DropdownMenuItem>
							<DropdownMenuItem
								onClick={() => calendarRef.current?.getApi().changeView("listWeek")}
								className="cursor-pointer"
							>
								عرض القائمة
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>

					{/* زر التصفية / الترتيب */}
					<Button
						variant="outline"
						size="sm"
						onClick={() => {
							setEvents((prev) => [...prev].reverse());
							toast.info("تم عكس ترتيب المواعيد");
						}}
						className="h-8.5 px-3 text-xs gap-1.5 rounded-xl border-border/70 bg-card hover:bg-muted/60 font-medium cursor-pointer"
					>
						<IconAdjustmentsHorizontal className="size-3.5 text-muted-foreground" />
						<span>التصفية</span>
					</Button>

					{/* زر مساعد الذكاء الاصطناعي */}
					<Button
						variant="outline"
						size="sm"
						onClick={() => setAiModalOpen(true)}
						className="h-8.5 px-3 text-xs gap-1.5 rounded-xl border-border/70 bg-card hover:bg-muted/60 text-purple-600 dark:text-purple-400 font-semibold cursor-pointer"
					>
						<IconSparkles className="size-3.5 text-purple-600 dark:text-purple-400" />
						<span>ساعدني</span>
					</Button>
				</div>

				{/* الطرف الأيسر في RTL: أزرار التنقل بين الأشهر وزر "+ تسجيل جدولة" باللون الأزرق */}
				<div className="flex items-center gap-2">
					{/* التنقل بين الشهور */}
					<div className="flex items-center gap-1 bg-card border border-border/70 rounded-xl p-0.5">
						<Button
							variant="ghost"
							size="icon"
							className="size-7 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
							onClick={() => {
								const api = calendarRef.current?.getApi();
								api?.prev();
								setCurrentTitle(api?.view?.title || "");
							}}
							title="الشهر السابق"
						>
							<IconChevronRight className="size-4" />
						</Button>
						<button
							type="button"
							onClick={() => {
								const api = calendarRef.current?.getApi();
								api?.today();
								setCurrentTitle(api?.view?.title || "");
							}}
							className="px-2 text-xs font-semibold text-foreground hover:text-primary cursor-pointer truncate max-w-[130px]"
						>
							{currentTitle || "الشهر الحالي"}
						</button>
						<Button
							variant="ghost"
							size="icon"
							className="size-7 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
							onClick={() => {
								const api = calendarRef.current?.getApi();
								api?.next();
								setCurrentTitle(api?.view?.title || "");
							}}
							title="الشهر التالي"
						>
							<IconChevronLeft className="size-4" />
						</Button>
					</div>

					{/* زر "+ تسجيل جدولة" ذو القائمة المنسدلة بلون المنصة الموف */}
					<DropdownMenu dir="rtl">
						<div className="inline-flex rounded-xl shadow-2xs overflow-hidden">
							<Button
								type="button"
								onClick={() => setAddDialogOpen(true)}
								className="h-8.5 px-3.5 rounded-none rounded-r-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold gap-1.5 cursor-pointer transition-colors"
							>
								<IconPlus className="size-3.5 stroke-[2.5]" />
								<span>تسجيل جدولة</span>
							</Button>
							<DropdownMenuTrigger asChild>
								<Button
									type="button"
									className="h-8.5 px-2 rounded-none rounded-l-xl bg-purple-700 hover:bg-purple-800 text-white text-xs cursor-pointer border-r border-white/20 transition-colors"
								>
									<IconChevronDown className="size-3.5" />
								</Button>
							</DropdownMenuTrigger>
						</div>
						<DropdownMenuContent
							align="start"
							className="w-52"
						>
							<DropdownMenuItem
								onClick={() => {
									setNewCategory("Website Redesign");
									setAddDialogOpen(true);
								}}
								className="gap-2 text-xs cursor-pointer"
							>
								<span className="size-2 rounded-full bg-purple-600" />
								جدولة: Website Redesign
							</DropdownMenuItem>
							<DropdownMenuItem
								onClick={() => {
									setNewCategory("Marketing Campaign");
									setAddDialogOpen(true);
								}}
								className="gap-2 text-xs cursor-pointer"
							>
								<span className="size-2 rounded-full bg-[#DB2777]" />
								جدولة: Marketing Campaign
							</DropdownMenuItem>
							<DropdownMenuItem
								onClick={() => {
									setNewCategory("Mobile App");
									setAddDialogOpen(true);
								}}
								className="gap-2 text-xs cursor-pointer"
							>
								<span className="size-2 rounded-full bg-[#0284C7]" />
								جدولة: Mobile App
							</DropdownMenuItem>
							<DropdownMenuItem
								onClick={() => {
									setNewCategory("Product Launch");
									setAddDialogOpen(true);
								}}
								className="gap-2 text-xs cursor-pointer"
							>
								<span className="size-2 rounded-full bg-[#D97706]" />
								جدولة: Product Launch
							</DropdownMenuItem>
							<DropdownMenuItem
								onClick={() => {
									setNewCategory("Project name");
									setAddDialogOpen(true);
								}}
								className="gap-2 text-xs cursor-pointer"
							>
								<span className="size-2 rounded-full bg-[#6366F1]" />
								جدولة: Project name
							</DropdownMenuItem>
							<DropdownMenuSeparator />
							<DropdownMenuItem
								onClick={() => toast.info("ميزة استيراد جدول زمني من ملف خارجي")}
								className="gap-2 text-xs cursor-pointer"
							>
								<IconDownload className="size-3.5 text-muted-foreground" />
								استيراد جدول زمني
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			</div>

			{/* ─── 3. حاوية التقويم الأساسية (FullCalendar Monarch Grid) ─── */}
			<div
				className="rounded-2xl border border-border/70 bg-card p-2 sm:p-4 shadow-2xs sanad-fullcalendar-wrapper"
				dir="rtl"
			>
				<Calendar
					ref={calendarRef}
					colorScheme={isDark ? "dark" : "light"}
					plugins={[themePlugin, dayGridPlugin, listPlugin]}
					initialView="dayGridMonth"
					locale={arLocale}
					direction="rtl"
					firstDay={6}
					dayHeaderFormat={{ weekday: "short" }}
					headerToolbar={false}
					datesSet={(arg) => {
						setCurrentTitle(arg.view.title);
					}}
					events={filteredEvents}
					eventClick={(info) => {
						const found = events.find((e) => e.id === info.event.id);
						if (found) {
							setSelectedEvent(found);
						}
					}}
					eventContent={(eventInfo) => {
						const { event } = eventInfo;
						const props = event.extendedProps as ClassroomSessionEvent["extendedProps"];

						let IconComp = IconChartBar;
						if (props.iconType === "check") IconComp = IconCircleCheck;
						if (props.iconType === "alert") IconComp = IconAlertCircle;

						return (
							<div
								className={cn(
									"w-full flex items-center justify-between gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium border shadow-none cursor-pointer transition-all hover:opacity-90 select-none overflow-hidden",
									props.bgClass || "bg-muted/40 border-border/60 text-foreground",
								)}
								title={`${event.title} (${props.category})`}
								dir="rtl"
							>
								<div className="flex items-center gap-1.5 min-w-0 flex-1">
									<IconComp className={cn("size-3.5 shrink-0", props.iconColorClass)} />
									<span className="truncate font-semibold">{event.title}</span>
								</div>
								<span className="shrink-0 text-[9px] font-mono px-1 py-0.2 rounded bg-black/5 dark:bg-white/10 text-muted-foreground font-bold">
									{props.tag || "TI"}
								</span>
							</div>
						);
					}}
					height="auto"
					contentHeight="auto"
					dayMaxEvents={false}
					moreLinkText="أخرى"
				/>

				{/* ─── 4. شريط الألوان والتصنيفات السفلي (مطابق تماماً للصورة) ─── */}
				<div className="flex items-center justify-center gap-6 sm:gap-10 pt-4 pb-2 px-2 border-t border-border/50 flex-wrap">
					{CATEGORY_LEGEND.map((cat) => (
						<button
							key={cat.id}
							type="button"
							onClick={() =>
								setSelectedCategoryFilter((prev) => (prev === cat.name ? "ALL" : cat.name))
							}
							className={cn(
								"flex items-center gap-2.5 transition-opacity cursor-pointer",
								selectedCategoryFilter !== "ALL" && selectedCategoryFilter !== cat.name
									? "opacity-40 hover:opacity-80"
									: "opacity-100",
							)}
						>
							<span
								className="size-3 rounded-full shrink-0 shadow-2xs"
								style={{ backgroundColor: cat.color }}
							/>
							<span className="text-xs sm:text-sm font-semibold text-foreground/85">
								{cat.name}
							</span>
						</button>
					))}
				</div>
			</div>

			{/* ─── نافذة تسجيل وجدولة موعد جديد المطابقة للتصميم ──────────────────────── */}
			<ClassroomScheduleDialog
				open={addDialogOpen}
				onOpenChange={setAddDialogOpen}
				classroom={classroom}
				initialCategory={newCategory}
				onScheduleSession={(newSession) => {
					setEvents((prev) => [newSession, ...prev]);
				}}
			/>

			{/* ─── نافذة تفاصيل الحصة ────────────────────────────────────────────── */}
			<Dialog
				open={Boolean(selectedEvent)}
				onOpenChange={(open) => !open && setSelectedEvent(null)}
			>
				{selectedEvent && (
					<DialogContent
						className="max-w-md p-5 sm:p-6 rounded-2xl"
						dir="rtl"
					>
						<DialogHeader className="text-right space-y-1.5">
							<div className="flex items-center justify-between">
								<Badge
									variant="outline"
									className="text-xs font-mono font-bold px-2 py-0.5 rounded-md"
								>
									{selectedEvent.extendedProps.tag || "TI"}
								</Badge>
								<span className="text-xs font-semibold text-muted-foreground">
									{selectedEvent.extendedProps.category}
								</span>
							</div>
							<DialogTitle className="text-base font-bold text-foreground">
								{selectedEvent.title}
							</DialogTitle>
						</DialogHeader>

						<div className="space-y-3 pt-2 text-xs">
							<div className="flex items-center gap-2 text-muted-foreground">
								<IconCalendar className="size-4 text-primary" />
								<span>التاريخ والوقت:</span>
								<span className="font-semibold text-foreground">
									{new Date(selectedEvent.start).toLocaleDateString("ar-EG", {
										weekday: "long",
										day: "numeric",
										month: "long",
									})}
									{` (${new Date(selectedEvent.start).toLocaleTimeString("ar-EG", {
										hour: "2-digit",
										minute: "2-digit",
									})})`}
								</span>
							</div>

							{selectedEvent.extendedProps.instructorName && (
								<div className="flex items-center gap-2 text-muted-foreground">
									<IconUser className="size-4 text-primary" />
									<span>المدرب المشرف:</span>
									<span className="font-semibold text-foreground">
										{selectedEvent.extendedProps.instructorName}
									</span>
								</div>
							)}

							{selectedEvent.extendedProps.room && (
								<div className="flex items-center gap-2 text-muted-foreground">
									<IconMapPin className="size-4 text-primary" />
									<span>القاعة:</span>
									<span className="font-semibold text-foreground">
										{selectedEvent.extendedProps.room}
									</span>
								</div>
							)}

							{/* الطلاب المسجلون بالفصل حصرياً */}
							<div className="space-y-1.5 pt-1 border-t border-border/50">
								<div className="flex items-center justify-between text-muted-foreground">
									<div className="flex items-center gap-2">
										<IconUsers className="size-4 text-primary" />
										<span>الطلاب المسجلون بالفصل:</span>
									</div>
									<Badge
										variant="secondary"
										className="text-[10px] h-5 font-bold"
									>
										{classroom.students?.length ?? classroom.enrolledCount ?? 0} طالب
									</Badge>
								</div>
								{classroom.students && classroom.students.length > 0 ? (
									<div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
										{classroom.students.map((student, idx) => (
											<span
												key={student.id || idx}
												className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-purple-50 dark:bg-purple-950/40 border border-purple-200/80 dark:border-purple-800/60 text-purple-700 dark:text-purple-300 text-[11px] font-medium"
											>
												<span className="size-1.5 rounded-full bg-purple-500" />
												<span>{student.name}</span>
												{student.code && (
													<span className="text-[9px] text-muted-foreground font-mono">
														#{student.code}
													</span>
												)}
											</span>
										))}
									</div>
								) : (
									<div className="text-[11px] text-muted-foreground">
										لا يوجد طلاب مسجلون بهذا الفصل حالياً
									</div>
								)}
							</div>

							{selectedEvent.extendedProps.notes && (
								<div className="rounded-xl bg-muted/40 p-3 text-muted-foreground leading-relaxed">
									{selectedEvent.extendedProps.notes}
								</div>
							)}
						</div>

						<DialogFooter className="pt-4 flex items-center justify-between sm:justify-between w-full">
							<Button
								type="button"
								variant="destructive"
								size="sm"
								onClick={() => handleDeleteSession(selectedEvent.id)}
								className="h-8.5 px-3 text-xs gap-1.5 rounded-xl cursor-pointer"
							>
								<IconTrash className="size-3.5" />
								<span>حذف الموعد</span>
							</Button>
							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={() => setSelectedEvent(null)}
								className="h-8.5 px-4 text-xs rounded-xl cursor-pointer"
							>
								إغلاق
							</Button>
						</DialogFooter>
					</DialogContent>
				)}
			</Dialog>

			{/* ─── نافذة المساعد الذكي للجدولة ────────────────────────────────────────── */}
			<Dialog
				open={aiModalOpen}
				onOpenChange={setAiModalOpen}
			>
				<DialogContent
					className="max-w-md p-5 sm:p-6 rounded-2xl"
					dir="rtl"
				>
					<DialogHeader className="text-right space-y-1.5">
						<div className="flex items-center gap-2">
							<div className="size-9 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-300 flex items-center justify-center border border-purple-200 shrink-0">
								<IconSparkles className="size-5" />
							</div>
							<div>
								<DialogTitle className="text-base font-bold text-foreground">
									المساعد الذكي لجدولة الحصص
								</DialogTitle>
								<DialogDescription className="text-xs text-muted-foreground">
									تحليل ذكي لخطة الفصل وموازنة الجلسات تلقائياً.
								</DialogDescription>
							</div>
						</div>
					</DialogHeader>

					<div className="space-y-3 pt-2 text-xs leading-relaxed text-muted-foreground">
						<p className="bg-purple-50/50 dark:bg-purple-950/20 p-3 rounded-xl border border-purple-100 dark:border-purple-900/40 text-foreground">
							✨ استناداً لمسارات {classroom.name} وعدد الطلاب المسجلين بالفصل (
							{classroom.students?.length ?? classroom.enrolledCount ?? 0} طالب)، يُقترح الحفاظ
							على وتيرة 3 جلسات أسبوعياً مع تخصيص يوم الأربعاء للتطبيقات العملية.
						</p>
					</div>

					<DialogFooter className="pt-2 sm:justify-start">
						<Button
							type="button"
							onClick={() => {
								toast.success("تم تطبيق توصيات الجدولة الذكية");
								setAiModalOpen(false);
							}}
							className="h-9 px-4 text-xs font-semibold rounded-xl bg-purple-600 hover:bg-purple-700 text-white cursor-pointer"
						>
							تطبيق الاقتراحات
						</Button>
						<Button
							type="button"
							variant="outline"
							onClick={() => setAiModalOpen(false)}
							className="h-9 px-4 text-xs rounded-xl cursor-pointer"
						>
							إغلاق
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}
