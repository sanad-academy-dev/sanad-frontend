import { Calendar, type CalendarRef } from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import listPlugin from "@fullcalendar/react/list";
import arLocale from "@fullcalendar/react/locales/ar";
import themePlugin from "@fullcalendar/react/themes/monarch";
import {
	IconAdjustmentsHorizontal,
	IconAlertCircle,
	IconChartBar,
	IconChevronDown,
	IconChevronLeft,
	IconChevronRight,
	IconCircleCheck,
	IconDownload,
	IconFilter,
	IconLayoutGrid,
	IconPlus,
	IconSearch,
	IconSparkles,
} from "@tabler/icons-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import "@fullcalendar/react/skeleton.css";
import "@fullcalendar/react/themes/monarch/theme.css";
import "@fullcalendar/react/themes/monarch/palettes/purple.css";

import { Stats } from "@/components/common/stats";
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
import type {
	ClassroomResponse,
	ClassroomSessionResponse,
	ClassroomSessionStudentResponse,
	UpdateClassroomSessionInput,
} from "@/server/classrooms/classrooms.type";
import {
	useClassroomSessions,
	useDeleteClassroomSession,
	useDeleteClassroomTrackSessions,
	useUpdateClassroomSession,
} from "../../hooks/use-classroom-sessions";
import {
	ClassroomScheduleDialog,
	type EditingClassroomSessionData,
} from "../classroom-schedule-dialog";
import { ClassroomSessionDetailSheet } from "../classroom-session-detail-sheet";

interface ClassroomScheduleTabProps {
	classroom: ClassroomResponse;
}

export type SessionCategory =
	| "البرمجة والمنطق"
	| "الذكاء الاصطناعي"
	| "الروبوتيكس"
	| "تطوير الألعاب"
	| "تحليل البيانات"
	| "عام وتأسيسي";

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
		status?: "COMPLETED" | "UPCOMING" | "CANCELLED";
		bgClass: string;
		iconColorClass: string;
		code?: string | null;
		trackId?: string | null;
		trackName?: string | null;
		sessionNumber?: number;
		instructorId?: string | null;
		instructorName?: string;
		instructorRole?: string | null;
		instructorPhone?: string | null;
		instructorEmail?: string | null;
		locationMode?: string;
		meetingUrl?: string | null;
		roomName?: string | null;
		room?: string;
		notes?: string;
		whatsappNotify?: boolean;
		isRecurring?: boolean;
		students?: ClassroomSessionStudentResponse[];
	};
}

// ألوان وتصنيفات الشريط السفلي لمسارات الأكاديمية الفعلية
export const CATEGORY_LEGEND: {
	id: string;
	name: SessionCategory;
	color: string;
	bgClass: string;
	iconColorClass: string;
	defaultIcon: "check" | "alert" | "chart";
}[] = [
	{
		id: "prog",
		name: "البرمجة والمنطق",
		color: "#7c3aed",
		bgClass:
			"bg-[#F5F3FF] dark:bg-purple-950/40 border-[#DDD6FE] dark:border-purple-800/60 text-[#5B21B6] dark:text-purple-200",
		iconColorClass: "text-purple-600 dark:text-purple-400",
		defaultIcon: "chart",
	},
	{
		id: "ai",
		name: "الذكاء الاصطناعي",
		color: "#0284C7",
		bgClass:
			"bg-[#F0F9FF] dark:bg-sky-950/40 border-[#BAE6FD] dark:border-sky-800/60 text-[#0369A1] dark:text-sky-200",
		iconColorClass: "text-sky-600 dark:text-sky-400",
		defaultIcon: "chart",
	},
	{
		id: "robotics",
		name: "الروبوتيكس",
		color: "#10B981",
		bgClass:
			"bg-[#ECFDF5] dark:bg-emerald-950/40 border-[#A7F3D0] dark:border-emerald-800/60 text-[#065F46] dark:text-emerald-200",
		iconColorClass: "text-emerald-600 dark:text-emerald-400",
		defaultIcon: "check",
	},
	{
		id: "games",
		name: "تطوير الألعاب",
		color: "#D97706",
		bgClass:
			"bg-[#FFFBEB] dark:bg-amber-950/40 border-[#FDE68A] dark:border-amber-800/60 text-[#92400E] dark:text-amber-200",
		iconColorClass: "text-amber-600 dark:text-amber-400",
		defaultIcon: "alert",
	},
	{
		id: "data",
		name: "تحليل البيانات",
		color: "#DB2777",
		bgClass:
			"bg-[#FDF2F8] dark:bg-pink-950/40 border-[#FBCFE8] dark:border-pink-800/60 text-[#9D174D] dark:text-pink-200",
		iconColorClass: "text-pink-600 dark:text-pink-400",
		defaultIcon: "chart",
	},
	{
		id: "general",
		name: "عام وتأسيسي",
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

export function ClassroomScheduleTab({ classroom }: ClassroomScheduleTabProps) {
	const isDark = useIsDarkMode();
	const calendarRef = useRef<CalendarRef | null>(null);
	const [isMounted, setIsMounted] = useState(false);

	useEffect(() => {
		setIsMounted(true);
	}, []);

	// قائمة المواعيد والجلسات الفعلية الخاصة بالفصل الدراسي (تبدأ نظيفة بدون داتا وهمية)
	const [events, setEvents] = useState<ClassroomSessionEvent[]>([]);

	// ربط الجلسات مع الباك إند
	const { sessions: serverSessions, isLoading: isSessionsLoading } = useClassroomSessions(
		classroom.id,
	);
	const updateSessionMutation = useUpdateClassroomSession(classroom.id);
	const deleteSessionMutation = useDeleteClassroomSession(classroom.id);
	const deleteTrackSessionsMutation = useDeleteClassroomTrackSessions(classroom.id);

	// مزامنة الجلسات القادمة من الباك إند مع جدول التقويم
	useEffect(() => {
		if (serverSessions) {
			const mappedEvents: ClassroomSessionEvent[] = serverSessions.map((s) => {
				const cat = (s.category as SessionCategory) || "البرمجة والمنطق";
				const legendItem = CATEGORY_LEGEND.find((l) => l.name === cat) || CATEGORY_LEGEND[0];
				const statusNorm =
					s.status === "COMPLETED"
						? "COMPLETED"
						: s.status === "CANCELLED"
							? "CANCELLED"
							: "UPCOMING";
				return {
					id: s.id,
					title: s.title,
					start: s.startTime || "",
					end: s.endTime || undefined,
					extendedProps: {
						category: cat,
						iconType: legendItem.defaultIcon,
						tag: s.code || "TI",
						status: statusNorm,
						bgClass: legendItem.bgClass,
						iconColorClass: legendItem.iconColorClass,
						code: s.code,
						trackId: s.trackId,
						trackName: s.trackName,
						sessionNumber: s.sessionNumber,
						instructorId: s.instructorId,
						instructorName: s.instructorName || undefined,
						instructorRole: s.instructorRole,
						instructorPhone: s.instructorPhone,
						instructorEmail: s.instructorEmail,
						locationMode: s.locationMode,
						meetingUrl: s.meetingUrl,
						roomName: s.roomName,
						room:
							s.locationMode === "on_site"
								? s.roomName || "القاعة"
								: s.meetingUrl || "مكالمة عبر تطبيق الويب",
						notes: s.notes || undefined,
						whatsappNotify: s.whatsappNotify,
						isRecurring: s.isRecurring,
						students: s.students,
					},
				};
			});

			setEvents(mappedEvents);
		}
	}, [serverSessions]);

	// حالة الفلترة وحقل البحث السريع
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>("ALL");
	const [currentTitle, setCurrentTitle] = useState("");

	// نوافذ الحوار والسايد شيت التفاعلية
	const [addDialogOpen, setAddDialogOpen] = useState(false);
	const [editingSession, setEditingSession] = useState<EditingClassroomSessionData | null>(
		null,
	);
	const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
	const [aiModalOpen, setAiModalOpen] = useState(false);

	// تصنيف الموعد المختار للجدولة السريعة
	const [newCategory, setNewCategory] = useState<SessionCategory>("البرمجة والمنطق");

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
	const handleDeleteSession = async (sessionId: string) => {
		if (!sessionId.startsWith("session-")) {
			await deleteSessionMutation.mutateAsync(sessionId);
			setEvents((prev) => prev.filter((e) => e.id !== sessionId));
			setSelectedEventId(null);
		} else {
			setEvents((prev) => prev.filter((e) => e.id !== sessionId));
			setSelectedEventId(null);
			toast.success("تم حذف الموعد من الجدول الزمني");
		}
	};

	const handleDeleteTrackSessions = async (trackId: string) => {
		await deleteTrackSessionsMutation.mutateAsync(trackId);
		setEvents((prev) => prev.filter((e) => e.extendedProps.trackId !== trackId));
		setSelectedEventId(null);
	};

	/** دالة موحدة لدمج استجابة تحديث الجلسة من الباك إند مع الحدث المعروض في التقويم */
	const mergeUpdatedSessionIntoEvents = (
		targetId: string,
		updated: ClassroomSessionResponse,
	) => {
		setEvents((prev) =>
			prev.map((ev) => {
				if (ev.id !== targetId) return ev;
				const nextCategory =
					(updated.category as SessionCategory) || ev.extendedProps.category;
				const legendItem =
					CATEGORY_LEGEND.find((l) => l.name === nextCategory) || CATEGORY_LEGEND[0];
				const nextLocationMode = updated.locationMode ?? ev.extendedProps.locationMode;
				const nextMeetingUrl =
					updated.meetingUrl !== undefined ? updated.meetingUrl : ev.extendedProps.meetingUrl;
				const nextRoomName =
					updated.roomName !== undefined ? updated.roomName : ev.extendedProps.roomName;
				const instructorCleared = updated.instructorId === null;

				return {
					...ev,
					title: updated.title || ev.title,
					start: updated.startTime || ev.start,
					end: updated.endTime || ev.end,
					extendedProps: {
						...ev.extendedProps,
						category: nextCategory,
						iconType: legendItem.defaultIcon,
						bgClass: legendItem.bgClass,
						iconColorClass: legendItem.iconColorClass,
						trackId:
							updated.trackId !== undefined ? updated.trackId : ev.extendedProps.trackId,
						trackName:
							updated.trackName !== undefined ? updated.trackName : ev.extendedProps.trackName,
						status:
							updated.status === "COMPLETED"
								? "COMPLETED"
								: updated.status === "CANCELLED"
									? "CANCELLED"
									: "UPCOMING",
						instructorId:
							updated.instructorId !== undefined
								? updated.instructorId
								: ev.extendedProps.instructorId,
						instructorName: instructorCleared
							? undefined
							: (updated.instructorName ?? ev.extendedProps.instructorName),
						instructorRole: instructorCleared
							? null
							: (updated.instructorRole ?? ev.extendedProps.instructorRole),
						instructorPhone: instructorCleared
							? null
							: (updated.instructorPhone ?? ev.extendedProps.instructorPhone),
						instructorEmail: instructorCleared
							? null
							: (updated.instructorEmail ?? ev.extendedProps.instructorEmail),
						notes:
							updated.notes !== undefined
								? (updated.notes ?? undefined)
								: ev.extendedProps.notes,
						locationMode: nextLocationMode,
						meetingUrl: nextMeetingUrl,
						roomName: nextRoomName,
						room:
							nextLocationMode === "on_site"
								? nextRoomName || "القاعة"
								: nextMeetingUrl ||
									(nextLocationMode === "third_party"
										? "مكالمة عبر طرف ثالث"
										: "مكالمة عبر تطبيق الويب"),
						whatsappNotify: updated.whatsappNotify ?? ev.extendedProps.whatsappNotify,
						isRecurring: updated.isRecurring ?? ev.extendedProps.isRecurring,
						students: updated.students ?? ev.extendedProps.students,
					},
				};
			}),
		);
	};

	const handleUpdateSession = async (sessionId: string, data: UpdateClassroomSessionInput) => {
		const updated = await updateSessionMutation.mutateAsync({ sessionId, data });
		mergeUpdatedSessionIntoEvents(sessionId, updated);
	};

	const handleOpenEditFromSheet = () => {
		if (!selectedEvent) return;
		const srcStudents =
			selectedServerSession?.students || selectedEvent.extendedProps.students || [];
		setEditingSession({
			id: selectedEvent.id,
			title: selectedEvent.title,
			start: selectedServerSession?.startTime || selectedEvent.start,
			end: selectedServerSession?.endTime || selectedEvent.end,
			trackId: selectedServerSession?.trackId ?? selectedEvent.extendedProps.trackId,
			trackName: selectedServerSession?.trackName ?? selectedEvent.extendedProps.trackName,
			category: selectedEvent.extendedProps.category,
			status: selectedEvent.extendedProps.status,
			instructorId:
				selectedServerSession?.instructorId ?? selectedEvent.extendedProps.instructorId,
			instructorName:
				selectedServerSession?.instructorName ?? selectedEvent.extendedProps.instructorName,
			locationMode:
				selectedServerSession?.locationMode ?? selectedEvent.extendedProps.locationMode,
			meetingUrl: selectedServerSession?.meetingUrl ?? selectedEvent.extendedProps.meetingUrl,
			roomName: selectedServerSession?.roomName ?? selectedEvent.extendedProps.roomName,
			notes: selectedServerSession?.notes ?? selectedEvent.extendedProps.notes,
			whatsappNotify:
				selectedServerSession?.whatsappNotify ?? selectedEvent.extendedProps.whatsappNotify,
			isRecurring:
				selectedServerSession?.isRecurring ?? selectedEvent.extendedProps.isRecurring,
			studentIds: srcStudents.map((s) => s.patientId || s.id).filter(Boolean),
		});
		setSelectedEventId(null);
		setAddDialogOpen(true);
	};

	const navigableEvents = filteredEvents.length > 0 ? filteredEvents : events;
	const selectedEventIndex = selectedEventId
		? navigableEvents.findIndex((e) => e.id === selectedEventId)
		: -1;
	const selectedEvent = selectedEventId
		? (navigableEvents[selectedEventIndex] ??
			events.find((e) => e.id === selectedEventId) ??
			null)
		: null;
	const selectedServerSession = selectedEvent
		? (serverSessions.find((s) => s.id === selectedEvent.id) ?? null)
		: null;

	const handleNavigateSession = (direction: "prev" | "next") => {
		if (navigableEvents.length <= 1 || selectedEventIndex === -1) return;
		const delta = direction === "next" ? 1 : -1;
		const nextIdx =
			(selectedEventIndex + delta + navigableEvents.length) % navigableEvents.length;
		const nextEv = navigableEvents[nextIdx];
		if (nextEv) {
			setSelectedEventId(nextEv.id);
			if (nextEv.start) {
				calendarRef.current?.getApi().gotoDate(nextEv.start);
				setCurrentTitle(calendarRef.current?.getApi().view.title || "");
			}
		}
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

	// إحصائيات تقويم الفصل الفعلية من الجلسات المسجلة وطلاب الفصل
	const classroomScheduleStats: StatItem[] = useMemo(() => {
		const completedCount = events.filter((e) => e.extendedProps.status === "COMPLETED").length;
		const upcomingCount = events.filter((e) => e.extendedProps.status !== "COMPLETED").length;
		return [
			{
				title: "# الطلاب",
				value: classroom.students?.length ?? classroom.enrolledCount ?? 0,
				tooltip: "إجمالي الطلاب المسجلين في هذا الفصل حصرياً",
			},
			{
				title: "# الحصص",
				value: events.length,
				tooltip: "إجمالي الحصص والجلسات المجدولة في تقويم الفصل",
			},
			{
				title: "مكتمل",
				value: completedCount,
				tooltip: "عدد الجلسات والورش المكتملة",
			},
			{
				title: "قادم",
				value: upcomingCount,
				tooltip: "عدد الحصص والأنشطة القادمة في التقويم",
			},
		];
	}, [classroom.students, classroom.enrolledCount, events]);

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
									setNewCategory("البرمجة والمنطق");
									setAddDialogOpen(true);
								}}
								className="gap-2 text-xs cursor-pointer"
							>
								<span className="size-2 rounded-full bg-purple-600" />
								جدولة: البرمجة والمنطق
							</DropdownMenuItem>
							<DropdownMenuItem
								onClick={() => {
									setNewCategory("الذكاء الاصطناعي");
									setAddDialogOpen(true);
								}}
								className="gap-2 text-xs cursor-pointer"
							>
								<span className="size-2 rounded-full bg-[#0284C7]" />
								جدولة: الذكاء الاصطناعي
							</DropdownMenuItem>
							<DropdownMenuItem
								onClick={() => {
									setNewCategory("الروبوتيكس");
									setAddDialogOpen(true);
								}}
								className="gap-2 text-xs cursor-pointer"
							>
								<span className="size-2 rounded-full bg-[#10B981]" />
								جدولة: الروبوتيكس
							</DropdownMenuItem>
							<DropdownMenuItem
								onClick={() => {
									setNewCategory("تطوير الألعاب");
									setAddDialogOpen(true);
								}}
								className="gap-2 text-xs cursor-pointer"
							>
								<span className="size-2 rounded-full bg-[#D97706]" />
								جدولة: تطوير الألعاب
							</DropdownMenuItem>
							<DropdownMenuItem
								onClick={() => {
									setNewCategory("تحليل البيانات");
									setAddDialogOpen(true);
								}}
								className="gap-2 text-xs cursor-pointer"
							>
								<span className="size-2 rounded-full bg-[#DB2777]" />
								جدولة: تحليل البيانات
							</DropdownMenuItem>
							<DropdownMenuItem
								onClick={() => {
									setNewCategory("عام وتأسيسي");
									setAddDialogOpen(true);
								}}
								className="gap-2 text-xs cursor-pointer"
							>
								<span className="size-2 rounded-full bg-[#6366F1]" />
								جدولة: عام وتأسيسي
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
				className="w-full sanad-fullcalendar-wrapper"
				dir="rtl"
			>
				{isMounted ? (
					<>
						{isSessionsLoading && events.length === 0 ? (
							<div className="h-[600px] flex items-center justify-center text-xs text-muted-foreground animate-pulse">
								جاري تحميل الجلسات...
							</div>
						) : (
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
									setSelectedEventId(info.event.id);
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
						)}
					</>
				) : (
					<div className="h-[600px] flex items-center justify-center text-xs text-muted-foreground animate-pulse">
						جاري تحميل التقويم...
					</div>
				)}

				{/* ─── 4. شريط الألوان والتصنيفات السفلي (مطابق تماماً للصورة) ─── */}
				<div className="flex items-center justify-center gap-6 sm:gap-10 pt-4 pb-2 px-2 flex-wrap">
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

			{/* ─── نافذة تسجيل وتعديل الجدولة المطابقة للتصميم ──────────────────────── */}
			<ClassroomScheduleDialog
				open={addDialogOpen}
				onOpenChange={(nextOpen) => {
					setAddDialogOpen(nextOpen);
					if (!nextOpen) {
						setEditingSession(null);
					}
				}}
				classroom={classroom}
				initialCategory={newCategory}
				editingSession={editingSession}
				onScheduleSession={(newSession) => {
					setEvents((prev) => [newSession, ...prev]);
					if (newSession.start) {
						calendarRef.current?.getApi().gotoDate(newSession.start);
						setCurrentTitle(calendarRef.current?.getApi().view.title || "");
					}
				}}
				onSessionUpdated={(updated) => {
					mergeUpdatedSessionIntoEvents(updated.id, updated);
					if (updated.startTime) {
						calendarRef.current?.getApi().gotoDate(updated.startTime);
						setCurrentTitle(calendarRef.current?.getApi().view.title || "");
					}
				}}
			/>

			{/* ─── سايد شيت تفاصيل الجدولة والتعديل والحذف بالعربي ─────────────────── */}
			<ClassroomSessionDetailSheet
				open={Boolean(selectedEvent)}
				onOpenChange={(open) => {
					if (!open) setSelectedEventId(null);
				}}
				event={selectedEvent}
				session={selectedServerSession}
				classroom={classroom}
				eventsCount={navigableEvents.length}
				currentIndex={Math.max(0, selectedEventIndex)}
				onNavigate={handleNavigateSession}
				onEditSession={handleOpenEditFromSheet}
				onDeleteSession={handleDeleteSession}
				isDeleting={deleteSessionMutation.isPending}
				onDeleteTrackSessions={handleDeleteTrackSessions}
				isDeletingTrack={deleteTrackSessionsMutation.isPending}
				sameTrackSessionsCount={
					selectedEvent?.extendedProps.trackId
						? events.filter(
								(e) => e.extendedProps.trackId === selectedEvent.extendedProps.trackId,
							).length
						: 1
				}
				onUpdateSession={handleUpdateSession}
				isUpdating={updateSessionMutation.isPending}
			/>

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
