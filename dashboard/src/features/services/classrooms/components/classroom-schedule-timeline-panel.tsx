import {
	IconAward,
	IconCheck,
	IconChevronLeft,
	IconClock,
	IconInfoCircle,
	IconMapPin,
	IconNotes,
	IconSchool,
	IconUser,
	IconUsers,
} from "@tabler/icons-react";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import type { TrackRow } from "@/features/services/training/components/tracks-view";
import { cn } from "@/lib/utils";
import {
	buildCurriculumSchedule,
	type CurriculumCourseMeta,
	getTrackCurriculum,
	loadTrackCourseDetails,
} from "./classroom-schedule-curriculum";

export interface TimelineSessionItem {
	id: string;
	sessionNumber: number;
	courseTitle: string;
	courseLevel: string;
	courseDuration: string;
	isElective?: boolean;
	title: string;
	code: string;
	date: string;
	monthAr: string;
	monthEn: string;
	day: string;
	dayNameAr: string;
	time: string;
	durationText: string;
	instructor: string;
	location: string;
	status: "upcoming" | "done" | "in_progress";
	curriculumItemId: string;
}

export interface ClassroomScheduleTimelinePanelProps {
	track: TrackRow | null;
	startTime: string;
	endTime: string;
	activeTrainerName: string;
	activeTrainerRole?: string;
	studyDays: Array<{
		date: Date | string;
		dayNumber?: number;
		dayName?: string;
		dayNameAr?: string;
		name?: string;
		isoDate: string;
	}>;
	selectedDayIndices: number[];
	startDate: Date;
	teachingLocation?: "web_app" | "third_party" | "on_site";
	meetingUrl?: string;
	roomName?: string;
	notes?: string;
	assignedStudentsCount?: number;
	classroomName?: string;
	onClose?: () => void;
}

export function ClassroomScheduleTimelinePanel({
	track,
	startTime,
	endTime,
	activeTrainerName,
	activeTrainerRole,
	studyDays,
	selectedDayIndices,
	startDate,
	teachingLocation = "web_app",
	meetingUrl = "https://meet.sanad-academy.com/session/SA-20261023-001",
	roomName = "معمل الحاسب 1",
	notes,
	assignedStudentsCount = 3,
	classroomName,
	onClose,
}: ClassroomScheduleTimelinePanelProps) {
	const trackName = track?.name || "حصة تدريبية عامة";
	const trackCategory = track?.category || "عام";
	const [courseDetailsByItemId, setCourseDetailsByItemId] = useState<
		Record<string, CurriculumCourseMeta>
	>({});
	useEffect(() => {
		let active = true;
		void loadTrackCourseDetails(track).then((details) => {
			if (active) setCourseDetailsByItemId(details);
		});
		return () => {
			active = false;
		};
	}, [track]);

	// 1. حساب مدة الجلسة الواحدة بالساعات والدقائق ديناميكياً
	const sessionDurationInfo = useMemo(() => {
		const [sh, sm] = startTime.split(":").map(Number);
		const [eh, em] = endTime.split(":").map(Number);
		let diffMinutes = eh * 60 + em - (sh * 60 + sm);
		if (diffMinutes <= 0) diffMinutes += 24 * 60; // في حال تجاوز منتصف الليل

		const hours = Math.floor(diffMinutes / 60);
		const minutes = diffMinutes % 60;

		let text = "";
		if (hours > 0 && minutes > 0) {
			text = `${hours} ساعة و ${minutes} دقيقة`;
		} else if (hours > 0) {
			text = `${hours} ${hours === 1 ? "ساعة" : "ساعات"}`;
		} else {
			text = `${minutes} دقيقة`;
		}

		return {
			diffMinutes,
			hoursFloat: diffMinutes / 60,
			text,
		};
	}, [startTime, endTime]);

	// 2. استخراج خطة ودورات المسار التعليمي الحقيقية
	const curriculumModules = useMemo(
		() => getTrackCurriculum(track, courseDetailsByItemId),
		[track, courseDetailsByItemId],
	);

	// 4. توليد الجلسات المجدولة وربطها بأيام الدراسة والفواصل الزمنية والمدة المحددة للمسار
	const curriculumSchedule = useMemo(
		() =>
			buildCurriculumSchedule({
				track,
				startDate,
				weekBaseDate:
					studyDays[0]?.date instanceof Date
						? studyDays[0].date
						: new Date(studyDays[0]?.isoDate || startDate),
				selectedDayIndices,
				courseDetailsByItemId,
			}),
		[track, startDate, studyDays, selectedDayIndices, courseDetailsByItemId],
	);

	// 3. حساب إجمالي ساعات الأسبوع وتاريخ النهاية الفعلي بناءً على توزيع الحصص والمدة والفواصل
	const schedulePlanSummary = useMemo(() => {
		const daysCount = selectedDayIndices.length > 0 ? selectedDayIndices.length : 1;
		const weeklyHours = daysCount * sessionDurationInfo.hoursFloat;

		let totalWeeksNeeded = curriculumModules.reduce(
			(sum, item) =>
				sum + Math.max(item.durationWeeks, Math.ceil(item.lessonsCount / daysCount)),
			0,
		);
		if (curriculumSchedule.length >= 2) {
			const first = curriculumSchedule[0].date;
			const last = curriculumSchedule[curriculumSchedule.length - 1].date;
			const spanDays = Math.max(
				1,
				Math.round((last.getTime() - first.getTime()) / (1000 * 60 * 60 * 24)) + 1,
			);
			totalWeeksNeeded = Math.max(totalWeeksNeeded, Math.ceil(spanDays / 7));
		}

		const endDateObj = curriculumSchedule[curriculumSchedule.length - 1]?.date;
		const endDateLabel = endDateObj
			? `${endDateObj.getDate()} ${endDateObj.toLocaleDateString("ar-EG", { month: "long", year: "numeric" })}`
			: null;

		const totalIntervalDays = curriculumSchedule.reduce(
			(sum, s) => sum + (s.gapDaysApplied ?? 0),
			0,
		);

		// تحديد أيام الدراسة بالاسم العربي
		const activeDayNames =
			selectedDayIndices.length > 0
				? selectedDayIndices
						.map((idx) => studyDays[idx]?.dayNameAr)
						.filter(Boolean)
						.join("، ")
				: "حسب التحديد";

		return {
			daysCount,
			weeklyHours: Number(weeklyHours.toFixed(1)),
			totalWeeksNeeded,
			endDateLabel,
			totalIntervalDays,
			activeDayNames,
		};
	}, [
		selectedDayIndices,
		sessionDurationInfo.hoursFloat,
		curriculumModules,
		curriculumSchedule,
		studyDays,
	]);

	const moduleCards = useMemo(
		() =>
			curriculumModules.map((item) => ({
				id: item.id,
				title: item.title,
				level: item.stage,
				durationLabel: item.durationWeeks
					? `${item.durationWeeks} أسابيع`
					: item.durationHours
						? `${item.durationHours} ساعة`
						: "المدة غير محددة",
				sessionsCount: item.lessonsCount,
				type: item.type === "COURSE" ? ("mandatory" as const) : ("capstone" as const),
				typeLabel: item.type === "COURSE" ? "دورة" : item.type === "QUIZ" ? "اختبار" : "صفحة",
				badgeVariant: item.type === "COURSE" ? ("secondary" as const) : ("outline" as const),
			})),
		[curriculumModules],
	);

	const scheduledSessions = useMemo<TimelineSessionItem[]>(() => {
		const locationLabel =
			teachingLocation === "web_app"
				? "مكالمة عبر تطبيق الويب"
				: teachingLocation === "on_site"
					? `داخل الموقع (${roomName})`
					: "مكالمة عبر طرف ثالث";
		return curriculumSchedule.map(({ item, lessonNumber, date }, index) => {
			const day = String(date.getDate()).padStart(2, "0");
			const monthAr = date.toLocaleDateString("ar-EG", { month: "long" });
			const dayNameAr = date.toLocaleDateString("ar-EG", { weekday: "short" });
			const title =
				item.type === "COURSE"
					? `${item.title} — ${item.lessonTitles[lessonNumber - 1] || `الدرس ${lessonNumber}`}`
					: item.title;
			return {
				id: `session-${item.id}-${lessonNumber}`,
				sessionNumber: index + 1,
				courseTitle: item.title,
				courseLevel: item.stage,
				courseDuration: item.durationWeeks
					? `${item.durationWeeks} أسبوع`
					: `${item.durationHours} ساعة`,
				isElective: item.type !== "COURSE",
				title,
				code: `#${String(index + 1).padStart(6, "0")}`,
				date: `${dayNameAr} ${day} ${monthAr}`,
				monthAr,
				monthEn: date.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
				day,
				dayNameAr,
				time: `${startTime} - ${endTime}`,
				durationText: sessionDurationInfo.text,
				instructor: activeTrainerName,
				location: locationLabel,
				status: "upcoming" as const,
				curriculumItemId: item.id,
			};
		});
	}, [
		curriculumSchedule,
		teachingLocation,
		roomName,
		startTime,
		endTime,
		sessionDurationInfo.text,
		activeTrainerName,
	]);
	return (
		<div className="w-full lg:w-[350px] xl:w-[365px] shrink-0 flex flex-col rounded-2xl border border-border/80 bg-card/95 shadow-lg overflow-hidden text-right select-none animate-in fade-in-0 slide-in-from-left-4 duration-200">
			{/* ─── 1. ترويسة اللوحة الجانبية لمحتوى وخطة المسار ─── */}
			<div className="flex items-center justify-between px-4 py-3 border-b border-border/60 bg-muted/20 shrink-0">
				<div className="flex items-center gap-2 min-w-0">
					<div className="size-7 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-800 flex items-center justify-center shrink-0">
						<IconSchool className="size-4" />
					</div>
					<div className="min-w-0">
						<div className="text-xs font-bold text-foreground truncate">
							الخطة ومحتوى المسار
						</div>
						<div className="text-[10px] text-muted-foreground truncate">
							{classroomName ? `فصل: ${classroomName}` : `مسار: ${trackName}`}
						</div>
					</div>
				</div>

				{onClose && (
					<button
						type="button"
						onClick={onClose}
						className="size-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer"
						title="طي لوحة المسار"
					>
						<IconChevronLeft className="size-4 rtl:rotate-180" />
						<span className="sr-only">طي</span>
					</button>
				)}
			</div>

			{/* ─── 2. محتوى الخط الزمني والتقسيم القابل للتمرير ─── */}
			<div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[72vh]">
				{/* بطاقة تعريف وتفاصيل المسار التعليمي المختار */}
				<div className="rounded-xl border border-border/80 bg-background/70 p-3 space-y-2.5 shadow-2xs">
					<div className="flex items-center justify-between gap-2">
						<div className="flex items-center gap-2 min-w-0">
							<div className="size-6 rounded-md bg-purple-600 text-white font-mono font-bold text-[10px] flex items-center justify-center shrink-0">
								&gt;_
							</div>
							<span className="text-xs font-bold text-foreground truncate">{trackName}</span>
						</div>
						<Badge
							variant="secondary"
							className="text-[9px] px-2 py-0.5 rounded-full font-semibold uppercase shrink-0 bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800"
						>
							{trackCategory}
						</Badge>
					</div>

					{/* إحصائيات مدة وتوزيع المسار */}
					<div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-border/60 text-center">
						<div className="p-1.5 rounded-lg bg-muted/40 border border-border/50">
							<div className="text-[9px] text-muted-foreground">إجمالي المسار</div>
							<div className="text-[11px] font-bold text-foreground font-mono mt-0.5">
								{track?.duration || `${schedulePlanSummary.totalWeeksNeeded} أسابيع`}
							</div>
						</div>
						<div className="p-1.5 rounded-lg bg-muted/40 border border-border/50">
							<div className="text-[9px] text-muted-foreground">محتويات المسار</div>
							<div className="text-[11px] font-bold text-foreground font-mono mt-0.5">
								{curriculumModules.length} عنصر
							</div>
						</div>
						<div className="p-1.5 rounded-lg bg-muted/40 border border-border/50">
							<div className="text-[9px] text-muted-foreground">ساعات الأسبوع</div>
							<div className="text-[11px] font-bold text-purple-600 dark:text-purple-400 font-mono mt-0.5">
								{schedulePlanSummary.weeklyHours} س/أسبوع
							</div>
						</div>
					</div>

					{/* شريط الإنجاز الزمني للمسار */}
					<div className="space-y-1 pt-1">
						<div className="flex items-center justify-between text-[10px] text-muted-foreground">
							<span>توزيع الحصص المجدولة</span>
							<span className="font-semibold text-foreground font-mono">
								{scheduledSessions.length} جلسات مقترحة
							</span>
						</div>
						<div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
							<div className="h-full bg-linear-to-r from-purple-600 to-indigo-500 rounded-full w-full" />
						</div>
					</div>
				</div>

				{/* ─── 3. عرض الخط الزمني المقسم بحسب دورات ومراحل المسار الحقيقية ─── */}
				<div className="space-y-4">
					{moduleCards.map((module) => {
						const moduleSessions = scheduledSessions.filter(
							(s) => s.curriculumItemId === module.id,
						);

						return (
							<div
								key={module.id}
								className="rounded-xl border border-border/80 bg-background/40 p-3 space-y-3 shadow-2xs"
							>
								{/* ترويسة الدورة / المرحلة داخل المسار */}
								<div className="flex items-start justify-between gap-2 border-b border-border/50 pb-2">
									<div className="min-w-0 space-y-0.5">
										<div className="flex items-center gap-1.5">
											<span className="text-[10px] font-semibold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/50 px-1.5 py-0.2 rounded border border-purple-200 dark:border-purple-800/60 shrink-0">
												{module.level}
											</span>
											<span className="text-xs font-bold text-foreground truncate">
												{module.title}
											</span>
										</div>
										<div className="text-[10px] text-muted-foreground flex items-center gap-2">
											<span>المدة: {module.durationLabel}</span>
											<span>•</span>
											<span>{module.sessionsCount} حصص دراسية</span>
										</div>
									</div>

									<Badge
										variant={module.badgeVariant}
										className={cn(
											"text-[9px] px-1.5 py-0 uppercase shrink-0 font-medium",
											module.type === "capstone"
												? "border-amber-400 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
												: "border-purple-200 bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300",
										)}
									>
										{module.typeLabel}
									</Badge>
								</div>

								{/* الخط الزمني للجلسات التابعة لهذه الدورة */}
								<div className="relative space-y-3 pt-0.5">
									{/* الخط الرأسي للجدول */}
									<div className="absolute top-2 bottom-2 start-[46px] w-[2px] bg-border/80 -translate-x-1/2 rtl:translate-x-1/2" />

									{moduleSessions.map((session) => {
										const isDone = session.status === "done";

										return (
											<div
												key={session.id}
												className="relative flex items-start gap-3 group"
											>
												{/* مربع التاريخ اليومي مطابق لأيام الدراسة المحددة */}
												<div className="w-12 shrink-0 flex flex-col items-center justify-center py-1.5 px-1 rounded-xl bg-card border border-border/70 text-center shadow-2xs group-hover:border-purple-400 transition-colors">
													<span className="text-[9px] font-bold text-muted-foreground tracking-wider">
														{session.monthAr}
													</span>
													<span className="text-base font-extrabold text-foreground leading-none mt-0.5 font-mono">
														{session.day}
													</span>
													<span className="text-[9px] text-muted-foreground mt-0.5 leading-none">
														{session.dayNameAr}
													</span>
												</div>

												{/* نقطة العقدة على الخط الزمني */}
												<div className="relative mt-2 shrink-0">
													<div
														className={cn(
															"size-3 rounded-full border-2 border-background ring-2 transition-all",
															isDone
																? "bg-emerald-500 ring-emerald-500/30"
																: "bg-purple-600 ring-purple-600/30",
														)}
													/>
												</div>

												{/* بطاقة محتوى الحصة التدريبية المجدولة */}
												<div className="flex-1 rounded-xl border border-border/70 bg-card p-2.5 space-y-1.5 shadow-2xs group-hover:border-purple-300 dark:group-hover:border-purple-800 transition-colors min-w-0">
													<div className="flex items-center justify-between gap-1">
														<span className="text-xs font-bold text-foreground truncate">
															جلسة #{session.sessionNumber}: {session.title}
														</span>
														{isDone ? (
															<span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
																<IconCheck className="size-3" />
																<span>مكتملة</span>
															</span>
														) : (
															<span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-purple-600 dark:text-purple-400 shrink-0">
																<IconClock className="size-3" />
																<span>قادمة</span>
															</span>
														)}
													</div>

													<div className="flex items-center justify-between text-[10px] text-muted-foreground font-mono">
														<span>كود الحجز: {session.code}</span>
														<span className="text-purple-600 dark:text-purple-400 font-semibold font-sans">
															{session.durationText}
														</span>
													</div>

													{/* وقت الحصة واسم المدرب */}
													<div className="pt-1.5 border-t border-border/40 space-y-1 text-[11px]">
														<div className="flex items-center gap-1.5 text-muted-foreground">
															<IconClock className="size-3 text-purple-600 shrink-0" />
															<span className="font-semibold text-foreground/80">الوقت:</span>
															<span
																className="font-mono text-foreground font-medium"
																dir="ltr"
															>
																{session.time}
															</span>
														</div>

														<div className="flex items-center gap-1.5 text-muted-foreground truncate">
															<IconUser className="size-3 text-purple-600 shrink-0" />
															<span className="font-semibold text-foreground/80">المدرب:</span>
															<span className="text-foreground truncate font-medium">
																{session.instructor ? (
																	<>
																		{session.instructor}
																		{activeTrainerRole ? ` (${activeTrainerRole})` : ""}
																	</>
																) : (
																	<span className="inline-block h-2.5 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse align-middle" />
																)}
															</span>
														</div>

														<div className="flex items-center gap-1.5 text-muted-foreground truncate">
															<IconMapPin className="size-3 text-purple-600 shrink-0" />
															<span className="text-muted-foreground truncate text-[10px]">
																{session.location}
															</span>
														</div>

														{teachingLocation === "web_app" && meetingUrl && (
															<div
																className="text-[10px] text-purple-600 dark:text-purple-400 font-mono truncate"
																dir="ltr"
															>
																{meetingUrl}
															</div>
														)}
													</div>
												</div>
											</div>
										);
									})}
								</div>
							</div>
						);
					})}
					{moduleCards.length === 0 && (
						<div className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
							لا توجد عناصر محفوظة في هيكل هذا المسار لجدولتها.
						</div>
					)}
				</div>

				{/* ─── 4. شريط الملخص الزمني الذكي للمسار وأيام الجدولة ─── */}
				<div className="rounded-xl border border-purple-200/80 bg-purple-50/60 dark:border-purple-900/60 dark:bg-purple-950/30 p-3 space-y-2 text-xs">
					<div className="flex items-center gap-2 font-bold text-purple-900 dark:text-purple-200">
						<IconInfoCircle className="size-4 text-purple-600 shrink-0" />
						<span>خطة استكمال المسار التعليمي</span>
					</div>

					<p className="text-[11px] text-purple-950/80 dark:text-purple-300 leading-relaxed">
						تم توزيع جدول الحصص بناءً على أيام الدراسة المحددة (
						<span className="font-semibold">{schedulePlanSummary.activeDayNames}</span>) بمعدل{" "}
						<span className="font-semibold">{sessionDurationInfo.text}</span> للحصة. المدة
						التقديرية لإنهاء المسار:{" "}
						<span className="font-bold text-purple-700 dark:text-purple-300">
							{schedulePlanSummary.totalWeeksNeeded} أسابيع دراسية
						</span>
						{schedulePlanSummary.endDateLabel && (
							<>
								{" "}
								(ينتهي في{" "}
								<span className="font-semibold">{schedulePlanSummary.endDateLabel}</span>)
							</>
						)}
						{schedulePlanSummary.totalIntervalDays > 0 && (
							<>
								{" "}
								· مع مراعاة فواصل زمنية بإجمالي{" "}
								<span className="font-semibold">
									{schedulePlanSummary.totalIntervalDays} يوم
								</span>
							</>
						)}
						.
					</p>

					{notes?.trim() && (
						<div className="text-[10px] text-muted-foreground flex items-center gap-1.5 pt-1 border-t border-purple-200/60 dark:border-purple-900/40">
							<IconNotes className="size-3 text-purple-600 shrink-0" />
							<span className="truncate">{notes.trim()}</span>
						</div>
					)}

					<div className="flex items-center justify-between text-[10px] text-purple-700 dark:text-purple-400 font-semibold pt-1 border-t border-purple-200 dark:border-purple-900/40">
						<div className="flex items-center gap-1">
							<IconUsers className="size-3" />
							<span>{assignedStudentsCount} طلاب مسجلين</span>
						</div>
						<div className="flex items-center gap-1">
							<IconAward className="size-3" />
							<span>شهادة إتمام معتمدة للمسار</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
