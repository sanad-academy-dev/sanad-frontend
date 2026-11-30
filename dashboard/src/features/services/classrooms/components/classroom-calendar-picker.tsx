import {
	IconAlertTriangle,
	IconChevronLeft,
	IconChevronRight,
	IconInfoCircle,
	IconX,
} from "@tabler/icons-react";
import { useMemo, useState } from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export const ARABIC_MONTHS = [
	"يناير",
	"فبراير",
	"مارس",
	"أبريل",
	"مايو",
	"يونيو",
	"يوليو",
	"أغسطس",
	"سبتمبر",
	"أكتوبر",
	"نوفمبر",
	"ديسمبر",
];

export const WEEK_DAYS = [
	{ en: "Mo", ar: "إثنين" },
	{ en: "Tu", ar: "ثلاثاء" },
	{ en: "We", ar: "أربعاء" },
	{ en: "Th", ar: "خميس" },
	{ en: "Fr", ar: "جمعة" },
	{ en: "Sat", ar: "سبت" },
	{ en: "Su", ar: "أحد" },
];

export interface TimeSlotOption {
	time: string;
	label: string;
	status: "available" | "unavailable" | "conflict";
	badge?: string;
	conflictReason?: string;
}

// أوقات الإتاحة الأساسية مرتبة في 3 أعمدة
export const BASE_TIME_SLOTS: Array<{ time: string; label: string }> = [
	{ time: "09:00", label: "09:00 صباحاً" },
	{ time: "10:00", label: "10:00 صباحاً" },
	{ time: "10:30", label: "10:30 صباحاً" },
	{ time: "11:00", label: "11:00 صباحاً" },
	{ time: "11:30", label: "11:30 صباحاً" },
	{ time: "12:00", label: "12:00 ظهراً" },
	{ time: "14:00", label: "02:00 مساءً" },
	{ time: "14:30", label: "02:30 مساءً" },
	{ time: "15:00", label: "03:00 مساءً" },
	{ time: "15:30", label: "03:30 مساءً" },
	{ time: "16:00", label: "04:00 مساءً" },
	{ time: "16:30", label: "04:30 مساءً" },
];

export interface ClassroomCalendarPickerProps {
	selectedDate: Date;
	onSelectDate: (date: Date) => void;
	startTime: string;
	endTime?: string;
	onCustomTimeChange?: (start: string, end: string) => void;
	onSelectTimeSlot: (slot: TimeSlotOption) => void;
	whatsappNotify: boolean;
	onWhatsappNotifyChange: (val: boolean) => void;
	enableRecurring: boolean;
	onEnableRecurringChange: (val: boolean) => void;
	onReset: () => void;
	onClose?: () => void;
	currentTrackId?: string | null;
	scheduledDates?: Date[];
	existingSessions?: Array<{
		id?: string;
		date?: string;
		trackId?: string | null;
		trackName?: string | null;
		startTime?: string;
		endTime?: string;
		title?: string;
		students?: Array<{ patientId?: string; id?: string; name?: string }>;
	}>;
	selectedStudents?: Array<{
		id: string;
		name: string;
		status?: string;
		conflictNotice?: string | null;
	}>;
}

function toClockMinutes(timeStr: string): number {
	const [h, m] = timeStr.split(":").map(Number);
	return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
}

function formatTimeRangeAr(startMin: number, endMin: number): string {
	const fmt = (mins: number) => {
		const h24 = Math.floor((((mins % 1440) + 1440) % 1440) / 60);
		const m = ((mins % 60) + 60) % 60;
		const period = h24 >= 12 ? "م" : "ص";
		const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
		return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${period}`;
	};
	return `${fmt(startMin)} – ${fmt(endMin)}`;
}

export function ClassroomCalendarPicker({
	selectedDate,
	onSelectDate,
	startTime,
	endTime,
	onCustomTimeChange,
	onSelectTimeSlot,
	whatsappNotify,
	onWhatsappNotifyChange,
	enableRecurring,
	onEnableRecurringChange,
	onReset,
	onClose,
	currentTrackId,
	scheduledDates,
	existingSessions = [],
	selectedStudents = [],
}: ClassroomCalendarPickerProps) {
	const [currentMonth, setCurrentMonth] = useState<Date>(
		() => new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
	);

	const handlePrevMonth = () => {
		setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
	};

	const handleNextMonth = () => {
		setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
	};

	const sessionDurationMinutes = useMemo(() => {
		if (!endTime) return 90;
		let diff = toClockMinutes(endTime) - toClockMinutes(startTime);
		if (diff <= 0) diff += 24 * 60;
		return diff > 0 && diff <= 480 ? diff : 90;
	}, [startTime, endTime]);

	const sessionDateKeys = useMemo(() => {
		const keys = new Set<string>();
		for (const sess of existingSessions || []) {
			if (!sess.startTime) continue;
			const d = new Date(sess.startTime);
			if (Number.isNaN(d.getTime())) continue;
			keys.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
		}
		return keys;
	}, [existingSessions]);

	const calendarDays = useMemo(() => {
		const year = currentMonth.getFullYear();
		const month = currentMonth.getMonth();
		const today = new Date();
		// Monday-based index: 0 = Mon, ..., 6 = Sun
		const firstDayIndex = (new Date(year, month, 1).getDay() + 6) % 7;
		const daysInMonth = new Date(year, month + 1, 0).getDate();
		const daysInPrevMonth = new Date(year, month, 0).getDate();

		const cells: Array<{
			date: Date;
			dayNumber: number;
			isCurrentMonth: boolean;
			isToday: boolean;
			isSelected: boolean;
			hasSpecialEvent?: boolean;
		}> = [];

		const isSameDay = (d1: Date, d2: Date) =>
			d1.getFullYear() === d2.getFullYear() &&
			d1.getMonth() === d2.getMonth() &&
			d1.getDate() === d2.getDate();

		// 1. الأيام المتبقية من الشهر السابق
		for (let i = firstDayIndex - 1; i >= 0; i--) {
			const dayNum = daysInPrevMonth - i;
			const d = new Date(year, month - 1, dayNum);
			cells.push({
				date: d,
				dayNumber: dayNum,
				isCurrentMonth: false,
				isToday: isSameDay(d, today),
				isSelected: isSameDay(d, selectedDate),
				hasSpecialEvent: sessionDateKeys.has(
					`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`,
				),
			});
		}

		// 2. أيام الشهر الحالي
		for (let i = 1; i <= daysInMonth; i++) {
			const d = new Date(year, month, i);
			cells.push({
				date: d,
				dayNumber: i,
				isCurrentMonth: true,
				isToday: isSameDay(d, today),
				isSelected: isSameDay(d, selectedDate),
				hasSpecialEvent: sessionDateKeys.has(
					`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`,
				),
			});
		}

		// 3. أيام بداية الشهر التالي لإكمال الشبكة
		const totalNeeded = cells.length > 35 ? 42 : 35;
		const remaining = totalNeeded - cells.length;
		for (let i = 1; i <= remaining; i++) {
			const d = new Date(year, month + 1, i);
			cells.push({
				date: d,
				dayNumber: i,
				isCurrentMonth: false,
				isToday: isSameDay(d, today),
				isSelected: isSameDay(d, selectedDate),
				hasSpecialEvent: sessionDateKeys.has(
					`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`,
				),
			});
		}

		return cells;
	}, [currentMonth, selectedDate, sessionDateKeys]);

	// الأيام التي سيتم فحصها (اليوم المحدد أو أيام المسار المجدولة إن وجدت)
	const checkDates = useMemo(() => {
		const list = scheduledDates && scheduledDates.length > 0 ? scheduledDates : [selectedDate];
		const map = new Map<string, Date>();
		for (const d of list) {
			const k = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
			if (!map.has(k)) map.set(k, d);
		}
		return Array.from(map.values());
	}, [scheduledDates, selectedDate]);

	// ─── 2. حساب أوقات الإتاحة ديناميكياً من الجلسات الفعلية المسجلة ───
	const timeSlots = useMemo<TimeSlotOption[]>(() => {
		const dateKeySet = new Set(
			checkDates.map((d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`),
		);

		const matchingSessions = (existingSessions || []).filter((sess) => {
			if (!sess.startTime) return false;
			const sessDate = new Date(sess.startTime);
			if (Number.isNaN(sessDate.getTime())) return false;
			const key = `${sessDate.getFullYear()}-${sessDate.getMonth()}-${sessDate.getDate()}`;
			return dateKeySet.has(key);
		});

		return BASE_TIME_SLOTS.map((base) => {
			const slotStartMin = toClockMinutes(base.time);
			const slotEndMin = slotStartMin + sessionDurationMinutes;

			// 1. فحص "غير متاح" (Unavailable): نفس الموعد أو تداخل زمني مباشر في نفس اليوم لمسار آخر
			let unavailableReason: string | null = null;
			for (const sess of matchingSessions) {
				if (!sess.startTime) continue;
				const sessDate = new Date(sess.startTime);
				if (Number.isNaN(sessDate.getTime())) continue;
				const sessStartMin = sessDate.getHours() * 60 + sessDate.getMinutes();
				const sessEndDate = sess.endTime ? new Date(sess.endTime) : null;
				const sessEndMin =
					sessEndDate && !Number.isNaN(sessEndDate.getTime())
						? sessEndDate.getHours() * 60 + sessEndDate.getMinutes()
						: sessStartMin + 90;

				const hasOverlap =
					Math.max(slotStartMin, sessStartMin) < Math.min(slotEndMin, sessEndMin);
				if (hasOverlap) {
					const label = sess.trackName || sess.title || "مسار آخر";
					const dateLabel = `${sessDate.getDate()} ${ARABIC_MONTHS[sessDate.getMonth()]}`;
					unavailableReason = `الموعد غير متاح: محجوز لمسار «${label}» يوم ${dateLabel} (${formatTimeRangeAr(sessStartMin, sessEndMin)})`;
					break;
				}
			}

			if (unavailableReason) {
				return {
					...base,
					status: "unavailable" as const,
					badge: "غير متاح",
					conflictReason: unavailableReason,
				};
			}

			// 2. فحص "يوجد تعارض" بسبب وقت فاصل ضيق (<= 30 دقيقة) بين المسار الحالي ومسار آخر
			let tightBufferReason: string | null = null;
			for (const sess of matchingSessions) {
				if (!sess.startTime) continue;
				if (currentTrackId && sess.trackId && sess.trackId === currentTrackId) continue;
				const sessDate = new Date(sess.startTime);
				if (Number.isNaN(sessDate.getTime())) continue;
				const sessStartMin = sessDate.getHours() * 60 + sessDate.getMinutes();
				const sessEndDate = sess.endTime ? new Date(sess.endTime) : null;
				const sessEndMin =
					sessEndDate && !Number.isNaN(sessEndDate.getTime())
						? sessEndDate.getHours() * 60 + sessEndDate.getMinutes()
						: sessStartMin + 90;

				const label = sess.trackName || sess.title || "مسار آخر";
				const dateLabel = `${sessDate.getDate()} ${ARABIC_MONTHS[sessDate.getMonth()]}`;

				const gapAfterPrev = slotStartMin - sessEndMin;
				if (gapAfterPrev >= 0 && gapAfterPrev <= 30) {
					tightBufferReason = `يوجد تعارض زمني مع مسار «${label}» يوم ${dateLabel} — الفاصل ${gapAfterPrev === 0 ? "بدون استراحة (0 دقيقة)" : `${gapAfterPrev} دقيقة فقط`}`;
					break;
				}

				const gapBeforeNext = sessStartMin - slotEndMin;
				if (gapBeforeNext >= 0 && gapBeforeNext <= 30) {
					tightBufferReason = `يوجد تعارض زمني مع مسار «${label}» يوم ${dateLabel} — الفاصل قبل بدئه ${gapBeforeNext === 0 ? "بدون استراحة (0 دقيقة)" : `${gapBeforeNext} دقيقة فقط`}`;
					break;
				}
			}

			if (tightBufferReason) {
				return {
					...base,
					status: "conflict" as const,
					badge: "يوجد تعارض",
					conflictReason: tightBufferReason,
				};
			}

			// 3. فحص تعارض جدول الطلاب المحددين مع الجلسات الفعلية
			let studentConflictReason: string | null = null;
			if (selectedStudents && selectedStudents.length > 0) {
				for (const st of selectedStudents) {
					for (const sess of matchingSessions) {
						const enrolled = sess.students?.some((s) => (s.patientId || s.id) === st.id);
						if (!enrolled || !sess.startTime) continue;
						const sessDate = new Date(sess.startTime);
						if (Number.isNaN(sessDate.getTime())) continue;
						const sessStartMin = sessDate.getHours() * 60 + sessDate.getMinutes();
						const sessEndDate = sess.endTime ? new Date(sess.endTime) : null;
						const sessEndMin =
							sessEndDate && !Number.isNaN(sessEndDate.getTime())
								? sessEndDate.getHours() * 60 + sessEndDate.getMinutes()
								: sessStartMin + 90;

						const overlaps =
							Math.max(slotStartMin, sessStartMin) < Math.min(slotEndMin, sessEndMin);
						const near =
							(slotStartMin >= sessEndMin && slotStartMin - sessEndMin <= 30) ||
							(sessStartMin >= slotEndMin && sessStartMin - slotEndMin <= 30);

						if (overlaps || near) {
							const sessLabel = sess.trackName || sess.title || "حصة أخرى";
							const dateLabel = `${sessDate.getDate()} ${ARABIC_MONTHS[sessDate.getMonth()]}`;
							studentConflictReason = `تنبيه تعارض للطالب ${st.name}: لديه «${sessLabel}» يوم ${dateLabel} (${formatTimeRangeAr(sessStartMin, sessEndMin)})`;
							break;
						}
					}
					if (studentConflictReason) break;
				}
			}

			if (studentConflictReason) {
				return {
					...base,
					status: "conflict" as const,
					badge: "يوجد تعارض",
					conflictReason: studentConflictReason,
				};
			}

			// 4. الموعد متاح بالكامل
			return {
				...base,
				status: "available" as const,
			};
		});
	}, [checkDates, existingSessions, selectedStudents, sessionDurationMinutes, currentTrackId]);

	// فحص الوقت الحالي المحدد (سواء من الخيارات أو من الإدخال المخصص)
	const activeSlotConflictReason = useMemo(() => {
		const matchedSlot = timeSlots.find((s) => s.time === startTime);
		if (matchedSlot?.conflictReason) return matchedSlot.conflictReason;

		const selStartMin = toClockMinutes(startTime);
		const selEndMin = selStartMin + sessionDurationMinutes;
		const dateKeySet = new Set(
			checkDates.map((d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`),
		);

		for (const sess of existingSessions || []) {
			if (!sess.startTime) continue;
			const sessDate = new Date(sess.startTime);
			if (Number.isNaN(sessDate.getTime())) continue;
			if (
				!dateKeySet.has(
					`${sessDate.getFullYear()}-${sessDate.getMonth()}-${sessDate.getDate()}`,
				)
			) {
				continue;
			}
			const sessStartMin = sessDate.getHours() * 60 + sessDate.getMinutes();
			const sessEndDate = sess.endTime ? new Date(sess.endTime) : null;
			const sessEndMin =
				sessEndDate && !Number.isNaN(sessEndDate.getTime())
					? sessEndDate.getHours() * 60 + sessEndDate.getMinutes()
					: sessStartMin + 90;

			const label = sess.trackName || sess.title || "مسار آخر";
			const dateLabel = `${sessDate.getDate()} ${ARABIC_MONTHS[sessDate.getMonth()]}`;

			if (Math.max(selStartMin, sessStartMin) < Math.min(selEndMin, sessEndMin)) {
				return `الموعد غير متاح: يتداخل مع مسار «${label}» يوم ${dateLabel} (${formatTimeRangeAr(sessStartMin, sessEndMin)})`;
			}
			const gapAfter = selStartMin - sessEndMin;
			const gapBefore = sessStartMin - selEndMin;
			if ((gapAfter >= 0 && gapAfter <= 30) || (gapBefore >= 0 && gapBefore <= 30)) {
				const gap = gapAfter >= 0 && gapAfter <= 30 ? gapAfter : gapBefore;
				return `يوجد تعارض زمني مع مسار «${label}» يوم ${dateLabel} — الفاصل ${gap === 0 ? "بدون استراحة" : `${gap} دقيقة فقط`}`;
			}
		}
		return null;
	}, [timeSlots, startTime, sessionDurationMinutes, checkDates, existingSessions]);

	return (
		<div
			className="w-[320px] sm:w-[340px] max-w-[92vw] max-h-full overflow-y-auto p-3 rounded-2xl border border-border/80 bg-card text-foreground space-y-2 z-[9999]"
			dir="rtl"
		>
			{/* 1. ترويسة التقويم والشهر والأسهم */}
			<div className="flex items-center justify-between px-0.5">
				<button
					type="button"
					onClick={handlePrevMonth}
					className="size-6 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors cursor-pointer"
					title="الشهر السابق"
				>
					<IconChevronRight className="size-3.5" />
				</button>
				<span className="text-xs font-bold text-foreground">
					{ARABIC_MONTHS[currentMonth.getMonth()]} {currentMonth.getFullYear()}
				</span>
				<div className="flex items-center gap-0.5">
					<button
						type="button"
						onClick={handleNextMonth}
						className="size-6 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors cursor-pointer"
						title="الشهر القادم"
					>
						<IconChevronLeft className="size-3.5" />
					</button>
					{onClose && (
						<button
							type="button"
							onClick={onClose}
							className="size-6 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors cursor-pointer mr-0.5"
							title="إغلاق"
						>
							<IconX className="size-3.5" />
						</button>
					)}
				</div>
			</div>

			{/* 2. أيام الأسبوع والشبكة الشهرية */}
			<div className="space-y-0.5">
				{/* شريط أسماء أيام الأسبوع */}
				<div className="grid grid-cols-7 text-center">
					{WEEK_DAYS.map((w) => (
						<span
							key={w.en}
							className="text-[10px] text-muted-foreground font-medium py-0.5 select-none"
							title={w.ar}
						>
							{w.ar}
						</span>
					))}
				</div>

				{/* شبكة الأيام */}
				<div className="grid grid-cols-7 gap-y-0.5 text-center">
					{calendarDays.map((cell, idx) => (
						<div
							key={`${cell.date.toISOString()}-${idx}`}
							className="relative flex items-center justify-center h-6.5"
						>
							<button
								type="button"
								onClick={() => {
									onSelectDate(cell.date);
									if (cell.date.getMonth() !== currentMonth.getMonth()) {
										setCurrentMonth(
											new Date(cell.date.getFullYear(), cell.date.getMonth(), 1),
										);
									}
								}}
								className={cn(
									"size-6.5 rounded-full flex items-center justify-center text-[11px] transition-all cursor-pointer relative select-none",
									cell.isSelected
										? "bg-purple-600 text-white font-bold shadow-xs hover:bg-purple-700"
										: cell.isToday
											? "border border-purple-600 text-purple-600 font-semibold hover:bg-purple-50 dark:hover:bg-purple-950/40"
											: cell.isCurrentMonth
												? "text-foreground hover:bg-muted/70 font-medium"
												: "text-muted-foreground/35 hover:text-muted-foreground",
								)}
							>
								{cell.dayNumber}

								{/* مؤشر وجود حصص مجدولة في هذا اليوم */}
								{cell.hasSpecialEvent && !cell.isSelected && (
									<span
										className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 size-1 rounded-full bg-primary"
										title="توجد جلسات مجدولة في هذا اليوم"
									/>
								)}
							</button>
						</div>
					))}
				</div>
			</div>

			{/* 3. وقت الإتاحة وشبكة المواعيد في 3 أعمدة */}
			<div className="space-y-1.5 pt-1.5 border-t border-border/60">
				<div className="flex items-center justify-between gap-2">
					<span className="text-[11px] font-bold text-foreground">وقت الإتاحة</span>
					<span className="text-[9.5px] text-muted-foreground truncate">
						المواعيد المتاحة والفاصل (+30 د)
					</span>
				</div>

				<div className="grid grid-cols-3 gap-1">
					{timeSlots.map((slot) => {
						const isSelected = startTime === slot.time;
						const isUnavailable = slot.status === "unavailable";
						const isConflict = slot.status === "conflict";

						return (
							<button
								key={slot.time}
								type="button"
								onClick={() => onSelectTimeSlot(slot)}
								disabled={isUnavailable}
								className={cn(
									"flex items-center justify-center gap-0.5 h-7 px-1 rounded-lg border text-[10px] transition-all relative select-none",
									isSelected
										? "border-primary bg-primary/10 dark:bg-primary/20 text-primary font-bold shadow-2xs"
										: isUnavailable
											? "border-border/60 bg-muted/40 text-muted-foreground/60 cursor-not-allowed opacity-75"
											: isConflict
												? "border-amber-300 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300 hover:border-amber-400 cursor-pointer"
												: "border-border/80 bg-background hover:bg-muted/50 text-foreground cursor-pointer shadow-2xs",
								)}
								title={slot.conflictReason || slot.label}
							>
								<span className="text-[10px] font-medium leading-none whitespace-nowrap">
									{slot.label}
								</span>
								{slot.badge && (
									<span
										className={cn(
											"text-[7px] px-0.5 py-0.2 rounded font-normal leading-none shrink-0 border",
											isUnavailable
												? "bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-800/60"
												: "bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200/60 dark:border-amber-800/60",
										)}
									>
										{slot.badge}
									</span>
								)}
							</button>
						);
					})}
				</div>

				{/* تحديد وقت مخصص (من - إلى) لاختبار أي موعد وفحص تداخله فوراً */}
				{onCustomTimeChange && (
					<div className="grid grid-cols-2 gap-1.5 pt-0.5">
						<label className="flex items-center justify-between gap-1.5 rounded-lg border border-border/80 bg-background px-2 h-7 text-[10.5px]">
							<span className="text-muted-foreground shrink-0">من:</span>
							<input
								type="time"
								value={startTime}
								onChange={(e) => onCustomTimeChange(e.target.value, endTime || "11:30")}
								className="bg-transparent font-mono text-foreground outline-none text-[11px]"
								dir="ltr"
							/>
						</label>
						<label className="flex items-center justify-between gap-1.5 rounded-lg border border-border/80 bg-background px-2 h-7 text-[10.5px]">
							<span className="text-muted-foreground shrink-0">إلى:</span>
							<input
								type="time"
								value={endTime || "11:30"}
								onChange={(e) => onCustomTimeChange(startTime, e.target.value)}
								className="bg-transparent font-mono text-foreground outline-none text-[11px]"
								dir="ltr"
							/>
						</label>
					</div>
				)}

				{/* شريط توضيح سبب التعارض أو عدم الإتاحة للوقت المختار إن وجد */}
				{activeSlotConflictReason && (
					<div className="flex items-center gap-1.5 p-1.5 rounded-lg border border-amber-200/90 bg-amber-50/90 dark:border-amber-800/60 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 text-[10.5px] shadow-2xs animate-in fade-in duration-150">
						<IconAlertTriangle className="size-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
						<span className="font-medium leading-snug">{activeSlotConflictReason}</span>
					</div>
				)}
			</div>

			{/* 4. خيارات التذكيرات والتكرار */}
			<div className="space-y-1.5 pt-1.5 border-t border-border/60">
				{/* تفعيل التذكيرات */}
				<div className="flex items-center justify-between gap-2">
					<div className="text-right min-w-0">
						<Label
							htmlFor="popover-reminders"
							className="text-[11px] font-bold text-foreground cursor-pointer block leading-tight"
						>
							تفعيل التذكيرات
						</Label>
						<p className="text-[9.5px] text-muted-foreground leading-tight">
							تذكير عبر الواتساب قبل الموعد بـ 24 ساعة
						</p>
					</div>
					<Switch
						id="popover-reminders"
						checked={whatsappNotify}
						onCheckedChange={onWhatsappNotifyChange}
					/>
				</div>

				{/* تفعيل التكرار */}
				<div className="flex items-center justify-between gap-2">
					<div className="text-right min-w-0">
						<Label
							htmlFor="popover-recurring"
							className="text-[11px] font-bold text-foreground cursor-pointer block leading-tight"
						>
							تفعيل التكرار
						</Label>
						<p className="text-[9.5px] text-muted-foreground leading-tight">
							جدولة زيارات متكررة
						</p>
					</div>
					<Switch
						id="popover-recurring"
						checked={enableRecurring}
						onCheckedChange={onEnableRecurringChange}
					/>
				</div>
			</div>

			{/* 5. زر إعادة الضبط وملاحظة المنطقة الزمنية */}
			<div className="pt-1.5 border-t border-border/60 text-center space-y-1">
				<button
					type="button"
					onClick={onReset}
					className="text-[11px] font-medium text-muted-foreground hover:text-foreground hover:underline cursor-pointer block mx-auto"
				>
					إعادة الضبط
				</button>

				<div
					className="flex items-center justify-center gap-1 text-[9.5px] text-muted-foreground"
					dir="ltr"
				>
					<IconInfoCircle className="size-3 shrink-0" />
					<span>(GMT +03:00) Riyadh, Makkah Time · Local Timezone</span>
				</div>
			</div>
		</div>
	);
}
