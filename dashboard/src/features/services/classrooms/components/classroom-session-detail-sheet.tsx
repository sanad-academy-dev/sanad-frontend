import {
	IconBrandWhatsapp,
	IconCalendarEvent,
	IconCheck,
	IconChevronLeft,
	IconChevronRight,
	IconClock,
	IconCopy,
	IconDots,
	IconEdit,
	IconExternalLink,
	IconInfoCircle,
	IconLink,
	IconMapPin,
	IconNotes,
	IconPlayerPlay,
	IconPlus,
	IconRepeat,
	IconSchool,
	IconTrash,
	IconUsers,
	IconVideo,
	IconX,
} from "@tabler/icons-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type {
	ClassroomResponse,
	ClassroomSessionResponse,
	UpdateClassroomSessionInput,
} from "@/server/classrooms/classrooms.type";
import { EASY_CALENDAR_PROVIDERS, syncCalendarWithProvider } from "../utils/calendar-sync";
import { CalendarProviderLogo } from "./calendar-provider-logo";
import type { ClassroomSessionEvent } from "./tabs/classroom-schedule-tab";

export interface ClassroomSessionDetailSheetProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	event: ClassroomSessionEvent | null;
	session?: ClassroomSessionResponse | null;
	classroom: ClassroomResponse;
	eventsCount: number;
	currentIndex: number;
	onNavigate: (direction: "prev" | "next") => void;
	onEditSession?: () => void;
	onDeleteSession: (sessionId: string) => Promise<void> | void;
	isDeleting?: boolean;
	onDeleteTrackSessions?: (trackId: string) => Promise<void> | void;
	isDeletingTrack?: boolean;
	sameTrackSessionsCount?: number;
	onUpdateSession?: (
		sessionId: string,
		data: UpdateClassroomSessionInput,
	) => Promise<void> | void;
	isUpdating?: boolean;
}

type DetailTabKey = "details" | "recording" | "notes" | "students";

const AVATAR_BG_COLORS = [
	"bg-purple-600 text-white",
	"bg-sky-600 text-white",
	"bg-emerald-600 text-white",
	"bg-amber-600 text-white",
	"bg-indigo-600 text-white",
	"bg-pink-600 text-white",
];

function getSafeText(value: unknown, fallback = ""): string {
	if (typeof value === "string") return value;
	if (value && typeof value === "object" && "name" in value) {
		const name = (value as { name?: unknown }).name;
		if (typeof name === "string") return name;
	}
	return fallback;
}

function initialsOf(name: string): string {
	const cleaned = name.trim();
	if (!cleaned) return "س";
	const parts = cleaned.split(/\s+/);
	if (parts.length >= 2) {
		return `${parts[0][0] || ""}${parts[1][0] || ""}`;
	}
	return cleaned.slice(0, 2);
}

function formatTime12hAr(dateValue?: string | null): string {
	if (!dateValue) return "10:00 ص";
	const d = new Date(dateValue);
	if (Number.isNaN(d.getTime())) return "10:00 ص";
	const h = d.getHours();
	const m = d.getMinutes();
	const h12 = h % 12 || 12;
	const period = h >= 12 ? "م" : "ص";
	return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

function formatDurationAr(start?: string | null, end?: string | null): string {
	if (!start || !end) return "ساعة ونصف";
	const s = new Date(start);
	const e = new Date(end);
	if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return "ساعة ونصف";
	const mins = Math.max(0, Math.round((e.getTime() - s.getTime()) / 60000));
	if (mins <= 0) return "ساعة واحدة";
	if (mins === 60) return "ساعة واحدة";
	if (mins === 90) return "ساعة ونصف";
	if (mins === 120) return "ساعتان";
	if (mins > 60 && mins % 60 === 0) return `${mins / 60} ساعات`;
	if (mins > 60) {
		const hours = Math.floor(mins / 60);
		const rem = mins % 60;
		return `${hours} ساعة و${rem} د`;
	}
	return `${mins} دقيقة`;
}

const STATUS_META: Record<
	"UPCOMING" | "COMPLETED" | "CANCELLED",
	{ label: string; dotClass: string; pillClass: string }
> = {
	UPCOMING: {
		label: "مجدولة",
		dotClass: "bg-purple-600 dark:bg-purple-400",
		pillClass:
			"bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800/70",
	},
	COMPLETED: {
		label: "مكتملة",
		dotClass: "bg-emerald-600 dark:bg-emerald-400",
		pillClass:
			"bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/70",
	},
	CANCELLED: {
		label: "ملغاة",
		dotClass: "bg-rose-600 dark:bg-rose-400",
		pillClass:
			"bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/70",
	},
};

const LEARNING_MODE_LABELS: Record<string, string> = {
	REMOTE: "عن بُعد",
	IN_PERSON: "حضوري",
	HYBRID: "هجين",
};

export function ClassroomSessionDetailSheet({
	open,
	onOpenChange,
	event,
	session,
	classroom,
	eventsCount,
	currentIndex,
	onNavigate,
	onEditSession,
	onDeleteSession,
	isDeleting = false,
	onDeleteTrackSessions,
	isDeletingTrack = false,
	sameTrackSessionsCount = 1,
	onUpdateSession,
	isUpdating = false,
}: ClassroomSessionDetailSheetProps) {
	const [activeTab, setActiveTab] = useState<DetailTabKey>("details");
	const [isEditingNote, setIsEditingNote] = useState(false);
	const [noteDraft, setNoteDraft] = useState("");
	const [isEditingLocation, setIsEditingLocation] = useState(false);
	const [locationDraft, setLocationDraft] = useState("");
	const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

	const resolvedStart = session?.startTime || event?.start || "";
	const resolvedEnd = session?.endTime || event?.end || "";
	const resolvedStatusRaw = (
		session?.status ||
		event?.extendedProps.status ||
		"UPCOMING"
	).toUpperCase();
	const resolvedStatus: "UPCOMING" | "COMPLETED" | "CANCELLED" =
		resolvedStatusRaw === "COMPLETED"
			? "COMPLETED"
			: resolvedStatusRaw === "CANCELLED"
				? "CANCELLED"
				: "UPCOMING";

	const statusMeta = STATUS_META[resolvedStatus];
	const resolvedCode =
		session?.code ||
		event?.extendedProps.code ||
		(event?.id ? `#${event.id.slice(-6).toUpperCase()}` : "#RSVA");
	const resolvedNotes = (session?.notes ?? event?.extendedProps.notes ?? "").trim();
	const resolvedLocationMode =
		session?.locationMode || event?.extendedProps.locationMode || "web_app";
	const resolvedMeetingUrl = session?.meetingUrl || event?.extendedProps.meetingUrl || "";
	const resolvedRoomName =
		session?.roomName || event?.extendedProps.roomName || event?.extendedProps.room || "";
	const isOnSite = resolvedLocationMode === "on_site";
	const resolvedLocationDisplay = isOnSite
		? resolvedRoomName || "القاعة الرئيسية"
		: resolvedMeetingUrl || resolvedRoomName || "https://meet.sanad.edu.sa/session";

	const resolvedInstructorName =
		session?.instructorName || event?.extendedProps.instructorName || "";
	const resolvedInstructorRole =
		getSafeText(session?.instructorRole) ||
		getSafeText(event?.extendedProps.instructorRole) ||
		"مدرب";
	const resolvedInstructorEmail =
		session?.instructorEmail || event?.extendedProps.instructorEmail || "";
	const resolvedInstructorPhone =
		session?.instructorPhone || event?.extendedProps.instructorPhone || "";

	const resolvedTrackId = session?.trackId || event?.extendedProps.trackId || null;
	const resolvedTrackName = session?.trackName || event?.extendedProps.trackName || "";
	const resolvedCategory = session?.category || event?.extendedProps.category || "عام وتأسيسي";
	const resolvedSessionNumber =
		session?.sessionNumber ?? event?.extendedProps.sessionNumber ?? 1;

	const startDateObj = useMemo(() => {
		const d = new Date(resolvedStart);
		return Number.isNaN(d.getTime()) ? new Date() : d;
	}, [resolvedStart]);

	const shortWeekday = startDateObj.toLocaleDateString("ar-EG", { weekday: "short" });
	const dayOfMonth = startDateObj.getDate();
	const fullArabicDate = startDateObj.toLocaleDateString("ar-EG", {
		day: "numeric",
		month: "long",
		year: "numeric",
	});

	const timeRangeText = `${formatTime12hAr(resolvedStart)} - ${
		resolvedEnd ? formatTime12hAr(resolvedEnd) : "11:30 ص"
	}`;
	const durationText = formatDurationAr(resolvedStart, resolvedEnd);

	const enrolledSessionStudents = useMemo(() => {
		if (session?.students && session.students.length > 0) {
			return session.students.map((st) => ({
				id: st.patientId || st.id,
				name: st.name || "طالب",
				code: st.code,
				age: st.age,
				guardianName: st.guardianName,
				status: st.status || "ENROLLED",
			}));
		}
		if (event?.extendedProps.students && event.extendedProps.students.length > 0) {
			return event.extendedProps.students.map((st) => ({
				id: st.patientId || st.id,
				name: st.name || "طالب",
				code: st.code,
				age: st.age,
				guardianName: st.guardianName,
				status: st.status || "ENROLLED",
			}));
		}
		return [];
	}, [session?.students, event?.extendedProps.students]);

	const attendanceStudents = useMemo(() => {
		if (enrolledSessionStudents.length > 0) {
			return enrolledSessionStudents;
		}
		return (classroom.students || []).map((cs) => ({
			id: cs.id,
			name: getSafeText(cs.name, "طالب"),
			code: cs.code,
			age: cs.age,
			guardianName: cs.guardianName,
			status: "ENROLLED",
		}));
	}, [enrolledSessionStudents, classroom.students]);

	const [optimisticStatuses, setOptimisticStatuses] = useState<Record<string, string>>({});

	const markedAttendanceCount = useMemo(() => {
		return attendanceStudents.filter((st) => {
			const effectiveStatus = optimisticStatuses[st.id] ?? st.status;
			return ["PRESENT", "LATE", "ABSENT", "EXCUSED"].includes(effectiveStatus);
		}).length;
	}, [attendanceStudents, optimisticStatuses]);

	const addableClassroomStudents = useMemo(() => {
		const enrolledIds = new Set(enrolledSessionStudents.map((s) => s.id));
		return (classroom.students || []).filter((cs) => cs.id && !enrolledIds.has(cs.id));
	}, [classroom.students, enrolledSessionStudents]);

	const isPersistedSession = Boolean(event?.id && !event.id.startsWith("session-"));

	const lastEventIdRef = useRef<string | undefined>(undefined);
	useEffect(() => {
		if (lastEventIdRef.current !== event?.id) {
			lastEventIdRef.current = event?.id;
			setIsEditingNote(false);
			setIsEditingLocation(false);
			setIsDeleteDialogOpen(false);
			setOptimisticStatuses({});
		}
		setNoteDraft(resolvedNotes);
		setLocationDraft(resolvedLocationDisplay);
	}, [event?.id, resolvedNotes, resolvedLocationDisplay]);

	const handleCopy = (value: string, label = "النص") => {
		navigator.clipboard.writeText(value);
		toast.success(`تم نسخ ${label} بنجاح`);
	};

	const handleStatusChange = async (nextStatus: "UPCOMING" | "COMPLETED" | "CANCELLED") => {
		if (!event || !onUpdateSession || !isPersistedSession) {
			toast.info("سيتم تحديث الحالة بعد تثبيت حفظ الجلسة");
			return;
		}
		await onUpdateSession(event.id, { status: nextStatus });
	};

	const handleSaveNote = async () => {
		if (!event || !onUpdateSession || !isPersistedSession) {
			toast.info("احفظ الجلسة أولاً لتعديل الملاحظات");
			setIsEditingNote(false);
			return;
		}
		await onUpdateSession(event.id, { notes: noteDraft.trim() || null });
		setIsEditingNote(false);
	};

	const handleSaveLocation = async () => {
		if (!event || !onUpdateSession || !isPersistedSession) {
			toast.info("احفظ الجلسة أولاً لتعديل الموقع");
			setIsEditingLocation(false);
			return;
		}
		const trimmed = locationDraft.trim();
		if (isOnSite) {
			await onUpdateSession(event.id, { roomName: trimmed || null });
		} else {
			await onUpdateSession(event.id, { meetingUrl: trimmed || null });
		}
		setIsEditingLocation(false);
	};

	const handleAddStudentParticipant = async (studentId: string) => {
		if (!event || !onUpdateSession || !isPersistedSession) {
			toast.info("لا يمكن تعديل المشاركين إلا على الجلسات المحفوظة");
			return;
		}
		const nextIds = [...enrolledSessionStudents.map((s) => s.id), studentId];
		await onUpdateSession(event.id, { studentIds: nextIds });
	};

	const handleRemoveStudentParticipant = async (studentId: string) => {
		if (!event || !onUpdateSession || !isPersistedSession) {
			toast.info("لا يمكن تعديل المشاركين إلا على الجلسات المحفوظة");
			return;
		}
		const nextIds = enrolledSessionStudents.map((s) => s.id).filter((id) => id !== studentId);
		await onUpdateSession(event.id, { studentIds: nextIds });
	};

	const handleToggleAttendance = async (
		studentId: string,
		targetStatus: "PRESENT" | "LATE" | "ABSENT" | "EXCUSED",
	) => {
		const currentRow = attendanceStudents.find((s) => s.id === studentId);
		const currentStatus = optimisticStatuses[studentId] ?? currentRow?.status ?? "ENROLLED";
		const nextStatus = currentStatus === targetStatus ? "ENROLLED" : targetStatus;

		setOptimisticStatuses((prev) => ({
			...prev,
			[studentId]: nextStatus,
		}));

		if (!event || !onUpdateSession || !isPersistedSession) {
			toast.info("تم تسجيل حالة الحضور مؤقتاً؛ احفظ الجلسة لتثبيتها");
			return;
		}

		const nextStatuses: Record<string, string> = {};
		for (const st of attendanceStudents) {
			nextStatuses[st.id] =
				st.id === studentId
					? nextStatus
					: (optimisticStatuses[st.id] ?? st.status ?? "ENROLLED");
		}

		const needsAttachIds = enrolledSessionStudents.length === 0;
		await onUpdateSession(event.id, {
			...(needsAttachIds ? { studentIds: attendanceStudents.map((s) => s.id) } : {}),
			studentStatuses: nextStatuses,
		});
	};

	const handleSyncSessionToCalendar = (providerId: "google" | "apple" | "outlook") => {
		if (!event) return;
		const endObj = resolvedEnd
			? new Date(resolvedEnd)
			: new Date(startDateObj.getTime() + 90 * 60000);
		const ok = syncCalendarWithProvider(
			providerId,
			[
				{
					title: `${event.title} — ${classroom.name}`,
					start: startDateObj,
					end: Number.isNaN(endObj.getTime())
						? new Date(startDateObj.getTime() + 90 * 60000)
						: endObj,
					location: resolvedLocationDisplay,
					description: [
						`الفصل: ${classroom.name}`,
						resolvedTrackName ? `المسار: ${resolvedTrackName}` : null,
						resolvedInstructorName ? `المدرب: ${resolvedInstructorName}` : null,
						!isOnSite && resolvedLocationDisplay ? `الرابط: ${resolvedLocationDisplay}` : null,
						resolvedNotes ? `ملاحظات: ${resolvedNotes}` : null,
					]
						.filter(Boolean)
						.join("\n"),
				},
			],
			`sanad-${resolvedCode.replace(/[^a-zA-Z0-9_-]/g, "") || "session"}.ics`,
		);
		const label = EASY_CALENDAR_PROVIDERS.find((p) => p.id === providerId)?.name || providerId;
		if (ok) {
			toast.success(`تمت مزامنة الحصة مع ${label}`);
		}
	};

	const handlePrimaryAction = async () => {
		if (!isOnSite && resolvedMeetingUrl && /^(https?:\/\/|\/)/i.test(resolvedMeetingUrl)) {
			window.open(resolvedMeetingUrl, "_blank", "noopener,noreferrer");
			return;
		}
		if (resolvedStatus !== "COMPLETED") {
			await handleStatusChange("COMPLETED");
			return;
		}
		toast.success("تم إتمام هذه الجلسة بالفعل");
	};

	const counterText =
		eventsCount > 0
			? `${String(Math.max(1, currentIndex + 1)).padStart(2, "0")} من ${eventsCount}`
			: "01 من 01";

	return (
		<Sheet
			open={open}
			onOpenChange={onOpenChange}
		>
			<SheetContent
				side="left"
				showCloseButton={false}
				className="flex w-full sm:max-w-[540px]! md:max-w-[580px]! flex-col gap-0 p-0 rounded-2xl border border-border/80 bg-card shadow-2xl overflow-hidden"
				dir="rtl"
			>
				{event && (
					<>
						{/* ─── 1. الشريط العلوي (العنوان + التنقل بين الجلسات + زر الإغلاق) ─── */}
						<div className="flex items-center justify-between px-5 py-3.5 border-b border-border/70 bg-card shrink-0">
							<SheetTitle className="text-sm font-bold text-foreground m-0 flex items-center gap-2">
								<span>تفاصيل الجدولة</span>
							</SheetTitle>

							<div className="flex items-center gap-2">
								<div className="flex items-center gap-1">
									<button
										type="button"
										onClick={() => onNavigate("prev")}
										disabled={eventsCount <= 1}
										className="size-7 rounded-lg border border-border/70 bg-background hover:bg-muted/60 text-muted-foreground hover:text-foreground flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
										title="الجلسة السابقة"
									>
										<IconChevronRight className="size-3.5" />
									</button>
									<button
										type="button"
										onClick={() => onNavigate("next")}
										disabled={eventsCount <= 1}
										className="size-7 rounded-lg border border-border/70 bg-background hover:bg-muted/60 text-muted-foreground hover:text-foreground flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
										title="الجلسة التالية"
									>
										<IconChevronLeft className="size-3.5" />
									</button>
								</div>

								<span className="text-xs font-semibold text-muted-foreground tabular-nums px-1">
									{counterText}
								</span>

								<div className="h-4 w-px bg-border/80 mx-0.5" />

								<button
									type="button"
									onClick={() => onOpenChange(false)}
									className="size-7 rounded-lg hover:bg-muted/70 text-muted-foreground hover:text-foreground flex items-center justify-center cursor-pointer transition-colors"
									title="إغلاق"
								>
									<IconX className="size-4" />
								</button>
							</div>
						</div>

						{/* ─── 2. ملخص الموعد والحالة وأزرار الإجراء الرئيسية ─── */}
						<div className="px-5 py-4 border-b border-border/60 bg-background/40 shrink-0">
							<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
								{/* الطرف الأيمن: شارة اليوم + الوقت + الحالة + المعرف */}
								<div className="flex items-center gap-3 min-w-0">
									{/* بطاقة التاريخ المصغرة */}
									<div className="w-12 rounded-xl border border-border/80 bg-card overflow-hidden text-center shadow-2xs shrink-0">
										<div className="bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 text-[10px] font-bold py-0.5 border-b border-purple-200/60 dark:border-purple-800/50 truncate px-1">
											{shortWeekday}
										</div>
										<div className="py-1 text-base font-extrabold text-foreground leading-none tabular-nums">
											{dayOfMonth}
										</div>
									</div>

									{/* الوقت والحالة والمدة */}
									<div className="min-w-0 space-y-1">
										<div className="flex items-center gap-2 flex-wrap">
											<span className="text-sm sm:text-base font-bold text-foreground tabular-nums">
												{timeRangeText}
											</span>

											<DropdownMenu dir="rtl">
												<DropdownMenuTrigger asChild>
													<button
														type="button"
														disabled={isUpdating}
														className={cn(
															"inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border cursor-pointer transition-opacity hover:opacity-90",
															statusMeta.pillClass,
														)}
													>
														<span
															className={cn("size-1.5 rounded-full", statusMeta.dotClass)}
														/>
														<span>{statusMeta.label}</span>
													</button>
												</DropdownMenuTrigger>
												<DropdownMenuContent
													align="start"
													className="w-36 p-1"
												>
													{(["UPCOMING", "COMPLETED", "CANCELLED"] as const).map((stKey) => (
														<DropdownMenuItem
															key={stKey}
															onClick={() => handleStatusChange(stKey)}
															className="text-xs gap-2 cursor-pointer"
														>
															<span
																className={cn(
																	"size-2 rounded-full",
																	STATUS_META[stKey].dotClass,
																)}
															/>
															<span>{STATUS_META[stKey].label}</span>
														</DropdownMenuItem>
													))}
												</DropdownMenuContent>
											</DropdownMenu>
										</div>

										<div className="text-[11px] text-muted-foreground flex items-center gap-1.5 flex-wrap">
											<span>
												المعرف: <strong className="font-mono">{resolvedCode}</strong>
											</span>
											<span>·</span>
											<span>التوقيت المحلي GMT+3</span>
											<span>·</span>
											<span className="inline-flex items-center gap-1">
												<IconClock className="size-3 text-purple-600 dark:text-purple-400" />
												{durationText}
											</span>
										</div>
									</div>
								</div>

								{/* الطرف الأيسر: قائمة الإجراءات (...) وزر بدء الجلسة */}
								<div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
									<DropdownMenu dir="rtl">
										<DropdownMenuTrigger asChild>
											<button
												type="button"
												className="size-8.5 rounded-xl border border-border/80 bg-background hover:bg-muted/60 text-muted-foreground hover:text-foreground flex items-center justify-center cursor-pointer transition-colors"
												title="المزيد من الإجراءات"
											>
												<IconDots className="size-4" />
											</button>
										</DropdownMenuTrigger>
										<DropdownMenuContent
											align="end"
											className="w-48 p-1"
										>
											<DropdownMenuLabel className="text-[11px] text-muted-foreground">
												خيارات الجلسة
											</DropdownMenuLabel>
											<DropdownMenuSeparator />
											{onEditSession && isPersistedSession && (
												<DropdownMenuItem
													onClick={onEditSession}
													className="text-xs gap-2 cursor-pointer"
												>
													<IconEdit className="size-3.5 text-purple-600" />
													<span>تعديل موعد وبيانات الجلسة</span>
												</DropdownMenuItem>
											)}
											<DropdownMenuItem
												onClick={() => handleCopy(resolvedLocationDisplay, "الموقع / الرابط")}
												className="text-xs gap-2 cursor-pointer"
											>
												<IconCopy className="size-3.5 text-muted-foreground" />
												<span>نسخ الموقع / الرابط</span>
											</DropdownMenuItem>
											<DropdownMenuSeparator />
											<DropdownMenuLabel className="text-[10.5px] text-muted-foreground">
												إضافة ومزامنة التقويم
											</DropdownMenuLabel>
											{EASY_CALENDAR_PROVIDERS.map((prov) => (
												<DropdownMenuItem
													key={prov.id}
													onClick={() => handleSyncSessionToCalendar(prov.id)}
													className="text-xs gap-2 cursor-pointer"
												>
													<CalendarProviderLogo
														providerId={prov.id}
														className="size-4 shrink-0"
													/>
													<span>{prov.name}</span>
												</DropdownMenuItem>
											))}
											{resolvedStatus !== "COMPLETED" && (
												<DropdownMenuItem
													onClick={() => handleStatusChange("COMPLETED")}
													className="text-xs gap-2 cursor-pointer"
												>
													<IconCheck className="size-3.5 text-emerald-600" />
													<span>تحديد كمكتملة</span>
												</DropdownMenuItem>
											)}
											<DropdownMenuSeparator />
											<DropdownMenuItem
												onClick={() => setIsDeleteDialogOpen(true)}
												disabled={isDeleting || isDeletingTrack}
												className="text-xs gap-2 text-rose-600 focus:text-rose-600 focus:bg-rose-50 dark:focus:bg-rose-950/40 cursor-pointer"
											>
												<IconTrash className="size-3.5" />
												<span>حذف الجدولة / الموعد</span>
											</DropdownMenuItem>
										</DropdownMenuContent>
									</DropdownMenu>

									<Button
										type="button"
										size="sm"
										onClick={handlePrimaryAction}
										disabled={isUpdating}
										className="h-8.5 px-3 text-xs font-semibold rounded-xl bg-purple-600 hover:bg-purple-700 text-white cursor-pointer gap-1.5 shadow-2xs"
									>
										{!isOnSite && resolvedMeetingUrl ? (
											<>
												<IconPlayerPlay className="size-3.5" />
												<span>بدء الجلسة</span>
											</>
										) : resolvedStatus === "COMPLETED" ? (
											<>
												<IconCheck className="size-3.5" />
												<span>تمت الجلسة</span>
											</>
										) : (
											<>
												<IconCheck className="size-3.5" />
												<span>تحديد كمكتملة</span>
											</>
										)}
									</Button>
								</div>
							</div>
						</div>

						{/* ─── 3. شريط التبويبات ─── */}
						<div className="px-5 border-b border-border/70 bg-card flex items-center gap-5 overflow-x-auto shrink-0">
							{(
								[
									{ id: "details", label: "معلومات التفاصيل" },
									{ id: "recording", label: "الموقع وتسجيل الحصة" },
									{ id: "notes", label: "ملاحظات المدرب" },
									{
										id: "students",
										label: `الطلاب والحضور (${attendanceStudents.length})`,
									},
								] as const
							).map((tab) => {
								const isActive = activeTab === tab.id;
								return (
									<button
										key={tab.id}
										type="button"
										onClick={() => setActiveTab(tab.id)}
										className={cn(
											"py-2.5 text-xs whitespace-nowrap border-b-2 transition-colors cursor-pointer -mb-px",
											isActive
												? "border-purple-600 text-purple-600 dark:text-purple-400 font-bold"
												: "border-transparent text-muted-foreground hover:text-foreground font-medium",
										)}
									>
										{tab.label}
									</button>
								);
							})}
						</div>

						{/* ─── 4. المحتوى التفصيلي القابل للتمرير ─── */}
						<div className="flex-1 overflow-y-auto px-5 py-4 space-y-5 bg-card">
							{activeTab === "details" && (
								<>
									{/* القسم الأول: الفصل والمسار التعليمي */}
									<div className="space-y-2.5">
										<div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
											<IconSchool className="size-4 text-purple-600 dark:text-purple-400" />
											<span>الفصل والمسار التعليمي</span>
										</div>

										<div className="rounded-xl border border-border/80 bg-background/60 p-3.5 space-y-3">
											{/* بيانات الفصل والمدرب */}
											<div className="flex items-center gap-3 min-w-0">
												<div className="size-11 rounded-full bg-purple-100 dark:bg-purple-950/60 border border-purple-200/80 dark:border-purple-800/60 text-purple-700 dark:text-purple-300 font-bold text-sm flex items-center justify-center shrink-0">
													{initialsOf(classroom.name || "فصل")}
												</div>

												<div className="min-w-0 flex-1 space-y-1">
													<div className="flex items-center gap-2 flex-wrap">
														<span className="text-sm font-bold text-foreground truncate">
															{classroom.name}
														</span>
														<Badge
															variant="secondary"
															className="text-[10px] h-5 px-2 bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300 border border-purple-200/70 dark:border-purple-800/50 font-medium"
														>
															{LEARNING_MODE_LABELS[classroom.learningMode] || "تفاعلي"}
														</Badge>
													</div>

													<div className="flex items-center gap-1.5 flex-wrap text-[11px]">
														<span className="text-muted-foreground">
															كود الفصل:{" "}
															<strong className="font-mono text-foreground">
																{classroom.code || classroom.id.slice(0, 6)}
															</strong>
														</span>

														{classroom.academicStage && (
															<span className="px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border border-sky-200/70 dark:border-sky-800/50 text-[10.5px] font-medium">
																{getSafeText(classroom.academicStage)}
															</span>
														)}

														{resolvedInstructorEmail && (
															<span className="px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border border-sky-200/70 dark:border-sky-800/50 text-[10.5px] font-mono">
																{resolvedInstructorEmail}
															</span>
														)}

														{resolvedInstructorPhone && (
															<span
																className="px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border border-sky-200/70 dark:border-sky-800/50 text-[10.5px] font-mono"
																dir="ltr"
															>
																{resolvedInstructorPhone}
															</span>
														)}
													</div>
												</div>
											</div>

											{/* بطاقة الحصة والمسار بشريط جانبي بنفسجي */}
											<div className="rounded-xl border border-border/80 border-r-[3px] border-r-purple-600 bg-card p-3 space-y-1.5 shadow-2xs">
												<div className="flex items-center justify-between gap-2 flex-wrap">
													<div className="text-xs sm:text-[13px] font-bold text-foreground">
														{event.title}
													</div>
													{resolvedTrackName && resolvedTrackName !== event.title && (
														<span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200/70 dark:border-purple-800/50">
															{resolvedTrackName}
														</span>
													)}
												</div>

												<div className="text-[11px] text-muted-foreground flex items-center gap-2 flex-wrap">
													<span>
														الحصة{" "}
														<strong className="font-mono text-foreground">
															#{resolvedSessionNumber}
														</strong>
													</span>
													<span>·</span>
													<span className="inline-flex items-center gap-1">
														<IconCalendarEvent className="size-3 text-purple-600 dark:text-purple-400" />
														<span>التصنيف:</span>
														<strong className="text-foreground">{resolvedCategory}</strong>
													</span>
													<span>·</span>
													<span>التاريخ: {fullArabicDate}</span>
												</div>
											</div>
										</div>
									</div>

									{/* القسم الثاني: معلومات الجلسة */}
									<div className="space-y-3 pt-1 border-t border-border/60">
										<div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
											<IconInfoCircle className="size-4 text-purple-600 dark:text-purple-400" />
											<span>معلومات الجلسة</span>
										</div>

										<div className="space-y-3.5 text-xs">
											{/* 1. المشاركون (المدرب + الطلاب المعينون) */}
											<div className="flex items-start gap-3">
												<div className="w-28 shrink-0 flex items-center gap-1.5 text-muted-foreground pt-0.5">
													<IconUsers className="size-3.5 shrink-0" />
													<span>المشاركون</span>
												</div>

												<div className="flex-1 min-w-0 space-y-2">
													{resolvedInstructorName ? (
														<div className="flex items-center gap-2">
															<div className="size-5.5 rounded-full bg-purple-600 text-white text-[9px] font-bold flex items-center justify-center shrink-0">
																{initialsOf(resolvedInstructorName)}
															</div>
															<span className="font-semibold text-foreground">
																{resolvedInstructorName}
															</span>
															<span className="text-[11px] text-muted-foreground">
																{resolvedInstructorRole}
															</span>
														</div>
													) : (
														<div className="text-[11px] text-muted-foreground">
															لم يتم تعيين مدرب محدد لهذه الجلسة
														</div>
													)}

													{enrolledSessionStudents.map((st, idx) => (
														<div
															key={st.id || idx}
															className="flex items-center justify-between gap-2 group"
														>
															<div className="flex items-center gap-2 min-w-0">
																<div
																	className={cn(
																		"size-5.5 rounded-full text-[9px] font-bold flex items-center justify-center shrink-0",
																		AVATAR_BG_COLORS[(idx + 1) % AVATAR_BG_COLORS.length],
																	)}
																>
																	{initialsOf(st.name)}
																</div>
																<span className="font-semibold text-foreground truncate">
																	{st.name}
																</span>
																<span className="text-[11px] text-muted-foreground shrink-0">
																	طالب
																</span>
															</div>
															{isPersistedSession && onUpdateSession && (
																<button
																	type="button"
																	onClick={() => handleRemoveStudentParticipant(st.id)}
																	disabled={isUpdating}
																	className="text-rose-500 hover:text-rose-700 p-0.5 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer shrink-0 transition-colors"
																	title={`إزالة ${st.name} من الجلسة`}
																>
																	<IconX className="size-3.5" />
																</button>
															)}
														</div>
													))}

													{/* زر + إضافة مشارك */}
													{isPersistedSession && onUpdateSession && (
														<DropdownMenu dir="rtl">
															<DropdownMenuTrigger asChild>
																<button
																	type="button"
																	disabled={isUpdating}
																	className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 cursor-pointer pt-0.5"
																>
																	<IconPlus className="size-3.5" />
																	<span>إضافة مشارك</span>
																</button>
															</DropdownMenuTrigger>
															<DropdownMenuContent
																align="start"
																className="w-60 max-h-56 overflow-y-auto p-1"
															>
																<DropdownMenuLabel className="text-[11px] text-muted-foreground">
																	طلاب الفصل المسجلون
																</DropdownMenuLabel>
																<DropdownMenuSeparator />
																{addableClassroomStudents.length === 0 ? (
																	<div className="px-2 py-2.5 text-[11px] text-center text-muted-foreground">
																		{classroom.students?.length
																			? "جميع طلاب الفصل مضافون لهذه الجلسة"
																			: "لا يوجد طلاب مسجلون في الفصل بعد"}
																	</div>
																) : (
																	addableClassroomStudents.map((cs) => (
																		<DropdownMenuItem
																			key={cs.id}
																			onClick={() => handleAddStudentParticipant(cs.id)}
																			className="text-xs gap-2 cursor-pointer"
																		>
																			<IconPlus className="size-3 text-purple-600 shrink-0" />
																			<span className="truncate">{cs.name}</span>
																			{cs.code && (
																				<span className="text-[10px] font-mono text-muted-foreground mr-auto">
																					#{cs.code}
																				</span>
																			)}
																		</DropdownMenuItem>
																	))
																)}
															</DropdownMenuContent>
														</DropdownMenu>
													)}
												</div>
											</div>

											{/* 2. الموقع / الرابط */}
											<div className="flex items-start gap-3">
												<div className="w-28 shrink-0 flex items-center gap-1.5 text-muted-foreground pt-0.5">
													<IconMapPin className="size-3.5 shrink-0" />
													<span>الموقع</span>
												</div>

												<div className="flex-1 min-w-0 space-y-1.5">
													{isEditingLocation ? (
														<div className="flex items-center gap-1.5">
															<Input
																value={locationDraft}
																onChange={(e) => setLocationDraft(e.target.value)}
																dir={isOnSite ? "rtl" : "ltr"}
																className="h-7.5 text-xs"
																placeholder={isOnSite ? "اسم القاعة..." : "https://..."}
															/>
															<Button
																type="button"
																size="sm"
																onClick={handleSaveLocation}
																disabled={isUpdating}
																className="h-7.5 px-2.5 text-[11px] bg-purple-600 hover:bg-purple-700 text-white cursor-pointer"
															>
																حفظ
															</Button>
															<Button
																type="button"
																size="sm"
																variant="ghost"
																onClick={() => {
																	setLocationDraft(resolvedLocationDisplay);
																	setIsEditingLocation(false);
																}}
																className="h-7.5 px-2 text-[11px] cursor-pointer"
															>
																إلغاء
															</Button>
														</div>
													) : (
														<div className="flex items-center gap-2 flex-wrap">
															{!isOnSite && /^https?:\/\//i.test(resolvedLocationDisplay) ? (
																<a
																	href={resolvedLocationDisplay}
																	target="_blank"
																	rel="noopener noreferrer"
																	dir="ltr"
																	className="inline-flex items-center gap-1 text-purple-600 dark:text-purple-400 hover:underline font-mono text-[11.5px] truncate max-w-[260px]"
																>
																	<IconExternalLink className="size-3.5 shrink-0" />
																	<span className="truncate">{resolvedLocationDisplay}</span>
																</a>
															) : (
																<span className="font-semibold text-foreground">
																	{resolvedLocationDisplay}
																</span>
															)}

															<button
																type="button"
																onClick={() => handleCopy(resolvedLocationDisplay, "الموقع")}
																className="text-muted-foreground hover:text-purple-600 dark:hover:text-purple-400 cursor-pointer"
																title="نسخ"
															>
																<IconCopy className="size-3.5" />
															</button>

															{isPersistedSession && onUpdateSession && (
																<button
																	type="button"
																	onClick={() => setIsEditingLocation(true)}
																	className="text-[11px] font-medium text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
																>
																	تعديل
																</button>
															)}
														</div>
													)}
												</div>
											</div>

											{/* 3. الملاحظات */}
											<div className="flex items-start gap-3">
												<div className="w-28 shrink-0 flex items-center gap-1.5 text-muted-foreground pt-0.5">
													<IconNotes className="size-3.5 shrink-0" />
													<span>الملاحظات</span>
												</div>

												<div className="flex-1 min-w-0 space-y-2">
													{isEditingNote ? (
														<div className="space-y-2">
															<Textarea
																value={noteDraft}
																onChange={(e) => setNoteDraft(e.target.value)}
																rows={3}
																className="text-xs resize-none"
																placeholder="أضف ملاحظة وتوجيهات للجلسة..."
															/>
															<div className="flex items-center gap-1.5">
																<Button
																	type="button"
																	size="sm"
																	onClick={handleSaveNote}
																	disabled={isUpdating}
																	className="h-7 px-3 text-[11px] bg-purple-600 hover:bg-purple-700 text-white cursor-pointer"
																>
																	حفظ الملاحظة
																</Button>
																<Button
																	type="button"
																	size="sm"
																	variant="outline"
																	onClick={() => {
																		setNoteDraft(resolvedNotes);
																		setIsEditingNote(false);
																	}}
																	className="h-7 px-3 text-[11px] cursor-pointer"
																>
																	إلغاء
																</Button>
															</div>
														</div>
													) : (
														<>
															<p className="text-xs leading-relaxed text-foreground/90">
																{resolvedNotes || "لا توجد ملاحظات مسجلة لهذه الجلسة بعد."}
															</p>
															<button
																type="button"
																onClick={() => setIsEditingNote(true)}
																className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
															>
																<IconEdit className="size-3.5" />
																<span>تعديل الملاحظة</span>
															</button>
														</>
													)}
												</div>
											</div>
										</div>
									</div>
								</>
							)}

							{activeTab === "recording" && (
								<div className="space-y-4">
									<div className="rounded-xl border border-border/80 bg-background/60 p-4 space-y-3">
										<div className="flex items-center gap-2 text-xs font-bold text-foreground">
											<IconVideo className="size-4 text-purple-600 dark:text-purple-400" />
											<span>تفاصيل البث ومقر انعقاد الجلسة</span>
										</div>

										<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
											<div className="rounded-lg border border-border/70 bg-card p-3 space-y-1">
												<div className="text-[11px] text-muted-foreground">نوع الانعقاد</div>
												<div className="font-semibold text-foreground">
													{isOnSite
														? "حضوري داخل المركز"
														: resolvedLocationMode === "third_party"
															? "رابط اجتماع خارجي"
															: "بث مباشر عبر تطبيق الويب"}
												</div>
											</div>

											<div className="rounded-lg border border-border/70 bg-card p-3 space-y-1">
												<div className="text-[11px] text-muted-foreground">
													الإشعار والتكرار
												</div>
												<div className="flex items-center gap-3 font-medium">
													<span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
														<IconBrandWhatsapp className="size-3.5" />
														{session?.whatsappNotify !== false ? "واتساب مفعّل" : "بدون واتساب"}
													</span>
													{session?.isRecurring && (
														<span className="inline-flex items-center gap-1 text-purple-700 dark:text-purple-300">
															<IconRepeat className="size-3.5" />
															متكرر
														</span>
													)}
												</div>
											</div>
										</div>

										<div className="rounded-lg border border-border/70 bg-card p-3 space-y-2">
											<div className="flex items-center justify-between text-xs">
												<span className="font-semibold text-foreground inline-flex items-center gap-1.5">
													<IconLink className="size-3.5 text-purple-600 dark:text-purple-400" />
													<span>{isOnSite ? "اسم القاعة" : "رابط الجلسة / التسجيل"}</span>
												</span>
												<button
													type="button"
													onClick={() => handleCopy(resolvedLocationDisplay, "الموقع")}
													className="text-[11px] font-medium text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
												>
													نسخ
												</button>
											</div>
											<div className="flex items-center gap-2">
												<Input
													value={locationDraft}
													onChange={(e) => setLocationDraft(e.target.value)}
													dir={isOnSite ? "rtl" : "ltr"}
													className="h-8 text-xs"
												/>
												{isPersistedSession && onUpdateSession && (
													<Button
														type="button"
														size="sm"
														onClick={handleSaveLocation}
														disabled={isUpdating}
														className="h-8 px-3 text-xs bg-purple-600 hover:bg-purple-700 text-white cursor-pointer"
													>
														حفظ
													</Button>
												)}
											</div>
										</div>
									</div>
								</div>
							)}

							{activeTab === "notes" && (
								<div className="space-y-3">
									<div className="flex items-center justify-between">
										<div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
											<IconNotes className="size-4 text-purple-600 dark:text-purple-400" />
											<span>ملاحظات وتوصيات المدرب حول الجلسة</span>
										</div>
									</div>

									<Textarea
										value={noteDraft}
										onChange={(e) => setNoteDraft(e.target.value)}
										rows={6}
										placeholder="سجّل أهم النقاط التقييمية، التمارين المطلوبة، أو ملاحظات سير الجلسة..."
										className="text-xs leading-relaxed"
									/>

									<div className="flex items-center justify-end gap-2">
										<Button
											type="button"
											variant="outline"
											size="sm"
											onClick={() => setNoteDraft(resolvedNotes)}
											className="h-8 px-3 text-xs cursor-pointer"
										>
											تراجع
										</Button>
										<Button
											type="button"
											size="sm"
											onClick={handleSaveNote}
											disabled={isUpdating}
											className="h-8 px-4 text-xs font-semibold bg-purple-600 hover:bg-purple-700 text-white cursor-pointer"
										>
											حفظ الملاحظات
										</Button>
									</div>
								</div>
							)}

							{activeTab === "students" && (
								<div className="space-y-3">
									{/* ترويسة تسجيل الحضور مطابقة للتصميم */}
									<div className="flex items-center justify-between gap-2 pb-1">
										<h3 className="text-sm font-bold text-foreground">تسجيل الحضور</h3>

										<div className="flex items-center gap-2.5">
											<span className="text-xs font-medium text-muted-foreground tabular-nums">
												{markedAttendanceCount} / {attendanceStudents.length} مسجل
											</span>

											{isPersistedSession &&
												onUpdateSession &&
												addableClassroomStudents.length > 0 && (
													<DropdownMenu dir="rtl">
														<DropdownMenuTrigger asChild>
															<Button
																type="button"
																size="sm"
																variant="outline"
																disabled={isUpdating}
																className="h-7 px-2 text-[11px] gap-1 text-purple-600 border-purple-200 dark:border-purple-800 hover:bg-purple-50 dark:hover:bg-purple-950/40 cursor-pointer rounded-lg"
															>
																<IconPlus className="size-3.5" />
																<span>إضافة طالب</span>
															</Button>
														</DropdownMenuTrigger>
														<DropdownMenuContent
															align="end"
															className="w-60 max-h-56 overflow-y-auto p-1"
														>
															{addableClassroomStudents.map((cs) => (
																<DropdownMenuItem
																	key={cs.id}
																	onClick={() => handleAddStudentParticipant(cs.id)}
																	className="text-xs gap-2 cursor-pointer"
																>
																	<IconPlus className="size-3 text-purple-600 shrink-0" />
																	<span className="truncate">{cs.name}</span>
																</DropdownMenuItem>
															))}
														</DropdownMenuContent>
													</DropdownMenu>
												)}
										</div>
									</div>

									{attendanceStudents.length === 0 ? (
										<div className="rounded-xl border border-dashed border-border/80 bg-muted/20 p-6 text-center space-y-1.5">
											<p className="text-xs font-semibold text-foreground">
												لا يوجد طلاب مسجلون في هذا الفصل أو الجلسة بعد
											</p>
											<p className="text-[11px] text-muted-foreground">
												أضف طلاباً للفصل أو الجدولة لتسجيل حضورهم هنا.
											</p>
										</div>
									) : (
										<div className="divide-y divide-border/60 border-t border-border/60">
											{attendanceStudents.map((st, idx) => {
												const currentStatus =
													optimisticStatuses[st.id] ?? st.status ?? "ENROLLED";
												const attendanceOptions: Array<{
													value: "PRESENT" | "LATE" | "ABSENT" | "EXCUSED";
													label: string;
													activeClass: string;
												}> = [
													{
														value: "PRESENT",
														label: "حاضر",
														activeClass:
															"border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-700 font-semibold",
													},
													{
														value: "LATE",
														label: "متأخر",
														activeClass:
															"border-amber-500 bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-700 font-semibold",
													},
													{
														value: "ABSENT",
														label: "غائب",
														activeClass:
															"border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-700 font-semibold",
													},
													{
														value: "EXCUSED",
														label: "بعذر",
														activeClass:
															"border-purple-500 bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-700 font-semibold",
													},
												];

												return (
													<div
														key={st.id || idx}
														className="flex items-center justify-between gap-3 py-3 text-xs"
													>
														{/* الطرف الأيمن: أفاتار بنفسجي ناعم + اسم الطالب */}
														<div className="flex items-center gap-3 min-w-0">
															<div className="size-9 rounded-full bg-purple-100/90 dark:bg-purple-950/60 text-purple-600 dark:text-purple-300 text-xs font-bold flex items-center justify-center shrink-0">
																{initialsOf(st.name)}
															</div>
															<span className="font-bold text-foreground text-xs sm:text-[13px] truncate">
																{st.name}
															</span>
														</div>

														{/* الطرف الأيسر: أزرار الحضور الأربعة */}
														<div className="flex items-center gap-1.5 shrink-0">
															{attendanceOptions.map((opt) => {
																const isSelected = currentStatus === opt.value;
																return (
																	<button
																		key={opt.value}
																		type="button"
																		onClick={() => handleToggleAttendance(st.id, opt.value)}
																		className={cn(
																			"h-7 px-2.5 rounded-lg border text-[11px] transition-colors cursor-pointer whitespace-nowrap",
																			isSelected
																				? opt.activeClass
																				: "border-border/80 bg-background hover:bg-muted/50 text-muted-foreground hover:text-foreground font-medium",
																		)}
																	>
																		{opt.label}
																	</button>
																);
															})}
														</div>
													</div>
												);
											})}
										</div>
									)}
								</div>
							)}
						</div>
					</>
				)}
			</SheetContent>

			{/* ─── نافذة تأكيد حذف الجلسة أو كامل حصص المسار ─── */}
			<Dialog
				open={isDeleteDialogOpen}
				onOpenChange={setIsDeleteDialogOpen}
			>
				<DialogContent
					showCloseButton={false}
					className="!w-[calc(100%-2rem)] sm:!max-w-[520px] p-0 gap-0 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xl"
					dir="rtl"
				>
					{/* ترويسة الحوار */}
					<div className="flex items-start justify-between gap-3 px-6 pt-5 pb-4">
						<div className="flex items-start gap-3 min-w-0 flex-1 text-right">
							<div className="size-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200/80 dark:border-rose-800/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
								<IconTrash className="size-4.5" />
							</div>
							<div className="min-w-0 flex-1 space-y-1">
								<DialogTitle className="text-base font-bold text-foreground leading-snug">
									تأكيد حذف الجدولة
								</DialogTitle>
								<DialogDescription className="text-xs text-muted-foreground leading-relaxed">
									هل أنت متأكد من حذف{" "}
									<strong className="text-foreground">«{event?.title}»</strong>؟
									<span className="mt-1 flex items-center gap-1.5 flex-wrap text-[11px] text-muted-foreground">
										<span>{fullArabicDate}</span>
										<span>·</span>
										<span
											dir="ltr"
											className="inline-block font-medium tabular-nums"
										>
											{timeRangeText}
										</span>
									</span>
								</DialogDescription>
							</div>
						</div>

						<button
							type="button"
							onClick={() => setIsDeleteDialogOpen(false)}
							className="size-8 rounded-lg hover:bg-muted/70 text-muted-foreground hover:text-foreground flex items-center justify-center cursor-pointer shrink-0 transition-colors"
							title="إغلاق"
						>
							<IconX className="size-4" />
						</button>
					</div>

					{/* تنبيه الحصص المتعددة للمسار */}
					{resolvedTrackId && sameTrackSessionsCount > 1 && onDeleteTrackSessions && (
						<div className="px-6 pb-5">
							<div className="rounded-xl border border-amber-200/90 dark:border-amber-800/50 bg-amber-50/70 dark:bg-amber-950/30 px-4 py-3 text-xs text-amber-900 dark:text-amber-200 leading-relaxed text-right">
								هذا الموعد جزء من جدول المسار{" "}
								<strong>«{resolvedTrackName || event?.title}»</strong> الذي يحتوي على{" "}
								<strong>{sameTrackSessionsCount} حصص</strong> مجدولة في هذا الفصل. يمكنك حذف
								هذه الحصة فقط أو حذف جميع حصص المسار دفعة واحدة.
							</div>
						</div>
					)}

					{/* تذييل الأزرار */}
					<div className="px-6 py-3.5 bg-muted/40 border-t border-border/60 flex flex-wrap items-center justify-end gap-2">
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={() => setIsDeleteDialogOpen(false)}
							className="h-9 px-4 text-xs font-medium rounded-xl cursor-pointer"
						>
							إلغاء
						</Button>

						{resolvedTrackId && sameTrackSessionsCount > 1 && onDeleteTrackSessions && (
							<Button
								type="button"
								variant="outline"
								size="sm"
								disabled={isDeleting || isDeletingTrack}
								onClick={async () => {
									await onDeleteTrackSessions(resolvedTrackId);
									setIsDeleteDialogOpen(false);
								}}
								className="h-9 px-3.5 text-xs font-semibold rounded-xl border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer whitespace-nowrap"
							>
								{isDeletingTrack
									? "جاري حذف المسار..."
									: `حذف كل حصص المسار (${sameTrackSessionsCount})`}
							</Button>
						)}

						<Button
							type="button"
							size="sm"
							disabled={isDeleting || isDeletingTrack}
							onClick={async () => {
								if (!event) return;
								await onDeleteSession(event.id);
								setIsDeleteDialogOpen(false);
							}}
							className="h-9 px-4 text-xs font-semibold rounded-xl bg-rose-600 hover:bg-rose-700 text-white border-0 cursor-pointer whitespace-nowrap shadow-2xs disabled:opacity-60"
						>
							{isDeleting
								? "جاري الحذف..."
								: resolvedTrackId && sameTrackSessionsCount > 1
									? "حذف هذه الحصة فقط"
									: "تأكيد الحذف"}
						</Button>
					</div>
				</DialogContent>
			</Dialog>
		</Sheet>
	);
}
