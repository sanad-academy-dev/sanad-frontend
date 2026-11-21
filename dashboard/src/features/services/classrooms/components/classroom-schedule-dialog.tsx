import {
	IconArrowsMaximize,
	IconArrowsMinimize,
	IconCalendarEvent,
	IconCalendarPlus,
	IconCheck,
	IconChevronDown,
	IconClock,
	IconCopy,
	IconDeviceDesktop,
	IconId,
	IconInfoCircle,
	IconMapPin,
	IconNotes,
	IconPlus,
	IconSchool,
	IconSparkles,
	IconUser,
	IconUsers,
	IconX,
} from "@tabler/icons-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { TrackRow } from "@/features/services/training/components/tracks-view";
import { useTracks } from "@/features/services/training/hooks/use-tracks";
import { cn } from "@/lib/utils";
import type { ClassroomResponse } from "@/server/classrooms/classrooms.type";
import type { ClassroomSessionEvent, SessionCategory } from "./tabs/classroom-schedule-tab";

export type TrackTrainer = NonNullable<TrackRow["trainers"]>[number];

// قائمة مسارات احتياطية مطابقة لهيكل المنصة الفعلي في حال عدم توفر بيانات في بيئة التطوير
const FALLBACK_PLATFORM_TRACKS: TrackRow[] = [
	{
		id: "track-scratch-001",
		code: "TRK-SCRATCH",
		name: "مسار تأسيس البرمجة سكراتش",
		category: "البرمجة والمنطق",
		coursesCount: 9,
		locationMode: "ONLINE",
		locationLabel: "عن بُعد",
		duration: "73 ساعة",
		studentsCount: 24,
		rating: 4.9,
		reviewsCount: 18,
		price: 650,
		revenue: 15600,
		status: "ACTIVE",
		description:
			"تأسيس المبادئ المنطقية والبرمجية عبر بيئة سكراتش التفاعلية للأطفال والناشئين",
		trainers: [
			{
				id: "trn-01",
				name: "أ. يوسف إبراهيم الشمري",
				role: "مدرب معتمد لسكراتش والبرمجة",
				email: "youssef.shammari@sanad.edu.sa",
				phone: "+966 50 123 4567",
				branch: "الفرع الرئيسي",
				employmentType: "دوام كامل",
				active: true,
			},
			{
				id: "trn-02",
				name: "د. سارة عبد الرحمن القحطاني",
				role: "أخصائية تقنيات تعليم وابتكار",
				email: "sara.alqahtani@sanad.edu.sa",
				phone: "+966 55 987 6543",
				branch: "الفرع الرئيسي",
				employmentType: "دوام كامل",
				active: true,
			},
		],
	},
	{
		id: "track-python-002",
		code: "TRK-PYTHON",
		name: "مسار بايثون والذكاء الاصطناعي",
		category: "البرمجة والمنطق",
		coursesCount: 12,
		locationMode: "HYBRID",
		locationLabel: "هجين",
		duration: "96 ساعة",
		studentsCount: 18,
		rating: 4.8,
		reviewsCount: 22,
		price: 900,
		revenue: 16200,
		status: "ACTIVE",
		description: "تعلم بايثون وتطبيقات الذكاء الاصطناعي وبناء النماذج الذكية التفاعلية",
		trainers: [
			{
				id: "trn-03",
				name: "م. طارق عبد العزيز النجار",
				role: "مهندس برمجيات ومدرب ذكاء اصطناعي",
				email: "tariq.najjar@sanad.edu.sa",
				phone: "+966 54 222 3344",
				branch: "فرع الرياض",
				employmentType: "دوام جزئي",
				active: true,
			},
		],
	},
	{
		id: "track-web-003",
		code: "TRK-WEB",
		name: "مسار تصميم وتطوير المواقع",
		category: "البرمجة والمنطق",
		coursesCount: 8,
		locationMode: "ONLINE",
		locationLabel: "عن بُعد",
		duration: "64 ساعة",
		studentsCount: 15,
		rating: 4.7,
		reviewsCount: 14,
		price: 750,
		revenue: 11250,
		status: "ACTIVE",
		description: "تصميم واجهات المستخدم الحديثة وبناء مواقع الويب المتجاوبة",
		trainers: [
			{
				id: "trn-04",
				name: "أ. ريم عبد الله المنصور",
				role: "مطورة واجهات ومصممة تجربة مستخدم",
				email: "reem.almansour@sanad.edu.sa",
				phone: "+966 56 777 8899",
				branch: "فرع جدة",
				employmentType: "دوام كامل",
				active: true,
			},
		],
	},
	{
		id: "track-rehab-004",
		code: "TRK-REHAB",
		name: "مسار التأهيل والنطق وتعديل السلوك",
		category: "طبي وتأهيلي",
		coursesCount: 6,
		locationMode: "IN_PERSON",
		locationLabel: "حضوري",
		duration: "48 ساعة",
		studentsCount: 12,
		rating: 5.0,
		reviewsCount: 9,
		price: 1100,
		revenue: 13200,
		status: "ACTIVE",
		description: "برامج متخصصة في التخاطب وعلاج صعوبات النطق وتنمية المهارات",
		trainers: [
			{
				id: "trn-05",
				name: "د. عبد الله محمد السعدي",
				role: "أخصائي تخاطب وتأهيل حركي",
				email: "abdullah.saadi@sanad.edu.sa",
				phone: "+966 50 444 5566",
				branch: "الفرع الطبي",
				employmentType: "دوام كامل",
				active: true,
			},
		],
	},
];

// دالة ربط تصنيف المسار بألوان جدول الفصل
function getSessionCategoryForTrack(track?: TrackRow | null): SessionCategory {
	if (!track) return "Website Redesign";
	const cat = track.category || "";
	const name = track.name || "";
	if (name.includes("سكراتش") || cat.includes("برمج")) return "Website Redesign";
	if (name.includes("بايثون") || name.includes("ذكاء") || name.includes("موبايل"))
		return "Mobile App";
	if (cat.includes("تسويق") || cat.includes("إداري")) return "Marketing Campaign";
	if (cat.includes("طبي") || cat.includes("تأهيل") || cat.includes("تربوي"))
		return "Product Launch";
	return "Project name";
}

interface ClassroomScheduleDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	classroom: ClassroomResponse;
	initialCategory?: SessionCategory;
	onScheduleSession: (newSession: ClassroomSessionEvent) => void;
}

export function ClassroomScheduleDialog({
	open,
	onOpenChange,
	classroom,
	initialCategory,
	onScheduleSession,
}: ClassroomScheduleDialogProps) {
	const [isFullScreen, setIsFullScreen] = useState(false);
	const [showNotice, setShowNotice] = useState(true);
	const [createMore, setCreateMore] = useState(false);
	const [whatsappNotify, setWhatsappNotify] = useState(true);

	// 1. جلب المسارات الفعلية المسجلة في المنصة من الـ API
	const { tracks: serverTracks, isLoading: isTracksLoading } = useTracks("", 1, 100);

	const platformTracks = useMemo(() => {
		if (serverTracks && serverTracks.length > 0) {
			return serverTracks;
		}
		return FALLBACK_PLATFORM_TRACKS;
	}, [serverTracks]);

	// 2. المسار التعليمي المختار (مسار واحد فقط - منع اختيار أكثر من مسار)
	const [selectedTrack, setSelectedTrack] = useState<TrackRow | null>(null);

	// 3. الموظف / المدرب المختار للجلسة من بين موظفي المسار المختار
	const [selectedTrainer, setSelectedTrainer] = useState<TrackTrainer | null>(null);

	// عند فتح النافذة أو توفر المسارات، نهيئ المسار الأول افتراضياً إذا لم يتم اختياره بعد
	useEffect(() => {
		if (open && !selectedTrack && platformTracks.length > 0) {
			const initialTrack = platformTracks[0];
			setSelectedTrack(initialTrack);
			if (initialTrack.trainers && initialTrack.trainers.length > 0) {
				setSelectedTrainer(initialTrack.trainers[0]);
			} else {
				setSelectedTrainer(null);
			}
		}
	}, [open, platformTracks, selectedTrack]);

	// قائمة موظفي المسار المختار
	const trackTrainers = useMemo(() => {
		return selectedTrack?.trainers ?? [];
	}, [selectedTrack]);

	// الطلاب المسجلون في هذا الفصل حصرياً
	const classroomStudents = useMemo(() => {
		return classroom.students || [];
	}, [classroom.students]);
	const enrolledStudentsCount = classroomStudents.length;

	// معالجة اختيار مسار تعليمي (اختيار فردي حصري)
	const handleSelectTrack = (track: TrackRow) => {
		setSelectedTrack(track);
		// تحديث الموظف التابع للمسار المختار تلقائياً
		if (track.trainers && track.trainers.length > 0) {
			setSelectedTrainer(track.trainers[0]);
			toast.success(
				`تم اختيار المسار: ${track.name} وتعيين المدرب: ${track.trainers[0].name}`,
			);
		} else {
			setSelectedTrainer(null);
			toast.success(`تم اختيار المسار: ${track.name}`);
		}
	};

	// معالجة حذف المسار
	const handleRemoveTrack = () => {
		setSelectedTrack(null);
		setSelectedTrainer(null);
		toast.info("تم إلغاء اختيار المسار");
	};

	// مكان التدريس
	const [teachingLocation, setTeachingLocation] = useState<
		"web_app" | "third_party" | "on_site"
	>("web_app");
	const [meetingUrl, setMeetingUrl] = useState(
		"https://meet.sanad-academy.com/session/SA-20261023-001",
	);
	const [roomName, setRoomName] = useState("معمل الحاسب 1");

	// الملاحظات
	const [notes, setNotes] = useState("");

	// الوقت والتاريخ
	const [startTime, setStartTime] = useState("10:00");
	const [endTime, setEndTime] = useState("11:30");

	// توليد أيام الدراسة الستة بناءً على اليوم الحالي والأيام القادمة
	const studyDays = useMemo(() => {
		const now = new Date();
		const days = [];
		for (let i = 0; i < 6; i++) {
			const d = new Date(now);
			d.setDate(now.getDate() + i);
			const pad = (n: number) => String(n).padStart(2, "0");
			days.push({
				date: d,
				dayNumber: d.getDate(),
				dayName: d.toLocaleDateString("ar-EG", { weekday: "short" }),
				isoDate: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
			});
		}
		return days;
	}, []);

	// اليوم المختار من قائمة الأيام
	const [selectedDayIndex, setSelectedDayIndex] = useState(0);

	// بيانات المعلم الافتراضي للفصل في حال عدم توفر مدرب للمسار
	const defaultTeacher = classroom.teachers?.[0];
	const teacherName = defaultTeacher?.name || "Yahyo Prayogo Diningrat";
	const teacherEmail = defaultTeacher?.email || "yahyopd@gmail.com";
	const teacherPhone = defaultTeacher?.phone || "+966 50 123 4567";

	// الموظف الفعلي المعروض (إما مدرب المسار المختار أو معلم الفصل)
	const activeTrainerName = selectedTrainer?.name || teacherName;
	const activeTrainerEmail = selectedTrainer?.email || teacherEmail;
	const activeTrainerPhone = selectedTrainer?.phone || teacherPhone;
	const activeTrainerRole =
		selectedTrainer?.role ||
		(selectedTrack ? `مدرب ${selectedTrack.name}` : "مدرب معتمد للمسار");
	const activeTrainerId = selectedTrainer?.id
		? selectedTrainer.id.length > 6
			? selectedTrainer.id.slice(0, 6)
			: selectedTrainer.id
		: "7781";

	// نسخ الرابط للحافظة
	const handleCopyUrl = (url: string) => {
		navigator.clipboard.writeText(url);
		toast.success("تم نسخ الرابط بنجاح");
	};

	// معالجة حفظ الجدولة
	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();

		const activeDay = studyDays[selectedDayIndex] || studyDays[0];
		const sessionTitle = selectedTrack ? selectedTrack.name : "جلسة تدريبية جديدة";
		const sessionCategory = initialCategory || getSessionCategoryForTrack(selectedTrack);

		const newSession: ClassroomSessionEvent = {
			id: `session-${Date.now()}`,
			title: sessionTitle,
			start: `${activeDay.isoDate}T${startTime}:00`,
			end: `${activeDay.isoDate}T${endTime}:00`,
			extendedProps: {
				category: sessionCategory,
				iconType: "chart",
				tag: "TI",
				status: "UPCOMING",
				bgClass:
					"bg-[#EEF2FF] dark:bg-indigo-950/40 border-[#C7D2FE] dark:border-indigo-800/60 text-[#3730A3] dark:text-indigo-200",
				iconColorClass: "text-indigo-600 dark:text-indigo-400",
				instructorName: activeTrainerName,
				room: teachingLocation === "on_site" ? roomName : "مكالمة عبر تطبيق الويب",
				notes: notes.trim() || undefined,
			},
		};

		onScheduleSession(newSession);
		toast.success(`تمت جدولة "${sessionTitle}" بنجاح في تقويم الفصل`);

		if (!createMore) {
			onOpenChange(false);
		} else {
			setNotes("");
			toast.info("جاهز لإضافة موعد آخر");
		}
	};

	return (
		<Dialog
			open={open}
			onOpenChange={onOpenChange}
		>
			<DialogContent
				showCloseButton={false}
				className={cn(
					"p-0 gap-0 overflow-hidden rounded-2xl border border-border/80 bg-background shadow-2xl transition-all duration-200 flex flex-col",
					isFullScreen
						? "!w-[98vw] !max-w-[98vw] !h-[95vh]"
						: "!w-[94vw] sm:!max-w-[1040px] md:!max-w-[1040px] lg:!max-w-[1040px] !max-w-[1040px] max-h-[92vh]",
				)}
				dir="rtl"
			>
				{/* ─── 1. ترويسة النافذة المنبثقة وشريط المسار (Breadcrumbs) ─── */}
				<div className="flex items-center justify-between px-6 py-4 border-b border-border/60 bg-card shrink-0">
					{/* مسار الخطوات والتبويب في الطرف الأيمن مطابق تماماً للتصميم */}
					<div className="flex items-center gap-2 text-xs text-muted-foreground select-none flex-wrap">
						<DialogTitle className="text-sm font-bold text-foreground inline-flex items-center gap-1 m-0">
							<span>جدولة</span>
						</DialogTitle>
						<span className="text-muted-foreground/40 text-xs font-bold">‹</span>
						<div className="flex items-center gap-1.5 text-purple-600 dark:text-purple-400 font-semibold">
							<IconSchool className="size-4" />
							<span>مسار تعليمي</span>
						</div>
						<span className="text-muted-foreground/40 text-xs font-bold">‹</span>
						<div className="flex items-center gap-1.5 text-muted-foreground font-medium">
							<IconCopy className="size-3.5" />
							<span>قالب</span>
						</div>
						<span className="text-muted-foreground/40 text-xs font-bold">‹</span>
						<div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-medium">
							<IconSparkles className="size-3.5" />
							<span>أنشئ مع مدير</span>
						</div>
					</div>

					{/* أزرار التحكم في الطرف الأيسر: تكبير وإغلاق */}
					<div className="flex items-center gap-1">
						<Button
							type="button"
							variant="ghost"
							size="icon"
							onClick={() => setIsFullScreen((prev) => !prev)}
							className="size-7 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
							title={isFullScreen ? "تصغير" : "ملء الشاشة"}
						>
							{isFullScreen ? (
								<IconArrowsMinimize className="size-4" />
							) : (
								<IconArrowsMaximize className="size-4" />
							)}
						</Button>
						<Button
							type="button"
							variant="ghost"
							size="icon"
							onClick={() => onOpenChange(false)}
							className="size-7 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
							title="إغلاق"
						>
							<IconX className="size-4" />
						</Button>
					</div>
				</div>

				{/* ─── 2. جسم النافذة المنقسم إلى عمودين عريضين (7 للنموذج الأيمن و 5 للمرشح الأيسر) ─── */}
				<form
					onSubmit={handleSubmit}
					className="flex-1 flex flex-col min-h-0 overflow-hidden"
				>
					<div className="flex-1 overflow-y-auto p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
						{/* ──── العمود الأيمن (تحديد المسار والجدولة والتفاصيل) يقع على اليمين في RTL ──── */}
						<div className="lg:col-span-7 space-y-5">
							{/* عنوان العمود */}
							<h3 className="text-sm sm:text-base font-bold text-foreground">
								حدد المسار التعليمي الذي يناسبك
							</h3>

							{/* مربع المسار التعليمي المختار أو الإضافة (يدعم اختيار مسار واحد فقط) */}
							<div className="rounded-2xl border border-border/80 bg-card p-4 space-y-3 shadow-2xs">
								<div className="flex items-center justify-between">
									<span className="text-xs font-medium text-muted-foreground">
										{selectedTrack ? "المسار التعليمي المحدد" : "لا يوجد مسارات محدده بعد"}
									</span>
									<DropdownMenu dir="rtl">
										<DropdownMenuTrigger asChild>
											<Button
												type="button"
												className="h-8.5 px-4 text-xs font-semibold rounded-xl bg-purple-600 hover:bg-purple-700 text-white cursor-pointer gap-1.5 transition-colors shadow-2xs"
											>
												<IconPlus className="size-3.5" />
												<span>
													{selectedTrack ? "تغيير المسار التعليمي" : "إضافة مسار تعليمي"}
												</span>
											</Button>
										</DropdownMenuTrigger>
										<DropdownMenuContent
											align="start"
											className="w-72 max-h-80 overflow-y-auto p-1.5"
										>
											<div className="px-2 py-1.5 border-b border-border/60 mb-1">
												<div className="text-xs font-bold text-foreground">
													المسارات المسجلة في المنصة
												</div>
												<div className="text-[10px] text-muted-foreground">
													اختر مساراً واحداً لجدولة الحصة
												</div>
											</div>

											{isTracksLoading ? (
												<div className="p-3 text-center text-xs text-muted-foreground">
													جاري تحميل المسارات...
												</div>
											) : platformTracks.length === 0 ? (
												<div className="p-3 text-center text-xs text-muted-foreground">
													لا توجد مسارات مسجلة
												</div>
											) : (
												platformTracks.map((t) => {
													const isSelected = selectedTrack?.id === t.id;
													return (
														<DropdownMenuItem
															key={t.id}
															onClick={() => handleSelectTrack(t)}
															className={cn(
																"flex items-center justify-between p-2.5 rounded-lg cursor-pointer transition-colors",
																isSelected
																	? "bg-purple-50 dark:bg-purple-950/50 font-bold text-purple-700 dark:text-purple-300"
																	: "hover:bg-muted text-foreground",
															)}
														>
															<div className="flex flex-col items-start gap-0.5 min-w-0">
																<span className="font-semibold text-xs truncate max-w-[210px]">
																	{t.name}
																</span>
																<span className="text-[10px] text-muted-foreground">
																	{t.coursesCount || 0} دورات · {t.duration || "غير محدد"} ·{" "}
																	{t.category || "عام"}
																</span>
																{t.trainers && t.trainers.length > 0 && (
																	<span className="text-[9px] text-purple-600 dark:text-purple-400 mt-0.5">
																		{t.trainers.length} موظف/مدرب مخصص
																	</span>
																)}
															</div>
															{isSelected && (
																<IconCheck className="size-4 text-purple-600 shrink-0" />
															)}
														</DropdownMenuItem>
													);
												})
											)}
										</DropdownMenuContent>
									</DropdownMenu>
								</div>

								{/* بطاقة المسار التعليمي المضاف مطابقة للصورة تماماً */}
								{selectedTrack && (
									<div className="flex items-center justify-between p-3.5 rounded-xl border border-border/80 bg-background/60 shadow-2xs">
										<div className="flex items-center gap-3 min-w-0">
											<div className="size-9 rounded-lg bg-purple-50 dark:bg-purple-950/60 flex items-center justify-center shrink-0 border border-purple-200 dark:border-purple-800/60 text-purple-600 dark:text-purple-400 font-mono font-bold text-xs">
												&gt;_
											</div>
											<div className="min-w-0">
												<div className="text-xs font-bold text-foreground truncate">
													{selectedTrack.name}
												</div>
												<div className="text-[11px] text-muted-foreground mt-0.5 flex items-center gap-1.5 flex-wrap">
													<span>{selectedTrack.category || "البرمجة والمنطق"}</span>
													<span>·</span>
													<span>{selectedTrack.coursesCount || 0} دورات</span>
													<span>·</span>
													<span>{selectedTrack.duration || "73 ساعة"}</span>
													{selectedTrack.locationLabel && (
														<>
															<span>·</span>
															<span className="text-purple-600 dark:text-purple-400 font-medium">
																{selectedTrack.locationLabel}
															</span>
														</>
													)}
												</div>
											</div>
										</div>

										<Button
											type="button"
											variant="outline"
											size="sm"
											onClick={handleRemoveTrack}
											className="h-7 px-3 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 border-rose-200 dark:border-rose-900/60 rounded-lg cursor-pointer font-medium"
										>
											حذف
										</Button>
									</div>
								)}
							</div>

							{/* مكان تدريس المسار */}
							<div className="space-y-2.5">
								<div className="text-xs font-bold text-foreground">مكان تدريس المسار</div>
								<div className="flex items-center gap-5 flex-wrap">
									<label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-foreground">
										<input
											type="radio"
											name="teachingLocation"
											value="web_app"
											checked={teachingLocation === "web_app"}
											onChange={() => setTeachingLocation("web_app")}
											className="accent-emerald-600 size-4 cursor-pointer"
										/>
										<span>مكالمة عبر تطبيق الويب</span>
									</label>
									<label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-muted-foreground hover:text-foreground">
										<input
											type="radio"
											name="teachingLocation"
											value="third_party"
											checked={teachingLocation === "third_party"}
											onChange={() => setTeachingLocation("third_party")}
											className="accent-purple-600 size-4 cursor-pointer"
										/>
										<span>مكالمة عبر طرف ثالث</span>
									</label>
									<label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-muted-foreground hover:text-foreground">
										<input
											type="radio"
											name="teachingLocation"
											value="on_site"
											checked={teachingLocation === "on_site"}
											onChange={() => setTeachingLocation("on_site")}
											className="accent-purple-600 size-4 cursor-pointer"
										/>
										<span>داخل الموقع</span>
									</label>
								</div>

								{/* إظهار الرابط أو القاعة عند تحديد مكالمة تطبيق الويب */}
								{teachingLocation === "web_app" && (
									<div className="flex items-center justify-between gap-2 p-2 px-3 rounded-xl border border-border/80 bg-card shadow-2xs">
										<Button
											type="button"
											variant="secondary"
											size="sm"
											onClick={() => handleCopyUrl(meetingUrl)}
											className="h-7 px-3 text-xs rounded-lg cursor-pointer bg-muted hover:bg-muted/80 text-foreground font-medium shrink-0"
										>
											نسخ
										</Button>
										<div
											className="flex items-center gap-2 min-w-0 flex-1 justify-end"
											dir="ltr"
										>
											<input
												type="text"
												value={meetingUrl}
												onChange={(e) => setMeetingUrl(e.target.value)}
												className="w-full bg-transparent text-purple-600 dark:text-purple-400 font-mono text-[11px] focus:outline-none text-right truncate"
											/>
											<div className="flex items-center gap-0.5 text-rose-500 shrink-0">
												<span className="h-3.5 w-0.5 bg-rose-500 rounded-full" />
												<span className="h-2 w-0.5 bg-rose-500 rounded-full" />
												<span className="h-4 w-0.5 bg-rose-500 rounded-full" />
											</div>
										</div>
									</div>
								)}

								{teachingLocation === "on_site" && (
									<div className="pt-1">
										<Input
											value={roomName}
											onChange={(e) => setRoomName(e.target.value)}
											placeholder="اسم القاعة أو المعمل (مثال: معمل الحاسب 1)"
											className="h-8.5 text-xs rounded-xl"
										/>
									</div>
								)}
							</div>

							{/* أيام الدراسة (مع أرقام الأيام وأسماء الأسبوع بالعربية من اليمين لليسار) */}
							<div className="space-y-2">
								<div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
									<span>أيام الدراسة</span>
									<IconInfoCircle className="size-3.5 text-muted-foreground/70" />
								</div>

								{/* شريط الأزرار المستطيلة للأيام */}
								<div
									className="flex items-center gap-2.5 overflow-x-auto pb-1"
									dir="rtl"
								>
									{studyDays.map((day, idx) => {
										const isSelected = selectedDayIndex === idx;
										return (
											<button
												key={day.isoDate}
												type="button"
												onClick={() => setSelectedDayIndex(idx)}
												className={cn(
													"flex flex-col items-center justify-center w-14 h-13 rounded-xl border transition-all cursor-pointer shadow-2xs select-none shrink-0",
													isSelected
														? "border-2 border-purple-600 bg-card text-purple-600 font-bold"
														: "border-border/80 bg-card hover:bg-muted/40 text-muted-foreground",
												)}
											>
												<span className="text-xs font-bold text-foreground">
													{day.dayNumber}
												</span>
												<span className="text-[10px] text-muted-foreground mt-0.5">
													{day.dayName}
												</span>
											</button>
										);
									})}
								</div>
							</div>

							{/* حقل الملاحظات الإضافية */}
							<div>
								<Textarea
									value={notes}
									onChange={(e) => setNotes(e.target.value)}
									placeholder="أضف ملاحظات..."
									className="text-xs rounded-xl min-h-[75px] bg-card border-border/80 resize-none p-3 shadow-2xs"
								/>
							</div>
						</div>

						{/* ──── العمود الأيسر (بيانات موظف / مدرب المسار المختار) يقع على اليسار في RTL ──── */}
						<div
							className="lg:col-span-5 space-y-4"
							dir="rtl"
						>
							{/* رأس البطاقة المصغرة للتعريف */}
							<div className="flex items-center gap-3 p-3.5 rounded-2xl border border-border/80 bg-card shadow-2xs">
								<div className="size-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800/60 flex items-center justify-center shrink-0 text-purple-600 dark:text-purple-400">
									<IconDeviceDesktop className="size-5" />
								</div>
								<div className="space-y-1.5 flex-1 min-w-0">
									<div className="text-xs font-bold text-foreground truncate">
										{selectedTrack ? selectedTrack.name : "جلسة تدريبية"}
									</div>
									<div className="text-[11px] text-muted-foreground truncate">
										{selectedTrack
											? `${selectedTrack.category} · ${selectedTrack.duration}`
											: "فصل افتراضي"}
									</div>
								</div>
							</div>

							{/* بطاقة الموظف / المدرب والمسار المختار */}
							<div className="rounded-2xl border border-border/80 bg-card p-4 space-y-3.5 shadow-2xs text-right">
								<div className="flex items-center justify-between">
									<div className="flex items-center gap-2 text-xs font-bold text-foreground">
										<IconId className="size-4 text-purple-600" />
										<span>بيانات موظف / مدرب المسار</span>
									</div>
									{trackTrainers.length > 1 && (
										<span className="text-[10px] font-semibold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/50 px-2 py-0.5 rounded-full border border-purple-200 dark:border-purple-800/60">
											{trackTrainers.length} موظفين مخصصين
										</span>
									)}
								</div>

								{/* ملف الموظف */}
								<div className="flex items-center gap-3">
									<div className="size-11 rounded-full bg-linear-to-tr from-purple-600 to-indigo-500 text-white font-bold flex items-center justify-center text-xs shrink-0 shadow-2xs ring-2 ring-purple-100 dark:ring-purple-900/40">
										{activeTrainerName.slice(0, 2)}
									</div>
									<div className="min-w-0 flex-1 space-y-1">
										<div className="flex items-center gap-1.5">
											<span className="text-xs font-bold text-foreground truncate">
												{activeTrainerName}
											</span>
											<span
												className="text-sky-500 text-xs font-bold"
												title="موظف معتمد"
											>
												✓
											</span>
										</div>
										<div className="flex items-center gap-2 text-[10px] text-muted-foreground flex-wrap">
											<span className="px-1.5 py-0.5 rounded bg-muted text-[10px] font-mono">
												معرف الموظف: #{activeTrainerId}
											</span>
											<span className="text-blue-500 hover:underline cursor-pointer truncate">
												{activeTrainerEmail}
											</span>
											<span className="text-blue-500 hover:underline cursor-pointer truncate">
												{activeTrainerPhone}
											</span>
										</div>
									</div>
								</div>

								{/* صندوق المسار والوظيفة بالشريط البنفسجي الجانبي على اليمين */}
								<div className="rounded-xl border border-border/80 border-r-[3.5px] border-r-purple-600 bg-background/60 p-3 space-y-1.5">
									<div className="text-xs font-bold text-foreground">{activeTrainerRole}</div>
									<div className="flex items-center gap-2 text-[10px] text-muted-foreground flex-wrap">
										<span className="px-1.5 py-0.5 rounded bg-muted">
											المسار: #{selectedTrack?.code || "TRK-01"}
										</span>
										<span className="px-1.5 py-0.5 rounded bg-muted">
											التصنيف: {selectedTrack?.category || "تعليم وتدريب"}
										</span>
										<span className="px-1.5 py-0.5 rounded bg-muted">
											الدورات: {selectedTrack?.coursesCount || 0} دورات
										</span>
										<span className="px-1.5 py-0.5 rounded bg-muted">
											المدة: {selectedTrack?.duration || "غير محدد"}
										</span>
									</div>
								</div>
							</div>

							{/* معلومات المقابلة / الجلسة */}
							<div className="rounded-2xl border border-border/80 bg-card p-4 space-y-3.5 shadow-2xs text-right">
								<div className="flex items-center gap-2 text-xs font-bold text-foreground">
									<IconCalendarEvent className="size-4 text-purple-600" />
									<span>معلومات الجلسة والتدريب</span>
								</div>

								<div className="space-y-3 text-xs">
									{/* المشاركون */}
									<div className="flex items-center gap-3">
										<div className="flex items-center gap-2 w-24 shrink-0 text-muted-foreground">
											<IconUsers className="size-4 text-muted-foreground/70" />
											<span className="text-[11px] font-medium">المشاركون</span>
										</div>
										<div className="flex flex-col gap-1 flex-1 min-w-0">
											<div className="flex items-center gap-1.5 min-w-0">
												<span className="font-semibold text-foreground text-xs truncate">
													{activeTrainerName}
												</span>
												<span className="text-muted-foreground text-[11px]">
													+ {enrolledStudentsCount}{" "}
													{enrolledStudentsCount === 1
														? "طالب مسجل بالفصل"
														: "طلاب مسجلين بالفصل"}
												</span>
											</div>
											{classroomStudents.length > 0 && (
												<div className="flex items-center -space-x-1 rtl:space-x-reverse pt-0.5">
													{classroomStudents.slice(0, 5).map((s, idx) => (
														<div
															key={s.id || idx}
															className="size-5 rounded-full border border-background bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 text-[9px] font-bold flex items-center justify-center shrink-0 shadow-2xs"
															title={s.name}
														>
															{s.name ? s.name.slice(0, 1) : "ط"}
														</div>
													))}
													{classroomStudents.length > 5 && (
														<span className="text-[10px] text-muted-foreground font-mono mr-1.5">
															+{classroomStudents.length - 5}
														</span>
													)}
												</div>
											)}
										</div>
									</div>

									{/* المكان / الرابط */}
									<div className="flex items-center gap-3">
										<div className="flex items-center gap-2 w-24 shrink-0 text-muted-foreground">
											<IconMapPin className="size-4 text-muted-foreground/70" />
											<span className="text-[11px] font-medium">الموقع / الرابط</span>
										</div>
										<div
											className="flex items-center justify-between gap-1 flex-1 bg-muted/40 border border-border/70 px-2.5 py-1 rounded-lg text-[11px] text-blue-600 dark:text-blue-400 font-mono"
											dir="ltr"
										>
											<span className="truncate">
												{teachingLocation === "on_site" ? roomName : meetingUrl}
											</span>
											<button
												type="button"
												onClick={() =>
													handleCopyUrl(teachingLocation === "on_site" ? roomName : meetingUrl)
												}
												className="text-muted-foreground hover:text-foreground cursor-pointer shrink-0 ml-1"
												title="نسخ الرابط"
											>
												<IconCopy className="size-3.5" />
											</button>
										</div>
									</div>

									{/* الملاحظة */}
									<div className="flex items-center gap-3">
										<div className="flex items-center gap-2 w-24 shrink-0 text-muted-foreground">
											<IconNotes className="size-4 text-muted-foreground/70" />
											<span className="text-[11px] font-medium">ملاحظات</span>
										</div>
										<div className="text-[11px] text-muted-foreground truncate flex-1">
											{notes.trim() || `جلسة تدريبية لمسار ${selectedTrack?.name || "الفصل"}`}
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>

					{/* ─── 3. شريط التنبيه الأصفر الخاص بتأثير الجدولة ─── */}
					{showNotice && (
						<div className="px-6 py-2.5 bg-[#FFFBEB] dark:bg-amber-950/40 border-t border-b border-[#FDE68A] dark:border-amber-900/60 text-xs text-[#92400E] dark:text-amber-300 flex items-center justify-between gap-3 shrink-0">
							<div className="flex items-center gap-2">
								<span className="font-medium leading-relaxed">
									تأثير الجدولة: يراعي سند بوت الإجازات وأيام عمل الفصل، ويحدد تاريخ النهاية
									تلقائياً بناءً على تاريخ البداية وجدول الدراسة.
								</span>
							</div>
							<button
								type="button"
								onClick={() => setShowNotice(false)}
								className="text-amber-700 dark:text-amber-400 hover:text-amber-900 dark:hover:text-amber-200 p-1 rounded-md shrink-0 cursor-pointer"
								title="إخفاء التنبيه"
							>
								<IconX className="size-3.5" />
							</button>
						</div>
					)}

					{/* ─── 4. تذييل النافذة المنبثقة وأزرار الإجراءات السفلية ─── */}
					<div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-3.5 border-t border-border/60 bg-card shrink-0">
						{/* الطرف الأيمن: أزرار البداية، موظفي المسار المختار، الطلاب، وخيار أنشئ المزيد */}
						<div className="flex items-center gap-2 flex-wrap">
							{/* زر البداية مع إمكانية تعديل الوقت */}
							<DropdownMenu dir="rtl">
								<DropdownMenuTrigger asChild>
									<button
										type="button"
										className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border/80 bg-background hover:bg-muted/50 text-xs text-foreground font-medium cursor-pointer transition-colors shadow-2xs"
										title="تغيير وقت البدء والانتهاء"
									>
										<IconClock className="size-3.5 text-muted-foreground" />
										<span>البداية:</span>
										<span className="font-bold text-purple-600 dark:text-purple-400">
											{startTime}
										</span>
									</button>
								</DropdownMenuTrigger>
								<DropdownMenuContent
									align="start"
									className="w-48 p-2.5 space-y-2"
								>
									<div className="text-xs font-semibold text-foreground">وقت الحصة</div>
									<div className="space-y-1">
										<Label className="text-[10px] text-muted-foreground">وقت البدء</Label>
										<Input
											type="time"
											value={startTime}
											onChange={(e) => setStartTime(e.target.value)}
											className="h-8 text-xs rounded-lg"
										/>
									</div>
									<div className="space-y-1">
										<Label className="text-[10px] text-muted-foreground">وقت الانتهاء</Label>
										<Input
											type="time"
											value={endTime}
											onChange={(e) => setEndTime(e.target.value)}
											className="h-8 text-xs rounded-lg"
										/>
									</div>
								</DropdownMenuContent>
							</DropdownMenu>

							{/* زر موظفي / مدربي المسار المختار (يعرض الموظفين الخاصين بالمسار المختار) */}
							<DropdownMenu dir="rtl">
								<DropdownMenuTrigger asChild>
									<button
										type="button"
										className={cn(
											"flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer transition-colors shadow-2xs select-none",
											selectedTrainer
												? "border-purple-200 dark:border-purple-900/60 bg-purple-50/60 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300 hover:bg-purple-100/70"
												: "border-border/80 bg-background text-foreground hover:bg-muted/50",
										)}
										title={
											selectedTrack
												? "تحديد موظف/مدرب المسار للجلسة"
												: "حدد مساراً أولاً لاختيار موظفيه"
										}
									>
										<IconUser className="size-3.5 text-purple-600 dark:text-purple-400" />
										<span>المدرب:</span>
										<span className="font-bold truncate max-w-[130px] text-foreground">
											{activeTrainerName}
										</span>
										<IconChevronDown className="size-3 text-muted-foreground ml-0.5" />
									</button>
								</DropdownMenuTrigger>
								<DropdownMenuContent
									align="start"
									className="w-72 p-2 space-y-1.5"
								>
									<div className="px-2 py-1.5 border-b border-border/60">
										<div className="text-xs font-bold text-foreground">
											موظفو ومدربو المسار المختار
										</div>
										<div className="text-[10px] text-muted-foreground truncate mt-0.5">
											{selectedTrack ? selectedTrack.name : "لم يتم تحديد مسار بعد"}
										</div>
									</div>

									{!selectedTrack ? (
										<div className="p-3 text-center text-xs text-muted-foreground">
											يرجى تحديد مسار تعليمي أولاً لعرض الموظفين المخصصين له
										</div>
									) : trackTrainers.length === 0 ? (
										<div className="p-3 text-center text-xs text-muted-foreground space-y-1">
											<div>لا يوجد موظفون مسجلون لهذا المسار حالياً</div>
											<div className="text-[10px] text-muted-foreground/70">
												يتم استخدام معلم الفصل الافتراضي ({teacherName})
											</div>
										</div>
									) : (
										<div className="space-y-1 max-h-56 overflow-y-auto">
											{trackTrainers.map((trainer) => {
												const isSelected = activeTrainerId === trainer.id;
												return (
													<button
														key={trainer.id}
														type="button"
														onClick={() => {
															setSelectedTrainer(trainer);
															toast.success(`تم اختيار المدرب: ${trainer.name}`);
														}}
														className={cn(
															"w-full flex items-center justify-between p-2 rounded-lg text-right text-xs transition-colors cursor-pointer",
															isSelected
																? "bg-purple-100/70 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 font-bold"
																: "hover:bg-muted text-foreground",
														)}
													>
														<div className="flex items-center gap-2.5 min-w-0">
															<div className="size-7 rounded-full bg-linear-to-tr from-purple-600 to-indigo-500 text-white font-bold flex items-center justify-center text-[10px] shrink-0">
																{trainer.name.slice(0, 2)}
															</div>
															<div className="min-w-0 text-right">
																<div className="truncate text-xs font-semibold">
																	{trainer.name}
																</div>
																<div className="text-[10px] text-muted-foreground truncate">
																	{trainer.role || "مدرب معتمد"} ·{" "}
																	{trainer.phone || "بدون هاتف"}
																</div>
															</div>
														</div>
														{isSelected && (
															<IconCheck className="size-4 text-purple-600 shrink-0 mr-1.5" />
														)}
													</button>
												);
											})}
										</div>
									)}
								</DropdownMenuContent>
							</DropdownMenu>

							{/* زر الطلاب المسجلين في هذا الفصل حصرياً */}
							<DropdownMenu dir="rtl">
								<DropdownMenuTrigger asChild>
									<button
										type="button"
										className={cn(
											"flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer transition-colors shadow-2xs select-none",
											enrolledStudentsCount > 0
												? "border-border/80 bg-background hover:bg-muted/50 text-foreground"
												: "border-border/60 bg-muted/30 text-muted-foreground",
										)}
										title="عرض الطلاب المسجلين في هذا الفصل"
									>
										<IconUsers className="size-3.5 text-purple-600 dark:text-purple-400" />
										<span>الطلاب:</span>
										<span className="font-bold text-foreground">
											{enrolledStudentsCount} طالب
										</span>
										<IconChevronDown className="size-3 text-muted-foreground ml-0.5" />
									</button>
								</DropdownMenuTrigger>
								<DropdownMenuContent
									align="start"
									className="w-72 p-2 space-y-1.5"
								>
									<div className="px-2 py-1.5 border-b border-border/60">
										<div className="text-xs font-bold text-foreground">
											الطلاب المسجلون في الفصل
										</div>
										<div className="text-[10px] text-muted-foreground truncate mt-0.5">
											{classroom.name} · {enrolledStudentsCount} طالب مسجل
										</div>
									</div>

									{classroomStudents.length === 0 ? (
										<div className="p-3 text-center text-xs text-muted-foreground space-y-1">
											<div>لا يوجد طلاب مسجلون في هذا الفصل حتى الآن</div>
											<div className="text-[10px] text-muted-foreground/70">
												يمكنك تعيين طلاب للفصل من تبويب "الطلاب"
											</div>
										</div>
									) : (
										<div className="space-y-1 max-h-56 overflow-y-auto">
											{classroomStudents.map((student, idx) => (
												<div
													key={student.id || idx}
													className="flex items-center justify-between p-2 rounded-lg text-right text-xs hover:bg-muted/60 transition-colors"
												>
													<div className="flex items-center gap-2.5 min-w-0">
														<div className="size-7 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 font-bold flex items-center justify-center text-[10px] shrink-0 border border-purple-200 dark:border-purple-800/60">
															{student.name ? student.name.slice(0, 2) : "ط"}
														</div>
														<div className="min-w-0 text-right">
															<div className="truncate text-xs font-semibold text-foreground">
																{student.name}
															</div>
															<div className="text-[10px] text-muted-foreground truncate">
																كود: #{student.code || student.id?.slice(0, 5) || idx + 1}
																{student.gender &&
																	` · ${student.gender === "MALE" || student.gender === "ذكر" ? "ذكر" : "أنثى"}`}
															</div>
														</div>
													</div>
													<span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-mono shrink-0">
														مسجل
													</span>
												</div>
											))}
										</div>
									)}
								</DropdownMenuContent>
							</DropdownMenu>

							{/* خيار أنشئ المزيد */}
							<div className="flex items-center gap-1.5 mr-2">
								<Checkbox
									id="create-more"
									checked={createMore}
									onCheckedChange={(c) => setCreateMore(Boolean(c))}
								/>
								<Label
									htmlFor="create-more"
									className="text-xs cursor-pointer select-none font-medium"
								>
									أنشئ المزيد
								</Label>
							</div>
						</div>

						{/* الطرف الأيسر: إشعار الواتساب وزر "جدولة" */}
						<div className="flex items-center gap-4">
							<div className="flex items-center gap-2">
								<Switch
									id="whatsapp-notify"
									checked={whatsappNotify}
									onCheckedChange={setWhatsappNotify}
								/>
								<Label
									htmlFor="whatsapp-notify"
									className="text-xs cursor-pointer select-none font-medium text-muted-foreground"
								>
									إشعار عبر الواتساب
								</Label>
							</div>

							<Button
								type="submit"
								className="h-9 px-6 text-xs font-semibold rounded-xl bg-purple-600 hover:bg-purple-700 text-white cursor-pointer gap-1.5 transition-colors shadow-2xs"
							>
								<IconCalendarPlus className="size-3.5" />
								<span>جدولة</span>
							</Button>
						</div>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
}
