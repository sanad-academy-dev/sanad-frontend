import {
	IconAlertCircle,
	IconAlertTriangle,
	IconArrowsMaximize,
	IconArrowsMinimize,
	IconCalendar,
	IconCalendarEvent,
	IconCalendarPlus,
	IconCheck,
	IconChevronDown,
	IconCopy,
	IconDeviceDesktop,
	IconExternalLink,
	IconId,
	IconInfoCircle,
	IconLink,
	IconMapPin,
	IconNotes,
	IconPlus,
	IconRefresh,
	IconSchool,
	IconSparkles,
	IconUser,
	IconUserPlus,
	IconUsers,
	IconX,
} from "@tabler/icons-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { SanadLogo } from "@/components/common/sanad-logo";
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
import { usePatients } from "@/features/services/patients/hooks/use-patients";
import { useStaff } from "@/features/services/staff/hooks/use-staff";
import { AssignTrackStaffSheet } from "@/features/services/training/components/assign-track-staff-sheet";
import type { TrackRow } from "@/features/services/training/components/tracks-view";
import { useAssignTrackStaff, useTracks } from "@/features/services/training/hooks/use-tracks";
import { cn } from "@/lib/utils";
import type {
	ClassroomResponse,
	ClassroomSessionResponse,
} from "@/server/classrooms/classrooms.type";
import {
	useAllClinicSessions,
	useClassroomSessions,
	useCreateClassroomSessions,
	useUpdateClassroomSession,
} from "../hooks/use-classroom-sessions";
import {
	buildPlatformMeetingUrl,
	type CalendarEventInput,
	type CalendarProviderId,
	EASY_CALENDAR_PROVIDERS,
	generatePlatformRoomCode,
	loadSavedCalendarProviders,
	saveCalendarProviders,
	syncCalendarWithProvider,
} from "../utils/calendar-sync";
import { CalendarProviderLogo } from "./calendar-provider-logo";
import {
	ARABIC_MONTHS,
	ClassroomCalendarPicker,
	type TimeSlotOption,
} from "./classroom-calendar-picker";
import {
	BUILTIN_REAL_TRACK_STRUCTURES,
	buildCurriculumSchedule,
	type CurriculumCourseMeta,
	loadTrackCourseDetails,
} from "./classroom-schedule-curriculum";
import {
	ClassroomScheduleStudentsDialog,
	DEFAULT_QUALIFIED_STUDENTS,
	type StudentScheduleRow,
} from "./classroom-schedule-students-dialog";
import { ClassroomScheduleTimelinePanel } from "./classroom-schedule-timeline-panel";
import type { ClassroomSessionEvent, SessionCategory } from "./tabs/classroom-schedule-tab";

export type TrackTrainer = NonNullable<TrackRow["trainers"]>[number];

// قائمة مسارات المنصة التعليمية الحقيقية المعتمدة لتمكين اختبار الجدولة الشامل بدقة
export const FALLBACK_PLATFORM_TRACKS: TrackRow[] = [
	{
		id: "trk-scratch-001",
		code: "TRK-SCRATCH",
		name: "مسار تأسيس البرمجة سكراتش",
		category: "البرمجة والمنطق",
		coursesCount: 9,
		locationMode: "ONLINE",
		locationLabel: "عن بُعد",
		duration: "73 ساعة",
		studentsCount: 24,
		rating: 4.9,
		reviewsCount: 32,
		price: 850,
		revenue: 20400,
		status: "ACTIVE",
		description:
			"تأسيس المبادئ المنطقية والبرمجية عبر بيئة سكراتش التفاعلية للأطفال والناشئين — 3 مستويات و9 دورات تدريبية",
		notes: `[track_structure:${JSON.stringify(BUILTIN_REAL_TRACK_STRUCTURES["trk-scratch-001"])}]`,
		trainers: [
			{
				id: "cmvx354",
				name: "د. ريم فهد الدوسري",
				role: "مشرف أكاديمي ومدرب معتمد",
				email: "dossary.5902@sanad.academy",
				phone: "+966551122336",
				branch: "الفرع الرئيسي",
				employmentType: "دوام كامل",
				active: true,
			},
			{
				id: "trn-02",
				name: "م. طارق عبد العزيز النجار",
				role: "مهندس برمجيات ومدرب ذكاء اصطناعي",
				email: "tariq.najjar@sanad.edu.sa",
				phone: "+966 54 222 3344",
				branch: "الفرع الرئيسي",
				employmentType: "دوام كامل",
				active: true,
			},
		],
	},
	{
		id: "trk-rawan-001",
		code: "PR-94",
		name: "مسار روان (البرمجة والمنطق)",
		category: "البرمجة والمنطق",
		coursesCount: 2,
		locationMode: "ONLINE",
		locationLabel: "عن بُعد",
		duration: "6 أشهر",
		studentsCount: 8,
		rating: 4.9,
		reviewsCount: 16,
		price: 1200,
		revenue: 9600,
		status: "ACTIVE",
		description:
			"مسار متكامل في التفكير المنطقي وأسس البرمجة وتطوير التطبيقات التفاعلية الموجهة للناشئين",
		notes: `[track_structure:${JSON.stringify(BUILTIN_REAL_TRACK_STRUCTURES["trk-rawan-001"])}]`,
		trainers: [
			{
				id: "cmvx354",
				name: "د. ريم فهد الدوسري",
				role: "مشرف أكاديمي ومدرب معتمد",
				email: "dossary.5902@sanad.academy",
				phone: "+966551122336",
				branch: "الفرع الرئيسي",
				employmentType: "دوام كامل",
				active: true,
			},
			{
				id: "trn-02",
				name: "م. طارق عبد العزيز النجار",
				role: "مهندس برمجيات ومدرب ذكاء اصطناعي",
				email: "tariq.najjar@sanad.edu.sa",
				phone: "+966 54 222 3344",
				branch: "الفرع الرئيسي",
				employmentType: "دوام كامل",
				active: true,
			},
		],
	},
	{
		id: "trk-ai-002",
		code: "TRK-AI-102",
		name: "مسار الذكاء الاصطناعي وتطبيقاته",
		category: "الذكاء الاصطناعي",
		coursesCount: 2,
		locationMode: "HYBRID",
		locationLabel: "هجين",
		duration: "4 أشهر",
		studentsCount: 12,
		rating: 5.0,
		reviewsCount: 24,
		price: 1500,
		revenue: 18000,
		status: "ACTIVE",
		description: "برنامج احترافي لدراسة بايثون وتعلم الآلة وتطبيقات النماذج الذكية التوليدية",
		notes: `[track_structure:${JSON.stringify(BUILTIN_REAL_TRACK_STRUCTURES["trk-ai-002"])}]`,
		trainers: [
			{
				id: "trn-02",
				name: "م. طارق عبد العزيز النجار",
				role: "مهندس برمجيات ومدرب ذكاء اصطناعي",
				email: "tariq.najjar@sanad.edu.sa",
				phone: "+966 54 222 3344",
				branch: "الفرع الرئيسي",
				employmentType: "دوام كامل",
				active: true,
			},
			{
				id: "trn-03",
				name: "د. هدى سليمان الحربي",
				role: "أستاذة علوم الحاسب والذكاء الاصطناعي",
				email: "huda.alharbi@sanad.edu.sa",
				phone: "+966 55 888 1234",
				branch: "فرع الرياض",
				employmentType: "دوام جزئي",
				active: true,
			},
		],
	},
	{
		id: "trk-robotics-003",
		code: "TRK-ROB-103",
		name: "مسار الروبوتكس والأنظمة الذكية",
		category: "الروبوتيكس",
		coursesCount: 2,
		locationMode: "IN_PERSON",
		locationLabel: "حضوري",
		duration: "3 أشهر",
		studentsCount: 10,
		rating: 4.9,
		reviewsCount: 19,
		price: 1350,
		revenue: 13500,
		status: "ACTIVE",
		description: "بناء الروبوتات وبرمجة المتحكمات المدمجة وأجهزة الاستشعار وإنترنت الأشياء",
		notes: `[track_structure:${JSON.stringify(BUILTIN_REAL_TRACK_STRUCTURES["trk-robotics-003"])}]`,
		trainers: [
			{
				id: "trn-04",
				name: "م. عبد الله سامي الخالدي",
				role: "مهندس ميكاترونكس وروبوتيكس",
				email: "abdullah.khaldi@sanad.edu.sa",
				phone: "+966 50 777 6655",
				branch: "الفرع الرئيسي",
				employmentType: "دوام كامل",
				active: true,
			},
			{
				id: "trn-05",
				name: "أ. منيرة سلطان القحطاني",
				role: "مدربة أنظمة ذكية وIoT",
				email: "monira.alqahtani@sanad.edu.sa",
				phone: "+966 56 333 4455",
				branch: "فرع الرياض",
				employmentType: "دوام كامل",
				active: true,
			},
		],
	},
	{
		id: "trk-web-004",
		code: "TRK-WEB-104",
		name: "مسار تطوير مواقع الويب الشامل",
		category: "البرمجة والمنطق",
		coursesCount: 2,
		locationMode: "ONLINE",
		locationLabel: "عن بُعد",
		duration: "6 أشهر",
		studentsCount: 15,
		rating: 4.8,
		reviewsCount: 21,
		price: 1400,
		revenue: 21000,
		status: "ACTIVE",
		description: "هندسة واجهات الويب الحديثة بـ React وبناء الخوادم وقواعد البيانات المتكاملة",
		notes: `[track_structure:${JSON.stringify(BUILTIN_REAL_TRACK_STRUCTURES["trk-web-004"])}]`,
		trainers: [
			{
				id: "trn-06",
				name: "م. عمر فهد الغامدي",
				role: "مهندس برمجيات رئيسي",
				email: "omar.alghamdi@sanad.edu.sa",
				phone: "+966 50 111 2233",
				branch: "الفرع الرئيسي",
				employmentType: "دوام كامل",
				active: true,
			},
			{
				id: "trn-07",
				name: "أ. ريم عبد الله المنصور",
				role: "مهندسة واجهات وتجربة مستخدم",
				email: "reem.almansour@sanad.edu.sa",
				phone: "+966 56 777 8899",
				branch: "فرع جدة",
				employmentType: "دوام كامل",
				active: true,
			},
		],
	},
	{
		id: "trk-game-005",
		code: "TRK-GAM-105",
		name: "مسار تطوير الألعاب الإلكترونية",
		category: "تطوير الألعاب",
		coursesCount: 1,
		locationMode: "HYBRID",
		locationLabel: "هجين",
		duration: "4 أشهر",
		studentsCount: 11,
		rating: 4.9,
		reviewsCount: 17,
		price: 1300,
		revenue: 14300,
		status: "ACTIVE",
		description: "تصميم وتطوير الألعاب ثنائية وثلاثية الأبعاد وفيزياء الحركة والرسوميات",
		notes: `[track_structure:${JSON.stringify(BUILTIN_REAL_TRACK_STRUCTURES["trk-game-005"])}]`,
		trainers: [
			{
				id: "trn-08",
				name: "م. بدر خالد العتيبي",
				role: "مطور ألعاب ثلاثية الأبعاد",
				email: "badr.alotaibi@sanad.edu.sa",
				phone: "+966 54 999 8877",
				branch: "الفرع الرئيسي",
				employmentType: "دوام كامل",
				active: true,
			},
		],
	},
	{
		id: "trk-data-006",
		code: "TRK-DAT-106",
		name: "مسار تحليل البيانات وذكاء الأعمال",
		category: "تحليل البيانات",
		coursesCount: 1,
		locationMode: "ONLINE",
		locationLabel: "عن بُعد",
		duration: "3 أشهر",
		studentsCount: 9,
		rating: 5.0,
		reviewsCount: 14,
		price: 1250,
		revenue: 11250,
		status: "ACTIVE",
		description: "استخراج البيانات المتقدم بـ SQL وبناء لوحات التحكم التفاعلية ودعم القرار",
		notes: `[track_structure:${JSON.stringify(BUILTIN_REAL_TRACK_STRUCTURES["trk-data-006"])}]`,
		trainers: [
			{
				id: "trn-09",
				name: "د. هناء عبد العزيز السالم",
				role: "مستشارة ذكاء أعمال وتحليل بيانات",
				email: "hana.alsalem@sanad.edu.sa",
				phone: "+966 55 444 3322",
				branch: "فرع الرياض",
				employmentType: "دوام كامل",
				active: true,
			},
		],
	},
];

// دالة مساعدة لاستخراج النصوص بأمان ومنع تمرير الكائنات كأبناء React

function getDisplayName(val: unknown, fallback = ""): string {
	if (!val) return fallback;
	if (typeof val === "string") return val;
	if (typeof val === "number") return String(val);
	if (typeof val === "object" && val !== null) {
		if ("name" in val && typeof (val as { name?: unknown }).name === "string") {
			return (val as { name: string }).name;
		}
		if ("title" in val && typeof (val as { title?: unknown }).title === "string") {
			return (val as { title: string }).title;
		}
		if ("label" in val && typeof (val as { label?: unknown }).label === "string") {
			return (val as { label: string }).label;
		}
	}

	return fallback;
}

// دالة ربط تصنيف المسار بألوان جدول الفصل المعتمدة
function getSessionCategoryForTrack(track?: TrackRow | null): SessionCategory {
	if (!track) return "عام وتأسيسي";
	const cat = getDisplayName(track.category);
	const name = track.name || "";
	if (
		name.includes("روان") ||
		cat.includes("برمج") ||
		name.includes("برمج") ||
		name.includes("ويب")
	)
		return "البرمجة والمنطق";
	if (name.includes("بايثون") || name.includes("ذكاء") || cat.includes("ذكاء"))
		return "الذكاء الاصطناعي";
	if (name.includes("روبوت") || cat.includes("روبوت") || name.includes("أردوينو"))
		return "الروبوتيكس";
	if (name.includes("ألعاب") || cat.includes("ألعاب")) return "تطوير الألعاب";
	if (name.includes("بيانات") || cat.includes("بيانات")) return "تحليل البيانات";
	return "عام وتأسيسي";
}

export interface EditingClassroomSessionData {
	id: string;
	title: string;
	start: string;
	end?: string;
	trackId?: string | null;
	trackName?: string | null;
	category?: SessionCategory;
	status?: "UPCOMING" | "COMPLETED" | "CANCELLED";
	instructorId?: string | null;
	instructorName?: string | null;
	locationMode?: "web_app" | "third_party" | "on_site" | string;
	meetingUrl?: string | null;
	roomName?: string | null;
	notes?: string | null;
	whatsappNotify?: boolean;
	isRecurring?: boolean;
	studentIds?: string[];
}

interface ClassroomScheduleDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	classroom: ClassroomResponse;
	initialCategory?: SessionCategory;
	onScheduleSession: (newSession: ClassroomSessionEvent) => void;
	editingSession?: EditingClassroomSessionData | null;
	onSessionUpdated?: (updatedSession: ClassroomSessionResponse) => void;
}

export function ClassroomScheduleDialog({
	open,
	onOpenChange,
	classroom,
	initialCategory,
	onScheduleSession,
	editingSession = null,
	onSessionUpdated,
}: ClassroomScheduleDialogProps) {
	const [isFullScreen, setIsFullScreen] = useState(false);
	const [showNotice, setShowNotice] = useState(true);
	const [dismissedConflictKey, setDismissedConflictKey] = useState<string | null>(null);
	const [createMore, setCreateMore] = useState(false);
	const [whatsappNotify, setWhatsappNotify] = useState(true);

	// 1. جلب المسارات الفعلية المسجلة في المنصة من الـ API
	const { tracks: serverTracks, isLoading: isTracksLoading } = useTracks("", 1, 100);

	// جلب موظفي المنصة لإتاحة تعيينهم للمسارات
	const { staff: platformStaff } = useStaff();
	const { mutate: assignTrackStaff } = useAssignTrackStaff();
	const createSessionsMutation = useCreateClassroomSessions(classroom.id);
	const updateSessionMutation = useUpdateClassroomSession(classroom.id);

	// جلب جلسات الفصل الدراسي المسجلة في الباك إند وجلسات المنصة الشاملة لفحص التعارضات الفعلية
	const { sessions: existingSessions } = useClassroomSessions(classroom.id);
	const { sessions: allClinicSessions } = useAllClinicSessions(undefined, open);
	const { patients: platformPatients } = usePatients();

	// دمج الجلسات لفحص التعارضات المباشرة (مع استثناء الجلسة الجاري تعديلها حتى لا تتعارض مع نفسها)
	const allCombinedSessions = useMemo(() => {
		const map = new Map<string, ClassroomSessionResponse>();
		if (allClinicSessions && allClinicSessions.length > 0) {
			for (const s of allClinicSessions) {
				if (s.id && s.id !== editingSession?.id) map.set(s.id, s);
			}
		}
		if (existingSessions && existingSessions.length > 0) {
			for (const s of existingSessions) {
				if (s.id && s.id !== editingSession?.id) map.set(s.id, s);
			}
		}
		return Array.from(map.values());
	}, [allClinicSessions, existingSessions, editingSession?.id]);

	// حالة السايد شيت الرسمي لتعيين وإضافة موظفين للمسار المختار (Side Sheet مطابق للدورات والمسارات)
	const [isStaffSheetOpen, setIsStaffSheetOpen] = useState(false);

	// حالة توسع النافذة وعرض الخط الزمني لجلسات المسار المجدولة مطابق للصورة
	const [isExpandedWithTimeline, setIsExpandedWithTimeline] = useState(false);

	const platformTracks = useMemo(() => {
		if (serverTracks && serverTracks.length > 0) {
			return serverTracks;
		}
		return FALLBACK_PLATFORM_TRACKS;
	}, [serverTracks]);

	// مرجع لحاوية التمرير لضبط الموضع للأعلى دائماً عند فتح النافذة ومنع الاقتصاص
	const scrollContainerRef = useRef<HTMLDivElement | null>(null);
	const platformTracksRef = useRef(platformTracks);
	platformTracksRef.current = platformTracks;
	const platformStaffRef = useRef(platformStaff);
	platformStaffRef.current = platformStaff;
	const hasHydratedEditTrackRef = useRef(false);

	// 2. المسار التعليمي المختار (يبدأ فارغاً ليقوم المستخدم بالاختيار بنفسه)
	const [selectedTrack, setSelectedTrack] = useState<TrackRow | null>(null);

	// حالة خطأ عدم اختيار مسار تعليمي (إجباري لجدولة الحصص)
	const [trackError, setTrackError] = useState(false);

	// 3. الموظف / المدرب المختار للجلسة من بين موظفي المسار المختار
	const [selectedTrainer, setSelectedTrainer] = useState<TrackTrainer | null>(null);

	// قائمة موظفي المسار المختار
	const trackTrainers = useMemo(() => {
		return selectedTrack?.trainers ?? [];
	}, [selectedTrack]);

	// معالجة حفظ الموظفين من السايد شيت (Side Sheet)
	const handleSaveStaffFromSheet = (
		ids: string[],
		staffObjects: { id: string; name: string; avatar?: string }[],
	) => {
		if (!selectedTrack) return;

		// تحويل الموظفين المحددين إلى هيكل TrackTrainer
		const newTrainers: TrackTrainer[] = ids.map((id) => {
			const existing = selectedTrack.trainers?.find((t) => t.id === id);
			if (existing) return existing;
			const fromObj = staffObjects.find((s) => s.id === id);
			const fromPlatform = platformStaff?.find((s) => s.id === id);
			return {
				id,
				name: fromObj?.name || fromPlatform?.name || "مدرب معتمد",
				role: getDisplayName(fromPlatform?.role, "مدرب معتمد"),
				email: fromPlatform?.email || `${id}@sanad.edu.sa`,
				phone: fromPlatform?.phone || "+966 50 123 4567",
				branch: getDisplayName(fromPlatform?.branch, "الفرع الرئيسي"),
				employmentType: fromPlatform?.employmentType || "دوام كامل",
				active: true,
			};
		});

		const updatedTrack: TrackRow = {
			...selectedTrack,
			trainers: newTrainers,
		};
		setSelectedTrack(updatedTrack);

		if (newTrainers.length > 0) {
			setSelectedTrainer(newTrainers[0]);
			toast.success(
				`تم تعيين ${newTrainers.length} موظف للمسار "${selectedTrack.name}" واختيار "${newTrainers[0].name}" مدرباً للحصة!`,
			);
		} else {
			setSelectedTrainer(null);
			toast.info("تم تحديث موظفي المسار بنجاح");
		}

		if (
			selectedTrack.id &&
			!selectedTrack.id.startsWith("mock-") &&
			!selectedTrack.id.startsWith("track-")
		) {
			assignTrackStaff(
				{ id: selectedTrack.id, staffIds: ids },
				{
					onError: () => {},
				},
			);
		}

		setIsStaffSheetOpen(false);
	};

	// نافذة تعيين الطلاب المؤهلين للمسار (مطابقة للتصميم تماماً)
	const [isStudentsModalOpen, setIsStudentsModalOpen] = useState(false);
	// ديفولت الطلاب فارغ بحيث لا يكون هناك طلاب محددين مسبقاً
	const [assignedScheduleStudentIds, setAssignedScheduleStudentIds] = useState<string[]>([]);

	// الطلاب المسجلون في هذا الفصل حصرياً
	const classroomStudents = useMemo(() => {
		return classroom.students || [];
	}, [classroom.students]);
	const assignedStudentsCount = assignedScheduleStudentIds.length;

	// تجميع بيانات الطلاب المؤهلين والمتاحين في الفصل والمنصة لفحص التعارضات بدقة
	const allAvailableStudents = useMemo<StudentScheduleRow[]>(() => {
		const list: StudentScheduleRow[] = [];
		const seenIds = new Set<string>();

		if (classroom.students && classroom.students.length > 0) {
			classroom.students.forEach((cs, idx) => {
				if (!cs.id || seenIds.has(cs.id)) return;
				list.push({
					id: cs.id,
					name: cs.name,
					code: cs.code || `STD-${idx + 3010}`,
					age: cs.age || 12,
					guardianName: cs.guardianName || "ولي أمر الطالب",
					stage: classroom.classification || "البرمجة والمنطق",
					branch: classroom.teachers?.[0]?.branch || "الفرع الرئيسي",
					avatarColor: "bg-purple-600 text-white",
					initials: cs.name.slice(0, 2),
					status: "qualified",
					hasAgeReq: true,
					hasPrereq: true,
					conflictNotice: null,
				});
				seenIds.add(cs.id);
			});
		}

		if (Array.isArray(platformPatients) && platformPatients.length > 0) {
			platformPatients.forEach((p, idx) => {
				if (!p.id || seenIds.has(p.id)) return;
				list.push({
					id: p.id,
					name: p.name,
					code: p.code || `STD-${idx + 4000}`,
					age: p.age || 11,
					guardianName: p.owner?.name || p.emergencyContactName || "ولي أمر الطالب",
					stage: p.academicStage || classroom.classification || "البرمجة والمنطق",
					branch: p.classroom || classroom.teachers?.[0]?.branch || "الفرع الرئيسي",
					avatarColor: "bg-teal-600 text-white",
					initials: p.name.slice(0, 2),
					status: "qualified",
					hasAgeReq: true,
					hasPrereq: true,
					conflictNotice: null,
				});
				seenIds.add(p.id);
			});
		}

		if (list.length === 0) {
			return DEFAULT_QUALIFIED_STUDENTS;
		}

		return list;
	}, [classroom.students, platformPatients, classroom.classification, classroom.teachers]);

	// الطلاب المحددين حالياً للجدولة
	const selectedStudentObjects = useMemo(() => {
		return allAvailableStudents.filter((st) => assignedScheduleStudentIds.includes(st.id));
	}, [allAvailableStudents, assignedScheduleStudentIds]);

	// معالجة اختيار مسار تعليمي (اختيار فردي حصري وديفولت الموظفين فارغ)
	const handleSelectTrack = (track: TrackRow) => {
		hasHydratedEditTrackRef.current = true;
		setSelectedTrack(track);
		setTrackError(false);
		setSelectedTrainer(null);
		toast.success(`تم اختيار المسار: ${track.name}`);
	};

	// معالجة حذف المسار
	const handleRemoveTrack = () => {
		hasHydratedEditTrackRef.current = true;
		setSelectedTrack(null);
		setSelectedTrainer(null);
		setIsExpandedWithTimeline(false);
		toast.info("تم إلغاء اختيار المسار");
	};

	// مكان التدريس وروابط الاجتماعات + ربط التقويم
	const [teachingLocation, setTeachingLocation] = useState<
		"web_app" | "third_party" | "on_site"
	>("web_app");
	const [webAppMeetingUrl, setWebAppMeetingUrl] = useState(() =>
		buildPlatformMeetingUrl(generatePlatformRoomCode(classroom.code || classroom.id)),
	);
	const [thirdPartyMeetingUrl, setThirdPartyMeetingUrl] = useState("");
	const [roomName, setRoomName] = useState("معمل الحاسب 1");
	const [isCalendarConnectOpen, setIsCalendarConnectOpen] = useState(false);
	const [linkedCalendars, setLinkedCalendars] = useState<CalendarProviderId[]>(() =>
		loadSavedCalendarProviders(),
	);
	const [pendingCalendarDraft, setPendingCalendarDraft] = useState<CalendarProviderId[]>(() =>
		loadSavedCalendarProviders(),
	);
	const activeMeetingUrl =
		teachingLocation === "web_app"
			? webAppMeetingUrl
			: teachingLocation === "third_party"
				? thirdPartyMeetingUrl.trim()
				: "";

	// الملاحظات
	const [notes, setNotes] = useState("");

	// الوقت والتاريخ والتقويم المنبثق (يبدأ من تاريخ اليوم الفعلي)
	const [isCalendarPopoverOpen, setIsCalendarPopoverOpen] = useState(false);
	const [studyWeekBaseDate, setStudyWeekBaseDate] = useState<Date>(() => {
		const today = new Date();
		today.setHours(0, 0, 0, 0);
		return today;
	});
	const [selectedDate, setSelectedDate] = useState<Date>(() => {
		const today = new Date();
		today.setHours(0, 0, 0, 0);
		return today;
	});
	const [startTime, setStartTime] = useState("10:00");
	const [endTime, setEndTime] = useState("11:30");
	const [enableRecurring, setEnableRecurring] = useState(false);

	// أيام الدراسة والوقت المختار (فارغة افتراضياً حتى يختار المستخدم بنفسه)
	const [selectedDayIndices, setSelectedDayIndices] = useState<number[]>([]);
	const [hasSelectedTime, setHasSelectedTime] = useState(false);

	useEffect(() => {
		if (!open) {
			hasHydratedEditTrackRef.current = false;
			return;
		}
		hasHydratedEditTrackRef.current = false;
		setIsExpandedWithTimeline(false);
		setIsCalendarPopoverOpen(false);
		setIsStudentsModalOpen(false);
		setTrackError(false);

		if (editingSession) {
			const startObj = new Date(editingSession.start);
			const endObj = editingSession.end ? new Date(editingSession.end) : null;
			const pad = (n: number) => String(n).padStart(2, "0");
			const dayDate = Number.isNaN(startObj.getTime())
				? new Date()
				: new Date(startObj.getFullYear(), startObj.getMonth(), startObj.getDate());
			dayDate.setHours(0, 0, 0, 0);

			setStudyWeekBaseDate(dayDate);
			setSelectedDate(dayDate);
			setSelectedDayIndices([0]);
			setHasSelectedTime(true);
			setStartTime(
				!Number.isNaN(startObj.getTime())
					? `${pad(startObj.getHours())}:${pad(startObj.getMinutes())}`
					: "10:00",
			);
			setEndTime(
				endObj && !Number.isNaN(endObj.getTime())
					? `${pad(endObj.getHours())}:${pad(endObj.getMinutes())}`
					: "11:30",
			);

			const loc =
				editingSession.locationMode === "on_site" ||
				editingSession.locationMode === "third_party"
					? editingSession.locationMode
					: "web_app";
			setTeachingLocation(loc);
			const freshPlatformUrl = buildPlatformMeetingUrl(
				generatePlatformRoomCode(classroom.code || classroom.id, editingSession.id.slice(-6)),
			);
			if (loc === "third_party") {
				setThirdPartyMeetingUrl(editingSession.meetingUrl || "");
				setWebAppMeetingUrl(freshPlatformUrl);
			} else {
				setWebAppMeetingUrl(editingSession.meetingUrl || freshPlatformUrl);
				setThirdPartyMeetingUrl("");
			}
			setIsCalendarConnectOpen(false);
			if (editingSession.roomName) setRoomName(editingSession.roomName);
			setNotes(editingSession.notes || "");
			setWhatsappNotify(editingSession.whatsappNotify !== false);
			setEnableRecurring(Boolean(editingSession.isRecurring));
			setAssignedScheduleStudentIds(editingSession.studentIds || []);

			const matchedTrack =
				platformTracksRef.current.find(
					(t) =>
						(editingSession.trackId && t.id === editingSession.trackId) ||
						(editingSession.trackName && t.name === editingSession.trackName),
				) || null;
			setSelectedTrack(matchedTrack);

			if (editingSession.instructorId) {
				const fromTrack = matchedTrack?.trainers?.find(
					(t) => t.id === editingSession.instructorId,
				);
				if (fromTrack) {
					setSelectedTrainer(fromTrack);
				} else {
					const fromStaff = platformStaffRef.current?.find(
						(s) => s.id === editingSession.instructorId,
					);
					setSelectedTrainer(
						fromStaff
							? {
									id: fromStaff.id,
									name: fromStaff.name,
									role: getDisplayName(fromStaff.role, "مدرب معتمد"),
									email: fromStaff.email || undefined,
									phone: fromStaff.phone || undefined,
									branch: getDisplayName(fromStaff.branch, "الفرع الرئيسي"),
									employmentType: fromStaff.employmentType || "دوام كامل",
									active: true,
								}
							: editingSession.instructorName
								? {
										id: editingSession.instructorId,
										name: editingSession.instructorName,
										role: "مدرب معتمد",
									}
								: null,
					);
				}
			} else {
				setSelectedTrainer(null);
			}
		} else {
			const today = new Date();
			today.setHours(0, 0, 0, 0);
			setStudyWeekBaseDate(today);
			setSelectedDate(today);
			setSelectedDayIndices([]);
			setHasSelectedTime(false);
			setStartTime("10:00");
			setEndTime("11:30");
			setTeachingLocation("web_app");
			setWebAppMeetingUrl(
				buildPlatformMeetingUrl(generatePlatformRoomCode(classroom.code || classroom.id)),
			);
			setThirdPartyMeetingUrl("");
			setIsCalendarConnectOpen(false);
			setRoomName("معمل الحاسب 1");
			setNotes("");
			setWhatsappNotify(true);
			setEnableRecurring(false);
			setSelectedTrack(null);
			setSelectedTrainer(null);
			setAssignedScheduleStudentIds([]);
		}

		if (scrollContainerRef.current) {
			scrollContainerRef.current.scrollTop = 0;
		}
	}, [open, editingSession, classroom.code, classroom.id]);

	// مزامنة اختيار المسار تلقائياً عند تحميل المسارات من الخادم في وضع التعديل (مرة واحدة فقط لكل جلسة)
	useEffect(() => {
		if (!open || !editingSession || hasHydratedEditTrackRef.current || selectedTrack) return;
		const found =
			platformTracks.find(
				(t) =>
					(editingSession.trackId && t.id === editingSession.trackId) ||
					(editingSession.trackName && t.name === editingSession.trackName),
			) || null;
		if (found) {
			hasHydratedEditTrackRef.current = true;
			setSelectedTrack(found);
			if (editingSession.instructorId) {
				const fromTrack = found.trainers?.find((t) => t.id === editingSession.instructorId);
				if (fromTrack) setSelectedTrainer(fromTrack);
			}
		}
	}, [open, editingSession, platformTracks, selectedTrack]);

	// تفاصيل الدورات والفواصل الزمنية المحملة للمسار المختار لتوزيع الأيام وحساب التعارضات بدقة
	const [courseDetailsByItemId, setCourseDetailsByItemId] = useState<
		Record<string, CurriculumCourseMeta>
	>({});

	useEffect(() => {
		let cancelled = false;
		if (!selectedTrack) {
			setCourseDetailsByItemId({});
			return;
		}
		loadTrackCourseDetails(selectedTrack).then((details) => {
			if (!cancelled) {
				setCourseDetailsByItemId(details);
			}
		});
		return () => {
			cancelled = true;
		};
	}, [selectedTrack]);

	// توليد أيام الدراسة الستة بناءً على تاريخ الأساس الثابت لمنع اهتزاز أو تحرك الأيام عند النقر
	const studyDays = useMemo(() => {
		const base = new Date(studyWeekBaseDate);
		const days = [];
		const ARABIC_WEEKDAYS = [
			"الأحد",
			"الاثنين",
			"الثلاثاء",
			"الأربعاء",
			"الخميس",
			"الجمعة",
			"السبت",
		];
		for (let i = 0; i < 6; i++) {
			const d = new Date(base);
			d.setDate(base.getDate() + i);
			const pad = (n: number) => String(n).padStart(2, "0");
			const dayOfWeek = d.getDay();
			const arabicDayName = ARABIC_WEEKDAYS[dayOfWeek];
			days.push({
				date: d,
				dayNumber: d.getDate(),
				dayName: arabicDayName,
				dayNameAr: arabicDayName,
				isoDate: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
			});
		}
		return days;
	}, [studyWeekBaseDate]);

	// آلية التحديد والإلغاء عند النقر على يوم من أيام الدراسة
	const handleToggleStudyDay = (dayDate: Date, idx: number) => {
		if (editingSession) {
			setSelectedDayIndices([idx]);
			setSelectedDate(dayDate);
			setIsCalendarPopoverOpen(true);
			return;
		}
		const isAlreadySelected = selectedDayIndices.includes(idx);
		if (isAlreadySelected) {
			setSelectedDayIndices((prev) => prev.filter((i) => i !== idx));
		} else {
			setSelectedDayIndices((prev) => [...prev, idx].sort((a, b) => a - b));
			setSelectedDate(dayDate);
			setIsCalendarPopoverOpen(true);
		}
	};

	// اختيار يوم من التقويم الشهري
	const handleSelectCalendarDate = (date: Date) => {
		setSelectedDate(date);
		const foundIdx = studyDays.findIndex(
			(d) =>
				d.date.getFullYear() === date.getFullYear() &&
				d.date.getMonth() === date.getMonth() &&
				d.date.getDate() === date.getDate(),
		);
		if (foundIdx !== -1) {
			if (!selectedDayIndices.includes(foundIdx)) {
				setSelectedDayIndices((prev) => [...prev, foundIdx].sort((a, b) => a - b));
			}
		} else {
			setStudyWeekBaseDate(date);
			setSelectedDayIndices([0]);
		}
		toast.success(
			`تم تحديد تاريخ الحصة: ${date.getDate()} ${ARABIC_MONTHS[date.getMonth()]} ${date.getFullYear()}`,
		);
	};

	// حساب التواريخ المجدولة للمسار (لا نعتمد تاريخاً افتراضياً قبل اختيار المستخدم للأيام)
	const scheduledDates = useMemo<Date[]>(() => {
		if (editingSession) {
			return [selectedDate];
		}
		if (selectedDayIndices.length === 0) {
			return [];
		}
		if (selectedTrack) {
			const sessions = buildCurriculumSchedule({
				track: selectedTrack,
				startDate: selectedDate,
				weekBaseDate: studyDays[0]?.date ?? selectedDate,
				selectedDayIndices,
				courseDetailsByItemId,
			});
			if (sessions.length > 0) {
				return sessions.map((s) => s.date);
			}
		}
		return selectedDayIndices
			.map((idx) => studyDays[idx]?.date)
			.filter((d): d is Date => Boolean(d));
	}, [
		editingSession,
		selectedTrack,
		selectedDate,
		studyDays,
		selectedDayIndices,
		courseDetailsByItemId,
	]);

	// فحص تعارض المواعيد (يبدأ فقط بعد تحديد اليوم والوقت فعلياً) + تعارض جدول الطلاب الفعلي
	const activeScheduleConflict = useMemo<{
		kind: "time_overlap" | "time_buffer" | "student_conflict";
		student?: StudentScheduleRow;
		message: string;
	} | null>(() => {
		if (!editingSession && (selectedDayIndices.length === 0 || !hasSelectedTime)) {
			return null;
		}
		const toMinutes = (t: string) => {
			const [h, m] = t.split(":").map(Number);
			return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
		};
		const fmtClock = (mins: number) => {
			const hh = Math.floor(mins / 60) % 24;
			const mm = mins % 60;
			const h12 = hh % 12 || 12;
			const suffix = hh >= 12 ? "م" : "ص";
			return `${h12}:${String(mm).padStart(2, "0")} ${suffix}`;
		};

		const selStart = toMinutes(startTime);
		const selEnd = toMinutes(endTime);
		if (selEnd <= selStart) {
			return {
				kind: "time_overlap",
				message: "وقت انتهاء الجلسة يجب أن يكون بعد وقت البداية.",
			};
		}

		const datesToCheck = scheduledDates.length > 0 ? scheduledDates : [selectedDate];
		const dateKeyMap = new Map<string, Date>();
		for (const d of datesToCheck) {
			dateKeyMap.set(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`, d);
		}

		// 1 & 2: فحص التداخل المباشر (غير متاح) والتعارض بفارق ≤ 30 دقيقة مع جلسات العيادة الأخرى
		let bufferConflictMsg: string | null = null;
		if (allCombinedSessions && allCombinedSessions.length > 0) {
			for (const sess of allCombinedSessions) {
				if (!sess.startTime) continue;
				const sessDate = new Date(sess.startTime);
				if (Number.isNaN(sessDate.getTime())) continue;
				const dateKey = `${sessDate.getFullYear()}-${sessDate.getMonth()}-${sessDate.getDate()}`;
				if (!dateKeyMap.has(dateKey)) continue;

				const sessStartMin = sessDate.getHours() * 60 + sessDate.getMinutes();
				const sessEndDate = sess.endTime ? new Date(sess.endTime) : null;
				const sessEndMin =
					sessEndDate && !Number.isNaN(sessEndDate.getTime())
						? sessEndDate.getHours() * 60 + sessEndDate.getMinutes()
						: sessStartMin + 90;

				const sessLabel = sess.trackName || sess.title || "مسار آخر";
				const dateText = sessDate.toLocaleDateString("ar-EG", {
					weekday: "long",
					day: "numeric",
					month: "long",
				});
				const timeRange = `${fmtClock(sessStartMin)} - ${fmtClock(sessEndMin)}`;

				// أ. تداخل وقت مباشر -> الموعد غير متاح
				if (Math.max(selStart, sessStartMin) < Math.min(selEnd, sessEndMin)) {
					return {
						kind: "time_overlap",
						message: `الموعد غير متاح: يوجد تداخل زمني يوم ${dateText} (${timeRange}) مع «${sessLabel}»، يرجى اختيار وقت أو يوم آخر.`,
					};
				}

				// ب. وقت بعده أو قبله بـ 30 دقيقة أو أقل -> تعارض بين المسارين
				if (!bufferConflictMsg && (!selectedTrack?.id || sess.trackId !== selectedTrack.id)) {
					const gapAfter = selStart - sessEndMin;
					const gapBefore = sessStartMin - selEnd;
					if (gapAfter >= 0 && gapAfter <= 30) {
						bufferConflictMsg = `تنبيه تعارض: الموعد يبدأ بعد «${sessLabel}» بـ ${gapAfter} دقيقة فقط (${timeRange}) يوم ${dateText}${selectedTrack ? ` — تعارض مع جدولة «${selectedTrack.name}»` : ""}.`;
					} else if (gapBefore >= 0 && gapBefore <= 30) {
						bufferConflictMsg = `تنبيه تعارض: الموعد ينتهي قبل «${sessLabel}» بـ ${gapBefore} دقيقة فقط (${timeRange}) يوم ${dateText}${selectedTrack ? ` — تعارض مع جدولة «${selectedTrack.name}»` : ""}.`;
					}
				}
			}
		}

		// 3. فحص تعارض جدول الطلاب المعيّنين مع جلسات المنصة الأخرى على جميع التواريخ المجدولة
		const conflictedStudents: Array<{
			student: StudentScheduleRow;
			reason: string;
		}> = [];

		if (assignedScheduleStudentIds.length > 0 && allCombinedSessions?.length) {
			for (const id of assignedScheduleStudentIds) {
				const student = allAvailableStudents.find((s) => s.id === id);
				if (!student) continue;

				for (const sess of allCombinedSessions) {
					if (!sess.startTime) continue;
					const studentInSession = sess.students?.some((s) => (s.patientId || s.id) === id);
					if (!studentInSession) continue;

					const sessDate = new Date(sess.startTime);
					if (Number.isNaN(sessDate.getTime())) continue;
					const dateKey = `${sessDate.getFullYear()}-${sessDate.getMonth()}-${sessDate.getDate()}`;
					if (!dateKeyMap.has(dateKey)) continue;

					const sessEndDate = sess.endTime ? new Date(sess.endTime) : null;
					const sessStartMin = sessDate.getHours() * 60 + sessDate.getMinutes();
					const sessEndMin =
						sessEndDate && !Number.isNaN(sessEndDate.getTime())
							? sessEndDate.getHours() * 60 + sessEndDate.getMinutes()
							: sessStartMin + 90;

					const overlaps = Math.max(selStart, sessStartMin) < Math.min(selEnd, sessEndMin);
					const tightGap =
						(selStart >= sessEndMin && selStart - sessEndMin <= 30) ||
						(sessStartMin >= selEnd && sessStartMin - selEnd <= 30);

					if (overlaps || tightGap) {
						const sessLabel = sess.trackName || sess.title || "حصة أخرى";
						const dateText = sessDate.toLocaleDateString("ar-EG", {
							weekday: "long",
							day: "numeric",
							month: "long",
						});
						conflictedStudents.push({
							student,
							reason: `«${sessLabel}» يوم ${dateText} (${fmtClock(sessStartMin)})`,
						});
						break;
					}
				}
			}
		}

		if (conflictedStudents.length > 0) {
			const first = conflictedStudents[0];
			const studentMsg =
				conflictedStudents.length === 1
					? `تنبيه تعارض: الطالب ${first.student.name} لديه ${first.reason}، يمكنك جدولة المسار دون تعيينه.`
					: `تنبيه تعارض: ${conflictedStudents.length} طلاب لديهم تعارض في الجدول (${conflictedStudents.map((c) => `${c.student.name}: ${c.reason}`).join(" • ")}).`;
			return {
				kind: bufferConflictMsg ? "time_buffer" : "student_conflict",
				student: first.student,
				message: bufferConflictMsg
					? `${bufferConflictMsg} — كما أن ${studentMsg}`
					: studentMsg,
			};
		}

		if (bufferConflictMsg) {
			return {
				kind: "time_buffer",
				message: bufferConflictMsg,
			};
		}

		return null;
	}, [
		editingSession,
		selectedDayIndices.length,
		hasSelectedTime,
		assignedScheduleStudentIds,
		allAvailableStudents,
		scheduledDates,
		selectedDate,
		startTime,
		endTime,
		allCombinedSessions,
		selectedTrack,
	]);

	// مفتاح التعارض النشط لإعادة إظهاره تلقائياً عند تغير نوع أو نص التعارض
	const activeConflictKey = activeScheduleConflict
		? `${activeScheduleConflict.kind}:${activeScheduleConflict.message}`
		: null;
	const dismissedConflict = Boolean(
		activeConflictKey && dismissedConflictKey === activeConflictKey,
	);

	// اختيار وقت الإتاحة
	const handleSelectTimeSlot = (slot: TimeSlotOption) => {
		if (slot.status === "unavailable") {
			toast.error(slot.conflictReason || "هذا الموعد غير متاح ومحجوز لمسار آخر في نفس اليوم");
			return;
		}
		if (slot.status === "conflict") {
			toast.warning(
				slot.conflictReason ||
					"يوجد تعارض في هذا الوقت: يُرجى الحذر والتأكد من القاعات ومواعيد الطلاب والمسارات الأخرى",
			);
		}
		setHasSelectedTime(true);
		setStartTime(slot.time);
		const [h, m] = slot.time.split(":").map(Number);
		const totalEndMins = h * 60 + m + 90;
		const adjustedEndHour = Math.floor(totalEndMins / 60) % 24;
		const endMin = totalEndMins % 60;
		setEndTime(
			`${String(adjustedEndHour).padStart(2, "0")}:${String(endMin).padStart(2, "0")}`,
		);
		toast.success(`تم اختيار وقت البدء: ${slot.label}`);
	};

	const handleCustomTimeChange = (nextStart: string, nextEnd: string) => {
		setHasSelectedTime(true);
		setStartTime(nextStart);
		setEndTime(nextEnd);
	};

	// إعادة ضبط التقويم والوقت
	const handleResetCalendar = () => {
		const today = new Date();
		today.setHours(0, 0, 0, 0);
		setStudyWeekBaseDate(today);
		setSelectedDate(today);
		setSelectedDayIndices([]);
		setHasSelectedTime(false);
		setStartTime("10:00");
		setEndTime("11:30");
		setWhatsappNotify(true);
		setEnableRecurring(false);
		toast.info("تمت إعادة ضبط الوقت والتقويم إلى الإعدادات الافتراضية");
	};

	// الموظف الفعلي المعروض (فقط إذا تم اختيار مدرب، وإلا فارغ ديفولت)
	const activeTrainerName = selectedTrainer?.name || "";
	const activeTrainerRole =
		getDisplayName(selectedTrainer?.role) ||
		(selectedTrack ? `مدرب ${selectedTrack.name}` : "");

	// نسخ الرابط للحافظة
	const handleCopyUrl = (url: string) => {
		if (!url.trim()) {
			toast.info("لا يوجد رابط لنسخه حالياً");
			return;
		}
		navigator.clipboard.writeText(url);
		toast.success("تم نسخ الرابط بنجاح");
	};

	// بناء قائمة أحداث التقويم الحالية للمزامنة مع جوجل / أبل (.ics) / أوتلوك
	const buildCalendarEventsPayload = (): CalendarEventInput[] => {
		const [sh, sm] = startTime.split(":").map(Number);
		const [eh, em] = endTime.split(":").map(Number);
		const targetDates = scheduledDates.length > 0 ? scheduledDates : [selectedDate];
		const baseTitle = selectedTrack?.name
			? `${selectedTrack.name} — ${classroom.name}`
			: `جدولة ${classroom.name}`;
		const locationText =
			teachingLocation === "on_site" ? roomName : activeMeetingUrl || "مكالمة عبر منصة سند";
		const descriptionParts = [
			`الفصل: ${classroom.name}`,
			selectedTrack ? `المسار: ${selectedTrack.name}` : null,
			selectedTrainer ? `المدرب: ${selectedTrainer.name}` : null,
			activeMeetingUrl && teachingLocation !== "on_site"
				? `رابط الحصة: ${activeMeetingUrl}`
				: null,
			notes.trim() ? `ملاحظات: ${notes.trim()}` : null,
		].filter(Boolean);

		return targetDates.map((d, idx) => {
			const startDt = new Date(d);
			startDt.setHours(Number.isFinite(sh) ? sh : 10, Number.isFinite(sm) ? sm : 0, 0, 0);
			const endDt = new Date(d);
			endDt.setHours(Number.isFinite(eh) ? eh : 11, Number.isFinite(em) ? em : 30, 0, 0);
			if (endDt <= startDt) {
				endDt.setTime(startDt.getTime() + 90 * 60000);
			}
			return {
				title: targetDates.length > 1 ? `${baseTitle} (حصة ${idx + 1})` : baseTitle,
				start: startDt,
				end: endDt,
				location: locationText,
				description: descriptionParts.join("\n"),
			};
		});
	};

	const handleTogglePendingCalendar = (providerId: CalendarProviderId) => {
		setPendingCalendarDraft((prev) =>
			prev.includes(providerId)
				? prev.filter((id) => id !== providerId)
				: [...prev, providerId],
		);
	};

	const handleConfirmCalendarConnect = () => {
		setLinkedCalendars(pendingCalendarDraft);
		saveCalendarProviders(pendingCalendarDraft);
		setIsCalendarConnectOpen(false);

		if (pendingCalendarDraft.length === 0) {
			toast.info("تم تحديث إعدادات ربط التقويم");
			return;
		}

		const eventsPayload = buildCalendarEventsPayload();
		let openedAnyExternal = false;
		if (pendingCalendarDraft.includes("apple")) {
			syncCalendarWithProvider(
				"apple",
				eventsPayload,
				`sanad-${classroom.code || "schedule"}.ics`,
			);
		}
		if (pendingCalendarDraft.includes("google")) {
			openedAnyExternal =
				syncCalendarWithProvider("google", eventsPayload) || openedAnyExternal;
		}
		if (pendingCalendarDraft.includes("outlook") && !pendingCalendarDraft.includes("google")) {
			openedAnyExternal =
				syncCalendarWithProvider("outlook", eventsPayload) || openedAnyExternal;
		}

		const names = pendingCalendarDraft
			.map((id) => EASY_CALENDAR_PROVIDERS.find((p) => p.id === id)?.name)
			.filter(Boolean)
			.join("، ");
		toast.success(`تم ربط التقويم ومزامنة الموعد (${names})`);
	};

	// معالجة حفظ الجدولة
	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		// التحقق الإجباري من اختيار المسار التعليمي
		if (!selectedTrack?.id) {
			setTrackError(true);
			toast.error("يرجى اختيار المسار التعليمي أولاً، اختيار المسار إجباري لجدولة الحصص");
			if (scrollContainerRef.current) {
				scrollContainerRef.current.scrollTop = 0;
			}
			return;
		}
		setTrackError(false);

		if (activeScheduleConflict?.kind === "time_overlap") {
			setDismissedConflictKey(null);
			toast.error(activeScheduleConflict.message);
			return;
		}

		// وضع التعديل: تحديث الجلسة الحالية عبر الباك إند بنفس نافذة الجدولة
		if (editingSession) {
			const pad = (n: number) => String(n).padStart(2, "0");
			const isoDate = `${selectedDate.getFullYear()}-${pad(selectedDate.getMonth() + 1)}-${pad(selectedDate.getDate())}`;
			const nextStart = new Date(`${isoDate}T${startTime}:00`);
			const nextEnd = new Date(`${isoDate}T${endTime}:00`);
			const sameTrack = Boolean(
				editingSession.trackId && editingSession.trackId === selectedTrack.id,
			);
			const nextTitle = sameTrack ? editingSession.title : selectedTrack.name;
			const nextCategory = sameTrack
				? editingSession.category || getSessionCategoryForTrack(selectedTrack)
				: getSessionCategoryForTrack(selectedTrack);

			updateSessionMutation.mutate(
				{
					sessionId: editingSession.id,
					data: {
						trackId: selectedTrack.id,
						title: nextTitle,
						category: nextCategory,
						startTime: nextStart.toISOString(),
						endTime: nextEnd.toISOString(),
						instructorId: selectedTrainer?.id || null,
						locationMode: teachingLocation,
						meetingUrl: teachingLocation !== "on_site" ? activeMeetingUrl || null : null,
						roomName: teachingLocation === "on_site" ? roomName : null,
						notes: notes.trim() || null,
						whatsappNotify,
						isRecurring: enableRecurring,
						studentIds: assignedScheduleStudentIds,
					},
				},
				{
					onSuccess: (updated) => {
						onSessionUpdated?.(updated);
						setIsExpandedWithTimeline(false);
						onOpenChange(false);
					},
				},
			);
			return;
		}

		const sessionCategory =
			getSessionCategoryForTrack(selectedTrack) || initialCategory || "عام وتأسيسي";

		if (selectedDayIndices.length === 0) {
			toast.error("يرجى اختيار يوم دراسة واحد على الأقل من أيام الدراسة أو من التقويم");
			return;
		}
		if (!hasSelectedTime) {
			toast.error("يرجى تحديد وقت بداية ونهاية الجلسة");
			setIsCalendarPopoverOpen(true);
			return;
		}

		const targetDays =
			selectedDayIndices.length > 0
				? selectedDayIndices.map((idx) => studyDays[idx]).filter(Boolean)
				: [studyDays[0]];
		const sessionTitle = selectedTrack.name;
		const freshCourseDetails = await loadTrackCourseDetails(selectedTrack);
		const curriculumSchedule = buildCurriculumSchedule({
			track: selectedTrack,
			startDate: selectedDate,
			weekBaseDate: studyDays[0]?.date ?? selectedDate,
			selectedDayIndices,
			courseDetailsByItemId: freshCourseDetails,
		});

		// إذا كان للمسار جدول دروس معتمد نستخدمه، وإلا نجدول الحصص على أيام الدراسة المحددة فوراً
		const scheduledRows =
			curriculumSchedule.length > 0
				? curriculumSchedule.map(({ item, lessonNumber, date }, index) => ({
						date: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`,
						sessionNumber: index + 1,
						title:
							item.type === "COURSE"
								? `${item.title} — ${item.lessonTitles[lessonNumber - 1] || `الدرس ${lessonNumber}`}`
								: item.title,
						code: `#${String(index + 1).padStart(6, "0")}`,
					}))
				: targetDays.map((day, index) => ({
						date: day.isoDate,
						sessionNumber: index + 1,
						title: `جلسة #${index + 1} - ${sessionTitle}`,
						code: `#RSVA00${10 + index + 1}`,
					}));

		// إرسال الجلسات وحفظها في قاعدة البيانات عبر الباك إند ثم تحديث التقويم الفعلي
		createSessionsMutation.mutate(
			{
				classroomId: classroom.id,
				trackId: selectedTrack.id,
				title: sessionTitle,
				category: sessionCategory,
				sessions: scheduledRows.map((row) => ({
					date: row.date,
					startTime,
					endTime,
					sessionNumber: row.sessionNumber,
					title: row.title,
					code: row.code,
					notes: notes.trim() || undefined,
				})),
				instructorId: selectedTrainer?.id || null,
				locationMode: teachingLocation,
				meetingUrl: teachingLocation !== "on_site" ? activeMeetingUrl || undefined : undefined,
				roomName: teachingLocation === "on_site" ? roomName : undefined,
				notes: notes.trim() || undefined,
				whatsappNotify,
				isRecurring: enableRecurring,
				studentIds: assignedScheduleStudentIds,
			},
			{
				onSuccess: (createdSessions) => {
					scheduledRows.forEach((row, index) => {
						const created = createdSessions?.[index];
						const newSession: ClassroomSessionEvent = {
							id: created?.id || `session-${Date.now()}-${index}`,
							title: row.title,
							start: `${row.date}T${startTime}:00`,
							end: `${row.date}T${endTime}:00`,
							extendedProps: {
								category: sessionCategory,
								iconType: "chart",
								tag: created?.code || row.code || "TI",
								status: "UPCOMING",
								bgClass:
									"bg-[#EEF2FF] dark:bg-indigo-950/40 border-[#C7D2FE] dark:border-indigo-800/60 text-[#3730A3] dark:text-indigo-200",
								iconColorClass: "text-indigo-600 dark:text-indigo-400",
								code: created?.code || row.code,
								trackId: selectedTrack.id,
								trackName: selectedTrack.name,
								sessionNumber: row.sessionNumber,
								instructorId: selectedTrainer?.id || null,
								instructorName: activeTrainerName,
								instructorRole: activeTrainerRole,
								instructorEmail: selectedTrainer?.email || null,
								locationMode: teachingLocation,
								meetingUrl: teachingLocation !== "on_site" ? activeMeetingUrl || null : null,
								roomName: teachingLocation === "on_site" ? roomName : null,
								room:
									teachingLocation === "on_site"
										? roomName
										: activeMeetingUrl ||
											(teachingLocation === "third_party"
												? "مكالمة عبر طرف ثالث"
												: "مكالمة عبر تطبيق الويب"),
								notes: notes.trim() || undefined,
								whatsappNotify,
								isRecurring: enableRecurring,
								students:
									created?.students ||
									selectedStudentObjects.map((st) => ({
										id: st.id,
										patientId: st.id,
										name: st.name,
										code: st.code,
										age: st.age,
										guardianName: st.guardianName,
										status: "ENROLLED",
									})),
							},
						};
						onScheduleSession(newSession);
					});

					if (createMore) {
						setNotes("");
						toast.info("تم حفظ الجلسة، وجاهز لإضافة موعد آخر للمسار");
					} else {
						setIsExpandedWithTimeline(false);
						onOpenChange(false);
					}
				},
			},
		);
	};

	return (
		<>
			<Dialog
				open={open}
				onOpenChange={onOpenChange}
			>
				<DialogContent
					showCloseButton={false}
					onOpenAutoFocus={(e) => e.preventDefault()}
					className={cn(
						"p-0 gap-0 overflow-hidden rounded-2xl border border-border/80 bg-background  transition-all duration-300 flex flex-col",
						isFullScreen
							? "!w-[98vw] !max-w-[98vw] !h-[95vh]"
							: isExpandedWithTimeline && selectedTrack
								? "!w-[98vw] sm:!max-w-[1360px] md:!max-w-[1380px] lg:!max-w-[1420px] !max-w-[1420px] max-h-[94vh]"
								: "!w-[95vw] sm:!max-w-[1040px] md:!max-w-[1040px] lg:!max-w-[1040px] !max-w-[1040px] max-h-[92vh]",
					)}
					dir="rtl"
				>
					{/* ─── 1. ترويسة النافذة وشريط المسار ─── */}
					<div className="flex items-center justify-between px-4 sm:px-5 py-2.5 border-b border-border/60 bg-card shrink-0">
						<div className="flex items-center gap-2 text-xs text-muted-foreground select-none flex-wrap">
							<DialogTitle className="text-sm font-bold text-foreground inline-flex items-center gap-1 m-0">
								<span>{editingSession ? "تعديل الجدولة" : "جدولة"}</span>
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

						{/* أزرار التحكم: عرض الجلسات، تكبير، وإغلاق */}
						<div className="flex items-center gap-1.5">
							<Button
								type="button"
								variant="ghost"
								size="sm"
								disabled={!selectedTrack}
								onClick={() => {
									if (!selectedTrack) {
										toast.info("يرجى اختيار مسار تعليمي أولاً لعرض محتواه وجدول جلساته");
										return;
									}
									setIsExpandedWithTimeline((prev) => !prev);
								}}
								className={cn(
									"h-7 px-2.5 rounded-lg text-xs font-semibold cursor-pointer gap-1 transition-colors",
									!selectedTrack
										? "opacity-50 cursor-not-allowed text-muted-foreground"
										: isExpandedWithTimeline
											? "bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800"
											: "text-purple-600 hover:text-purple-700 hover:bg-purple-50 dark:hover:bg-purple-950/40",
								)}
								title={
									!selectedTrack
										? "اختر مساراً تعليمياً أولاً لعرض محتواه"
										: isExpandedWithTimeline
											? "طي محتوى المسار"
											: "عرض خطة ومحتوى المسار"
								}
							>
								<IconCalendar className="size-3.5" />
								<span>{isExpandedWithTimeline ? "طي محتوى المسار" : "عرض محتوى المسار"}</span>
							</Button>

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

					{/* ─── 2. جسم النافذة المنقسم إلى عمودين ─── */}
					<form
						onSubmit={handleSubmit}
						className="flex-1 flex flex-col min-h-0 overflow-hidden relative"
					>
						<div
							ref={scrollContainerRef}
							className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 sm:px-5 grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start"
						>
							{/* ──── العمود الأيمن (تحديد المسار والجدولة والتفاصيل) ──── */}
							<div
								className={cn(
									"space-y-2.5",
									isExpandedWithTimeline && selectedTrack ? "lg:col-span-5" : "lg:col-span-7",
								)}
							>
								<div className="flex items-center gap-2">
									<h3 className="text-xs sm:text-sm font-bold text-foreground">
										حدد المسار التعليمي الذي يناسبك{" "}
										<span className="text-rose-500 font-bold">*</span>
									</h3>
								</div>

								{/* مربع المسار التعليمي المختار أو الإضافة */}
								<div
									className={cn(
										"rounded-2xl border bg-card p-3 space-y-2 transition-colors",
										trackError && !selectedTrack
											? "border-rose-500 bg-rose-50/20 dark:bg-rose-950/20 ring-2 ring-rose-500/20"
											: "border-border/80",
									)}
								>
									<div className="flex items-center justify-between">
										<span
											className={cn(
												"text-xs font-medium",
												trackError && !selectedTrack
													? "text-rose-600 dark:text-rose-400 font-semibold"
													: "text-muted-foreground",
											)}
										>
											{selectedTrack ? "المسار التعليمي المحدد" : "لا يوجد مسارات محدده بعد"}
										</span>
										<DropdownMenu dir="rtl">
											<DropdownMenuTrigger asChild>
												<Button
													type="button"
													className={cn(
														"h-8.5 px-4 text-xs font-semibold rounded-xl text-white cursor-pointer gap-1.5 transition-colors",
														trackError && !selectedTrack
															? "bg-rose-600 hover:bg-rose-700 ring-2 ring-rose-400/40 animate-pulse"
															: "bg-purple-600 hover:bg-purple-700",
													)}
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
																		{getDisplayName(t.category, "عام")}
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

									{/* بطاقة المسار التعليمي المختار */}
									{selectedTrack ? (
										<div className="flex items-center justify-between p-3.5 rounded-xl border border-border/80 bg-background/60 ">
											<div className="flex items-center gap-3 min-w-0">
												<div className="size-9 rounded-lg bg-purple-50 dark:bg-purple-950/60 flex items-center justify-center shrink-0 border border-purple-200 dark:border-purple-800/60 text-purple-600 dark:text-purple-400 font-mono font-bold text-xs">
													&gt;_
												</div>
												<div className="min-w-0">
													<div className="text-xs font-bold text-foreground truncate">
														{selectedTrack.name}
													</div>
													<div className="text-[11px] text-muted-foreground mt-0.5 flex items-center gap-1.5 flex-wrap">
														<span>
															{getDisplayName(selectedTrack.category, "البرمجة والمنطق")}
														</span>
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

											<div className="flex items-center gap-1.5 shrink-0">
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
										</div>
									) : trackError ? (
										<div className="flex items-center gap-2 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50/50 dark:bg-rose-950/30 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
											<IconAlertCircle className="size-4 shrink-0 text-rose-600 dark:text-rose-400" />
											<span className="font-medium">
												اختيار المسار التعليمي إجباري، انقر على «إضافة مسار تعليمي» أعلاه
												للمتابعة.
											</span>
										</div>
									) : null}
								</div>

								{/* مكان تدريس المسار */}
								<div className="space-y-2">
									<div className="text-xs font-bold text-foreground">مكان تدريس المسار</div>
									<div className="flex items-center gap-4 flex-wrap">
										<label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-foreground">
											<input
												type="radio"
												name="teachingLocation"
												value="web_app"
												checked={teachingLocation === "web_app"}
												onChange={() => setTeachingLocation("web_app")}
												className="accent-emerald-600 size-3.5 cursor-pointer"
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
												className="accent-purple-600 size-3.5 cursor-pointer"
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
												className="accent-purple-600 size-3.5 cursor-pointer"
											/>
											<span>داخل الموقع</span>
										</label>
									</div>

									{(teachingLocation === "web_app" || teachingLocation === "third_party") && (
										<div className="relative rounded-xl border border-purple-200/70 dark:border-purple-800/50 bg-purple-50/40 dark:bg-purple-950/20 p-2.5 space-y-2">
											<div className="flex items-center justify-between gap-2">
												{/* اليمين: أيقونة + العنوان + رابط الاجتماع الحقيقي */}
												<div className="flex items-center gap-2 min-w-0 flex-1">
													<div className="size-8.5 rounded-lg bg-white dark:bg-card border border-border/80 shadow-2xs flex items-center justify-center shrink-0 overflow-hidden">
														{teachingLocation === "web_app" ? (
															<SanadLogo
																iconOnly
																className="size-6.5"
															/>
														) : linkedCalendars[0] ? (
															<CalendarProviderLogo
																providerId={linkedCalendars[0]}
																className="size-6"
															/>
														) : (
															<IconLink className="size-5 text-purple-600 dark:text-purple-400" />
														)}
													</div>

													<div className="min-w-0 flex-1 space-y-0.5 text-right">
														<div className="flex items-center gap-1.5 flex-wrap">
															<span className="text-xs font-bold text-foreground">
																{teachingLocation === "web_app"
																	? "مكالمة عبر تطبيق الويب (غرفة سند)"
																	: "مكالمة عبر طرف ثالث وتقويم المواعيد"}
															</span>
															{teachingLocation === "web_app" && (
																<span className="text-[10px] px-1.5 py-0.2 rounded-md bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/50 font-semibold">
																	مباشر بالمنصة
																</span>
															)}
														</div>

														<div
															className="flex items-center gap-1.5 min-w-0"
															dir="ltr"
														>
															<input
																type="text"
																value={
																	teachingLocation === "web_app"
																		? webAppMeetingUrl
																		: thirdPartyMeetingUrl
																}
																onChange={(e) => {
																	if (teachingLocation === "web_app") {
																		setWebAppMeetingUrl(e.target.value);
																	} else {
																		setThirdPartyMeetingUrl(e.target.value);
																	}
																}}
																placeholder={
																	teachingLocation === "third_party"
																		? "https://meet.google.com/... أو https://zoom.us/j/..."
																		: "رابط مكالمة منصة سند المباشرة"
																}
																className="w-full bg-transparent text-purple-600 dark:text-purple-400 font-mono text-[11px] focus:outline-none text-left truncate placeholder:text-muted-foreground/60"
															/>
														</div>
													</div>
												</div>

												{/* اليسار: أزرار النسخ وتجديد الرابط وزر ربط التقويم */}
												<div className="flex items-center gap-1.5 shrink-0">
													{teachingLocation === "web_app" && (
														<Button
															type="button"
															variant="ghost"
															size="icon"
															onClick={() => {
																const fresh = buildPlatformMeetingUrl(
																	generatePlatformRoomCode(classroom.code || classroom.id),
																);
																setWebAppMeetingUrl(fresh);
																toast.success("تم توليد رابط غرفة جديدة على المنصة");
															}}
															className="size-7.5 rounded-lg text-muted-foreground hover:text-purple-600 cursor-pointer"
															title="توليد رابط غرفة جديد"
														>
															<IconRefresh className="size-3.5" />
														</Button>
													)}

													<Button
														type="button"
														variant="secondary"
														size="sm"
														onClick={() => handleCopyUrl(activeMeetingUrl)}
														className="h-7.5 px-2.5 text-[11px] rounded-lg cursor-pointer bg-background/90 hover:bg-background border border-border/70 text-foreground font-medium"
													>
														نسخ
													</Button>

													<div className="relative">
														<Button
															type="button"
															variant="outline"
															size="sm"
															onClick={() => {
																setPendingCalendarDraft(linkedCalendars);
																setIsCalendarConnectOpen((prev) => !prev);
															}}
															className={cn(
																"h-7.5 px-3 text-[11px] rounded-lg cursor-pointer font-semibold gap-1 transition-colors",
																isCalendarConnectOpen || linkedCalendars.length > 0
																	? "border-purple-300 dark:border-purple-700 bg-white dark:bg-card text-purple-700 dark:text-purple-300"
																	: "bg-white dark:bg-card hover:bg-muted/60 text-foreground",
															)}
														>
															<span>{linkedCalendars.length > 0 ? "مربوط" : "ربط"}</span>
															<IconChevronDown
																className={cn(
																	"size-3 transition-transform duration-150",
																	isCalendarConnectOpen && "rotate-180",
																)}
															/>
														</Button>

														{/* القائمة المنسدلة لربط التقويم (الخيارات العملية السهلة فقط) */}
														{isCalendarConnectOpen && (
															<>
																<button
																	type="button"
																	aria-label="إغلاق قائمة ربط التقويم"
																	className="fixed inset-0 z-40 bg-transparent cursor-default border-0 p-0"
																	onClick={() => setIsCalendarConnectOpen(false)}
																/>
																<div
																	className="absolute top-full mt-1 left-0 z-50 w-48 rounded-xl border border-border/80 bg-popover p-2 shadow-xl space-y-1.5 animate-in fade-in zoom-in-95 duration-150"
																	dir="rtl"
																>
																	<div className="text-center pb-1 border-b border-border/60">
																		<div className="text-[10.5px] font-bold text-foreground">
																			ربط التقويم الخاص بك
																		</div>
																	</div>

																	<div className="space-y-1">
																		{EASY_CALENDAR_PROVIDERS.map((provider) => {
																			const isChecked = pendingCalendarDraft.includes(
																				provider.id,
																			);
																			return (
																				<button
																					key={provider.id}
																					type="button"
																					onClick={() =>
																						handleTogglePendingCalendar(provider.id)
																					}
																					className={cn(
																						"w-full flex items-center justify-between gap-1.5 px-2 py-1 rounded-lg border text-right transition-colors cursor-pointer",
																						isChecked
																							? "border-purple-400/80 dark:border-purple-700 bg-purple-50/50 dark:bg-purple-950/30"
																							: "border-border/70 bg-card hover:bg-muted/40",
																					)}
																				>
																					<div className="flex items-center gap-1.5 min-w-0">
																						<div className="size-5 rounded-md bg-white dark:bg-background border border-border/70 flex items-center justify-center shrink-0">
																							<CalendarProviderLogo
																								providerId={provider.id}
																								className="size-3.5"
																							/>
																						</div>
																						<span className="text-[10.5px] font-semibold text-foreground truncate">
																							{provider.name}
																						</span>
																					</div>

																					<div
																						className={cn(
																							"size-3.5 rounded-[4px] border flex items-center justify-center shrink-0 transition-colors",
																							isChecked
																								? "bg-emerald-600 border-emerald-600 text-white"
																								: "border-border bg-background",
																						)}
																					>
																						{isChecked && (
																							<IconCheck className="size-2.5 stroke-[3]" />
																						)}
																					</div>
																				</button>
																			);
																		})}
																	</div>

																	<div className="flex items-center justify-between gap-1.5 pt-1 border-t border-border/60">
																		<Button
																			type="button"
																			variant="outline"
																			size="sm"
																			onClick={() => setIsCalendarConnectOpen(false)}
																			className="h-6.5 px-2 text-[10px] rounded-lg cursor-pointer"
																		>
																			إلغاء
																		</Button>
																		<Button
																			type="button"
																			size="sm"
																			onClick={handleConfirmCalendarConnect}
																			className="h-6.5 px-2.5 text-[10px] font-semibold rounded-lg bg-purple-600 hover:bg-purple-700 text-white cursor-pointer"
																		>
																			ربط التقويم
																		</Button>
																	</div>
																</div>
															</>
														)}
													</div>
												</div>
											</div>

											{/* شريط التقويمات المربوطة للمزامنة الفورية */}
											{linkedCalendars.length > 0 && (
												<div className="flex items-center justify-between gap-2 pt-2 border-t border-purple-200/60 dark:border-purple-800/40 flex-wrap">
													<div className="flex items-center gap-1.5 flex-wrap">
														<span className="text-[10.5px] font-semibold text-muted-foreground">
															مرتبط بالتقويم:
														</span>
														{linkedCalendars.map((provId) => {
															const prov = EASY_CALENDAR_PROVIDERS.find(
																(p) => p.id === provId,
															);
															if (!prov) return null;
															return (
																<button
																	key={prov.id}
																	type="button"
																	onClick={() => {
																		const ok = syncCalendarWithProvider(
																			prov.id,
																			buildCalendarEventsPayload(),
																			`sanad-${classroom.code || "schedule"}.ics`,
																		);
																		if (ok) {
																			toast.success(`تمت مزامنة الموعد مع ${prov.name}`);
																		}
																	}}
																	className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-white dark:bg-card border border-purple-200/80 dark:border-purple-800/60 text-[10.5px] font-semibold text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 cursor-pointer transition-colors"
																	title={`مزامنة الموعد الآن مع ${prov.name}`}
																>
																	<CalendarProviderLogo
																		providerId={prov.id}
																		className="size-3.5"
																	/>
																	<span>{prov.name}</span>
																	<IconExternalLink className="size-2.5 opacity-70" />
																</button>
															);
														})}
													</div>
													{teachingLocation === "web_app" && activeMeetingUrl && (
														<a
															href={activeMeetingUrl}
															target="_blank"
															rel="noopener noreferrer"
															className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-purple-600 dark:text-purple-400 hover:underline"
														>
															<span>فتح الغرفة</span>
															<IconExternalLink className="size-3" />
														</a>
													)}
												</div>
											)}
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

								{/* أيام الدراسة بلون المنصة الموف */}
								<div className="space-y-1.5">
									<div className="flex items-center justify-between">
										<div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
											<span>أيام الدراسة</span>
											<IconInfoCircle className="size-3.5 text-muted-foreground/60" />
										</div>
										<button
											type="button"
											onClick={() => setIsCalendarPopoverOpen((prev) => !prev)}
											className="text-[11px] font-medium text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 cursor-pointer"
										>
											<IconCalendar className="size-3" />
											<span>
												{isCalendarPopoverOpen
													? "إخفاء التقويم والوقت"
													: "تحديد من التقويم الكامل والوقت"}
											</span>
										</button>
									</div>

									{/* شبكة الأزرار المستطيلة للأيام الستة — عند النقر يتم اختيار اليوم وفتح نافذة تحديد الساعة، وإذا كان محدداً يتم إلغاؤه */}
									<div
										className="grid grid-cols-6 gap-2 w-full"
										dir="rtl"
									>
										{studyDays.map((day, idx) => {
											const isSelected = selectedDayIndices.includes(idx);
											return (
												<button
													key={day.isoDate}
													type="button"
													onClick={() => handleToggleStudyDay(day.date, idx)}
													className={cn(
														"flex flex-col items-center justify-center h-10 rounded-lg border transition-all cursor-pointer select-none bg-card",
														isSelected
															? "border-purple-600 dark:border-purple-500 bg-purple-50/50 dark:bg-purple-950/30 text-purple-600 dark:text-purple-400 font-semibold ring-2 ring-purple-200 dark:ring-purple-900/60"
															: "border-border/80 dark:border-border/60 text-muted-foreground hover:border-purple-300 dark:hover:border-purple-800 hover:bg-muted/30",
													)}
													title="انقر لتحديد اليوم واختيار وقت الإتاحة والساعة (أو إلغاء التحديد إذا كان محدداً)"
												>
													<span
														className={cn(
															"text-xs leading-none",
															isSelected
																? "font-bold text-purple-600 dark:text-purple-400"
																: "font-normal text-muted-foreground",
														)}
													>
														{day.dayNumber}
													</span>
													<span
														title={day.dayNameAr}
														className={cn(
															"text-[10px] leading-none mt-1 truncate max-w-full px-0.5",
															isSelected
																? "font-semibold text-purple-600 dark:text-purple-400"
																: "font-normal text-muted-foreground",
														)}
													>
														{day.dayNameAr}
													</span>
												</button>
											);
										})}
									</div>

									<div className="border-b border-border/70" />
								</div>

								{/* حقل الملاحظات الإضافية */}
								<div>
									<Textarea
										value={notes}
										onChange={(e) => setNotes(e.target.value)}
										placeholder="أضف ملاحظات..."
										className="text-xs rounded-xl min-h-[42px] h-[42px] bg-card border-border/80 resize-none p-2"
									/>
								</div>
							</div>

							{/* ──── العمود الأوسط / الأيسر (بيانات موظف / مدرب المسار المختار) ──── */}
							<div
								className={cn(
									"space-y-2.5",
									isExpandedWithTimeline && selectedTrack ? "lg:col-span-4" : "lg:col-span-5",
								)}
								dir="rtl"
							>
								{/* رأس البطاقة المصغرة للتعريف */}
								{selectedTrack ? (
									<div className="flex items-center gap-2.5 p-2 rounded-xl border border-border/80 bg-card">
										<div className="size-8 rounded-lg bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800/60 flex items-center justify-center shrink-0 text-purple-600 dark:text-purple-400">
											<IconDeviceDesktop className="size-4" />
										</div>
										<div className="space-y-0.5 flex-1 min-w-0">
											<div className="text-xs font-bold text-foreground truncate">
												{selectedTrack.name}
											</div>
											<div className="text-[10px] text-muted-foreground truncate">
												{`${getDisplayName(selectedTrack.category, "مسار تدريبي")} · ${selectedTrack.duration}`}
											</div>
										</div>
									</div>
								) : (
									/* هيكل لودر رمادي مطابق للصورة تماماً في حال عدم تحديد مسار بعد */
									<div className="flex items-center gap-2.5 p-2 rounded-xl border border-border/70 bg-card">
										<div className="size-8.5 rounded-lg bg-gray-200 dark:bg-gray-700/80 animate-pulse shrink-0" />
										<div className="space-y-1 flex-1 min-w-0">
											<div className="h-3 w-40 bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" />
											<div className="flex items-center gap-2">
												<div className="h-2 w-16 bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" />
												<span className="text-gray-400 dark:text-gray-600 text-xs">·</span>
												<div className="h-2 w-20 bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" />
											</div>
										</div>
									</div>
								)}

								{/* بطاقة الموظف / المدرب والمسار المختار */}
								<div className="rounded-xl border border-border/80 bg-card p-2.5 space-y-2 text-right">
									<div className="flex items-center justify-between">
										<div className="flex items-center gap-2 text-xs font-bold text-foreground">
											<IconId className="size-4 text-purple-600" />
											<span>بيانات موظف / مدرب المسار</span>
										</div>
										<div className="flex items-center gap-1.5">
											{trackTrainers.length > 0 && (
												<DropdownMenu dir="rtl">
													<DropdownMenuContent
														align="start"
														className="w-64 p-1.5"
													>
														<div className="px-2 py-1 text-[11px] font-bold text-foreground border-b border-border/60 mb-1">
															موظفو المسار المتاحون ({trackTrainers.length})
														</div>
														{trackTrainers.map((tr) => (
															<DropdownMenuItem
																key={tr.id}
																onClick={() => {
																	setSelectedTrainer(tr);
																	toast.success(`تم اختيار المدرب: ${tr.name}`);
																}}
																className="flex items-center justify-between p-2 rounded-lg cursor-pointer text-xs"
															>
																<div className="flex flex-col items-start min-w-0">
																	<span className="font-semibold text-foreground truncate">
																		{tr.name}
																	</span>
																	<span className="text-[10px] text-muted-foreground">
																		{getDisplayName(tr.role, "مدرب معتمد")}
																	</span>
																</div>
																{selectedTrainer?.id === tr.id && (
																	<IconCheck className="size-3.5 text-purple-600 shrink-0" />
																)}
															</DropdownMenuItem>
														))}
														{selectedTrainer && (
															<DropdownMenuItem
																onClick={() => {
																	setSelectedTrainer(null);
																	toast.info("تم إلغاء اختيار المدرب");
																}}
																className="text-xs p-2 text-rose-600 cursor-pointer border-t border-border/60 mt-1"
															>
																<span>بدون مدرب (إلغاء التحديد)</span>
															</DropdownMenuItem>
														)}
													</DropdownMenuContent>
												</DropdownMenu>
											)}
										</div>
									</div>

									{selectedTrainer ? (
										<>
											{/* ملف الموظف */}
											<div className="flex items-center gap-3">
												<div className="size-10 rounded-full bg-linear-to-tr from-purple-600 to-indigo-500 text-white font-bold flex items-center justify-center text-xs shrink-0 ring-2 ring-purple-100 dark:ring-purple-900/40">
													{selectedTrainer.name.slice(0, 2)}
												</div>
												<div className="min-w-0 flex-1 space-y-1">
													<div className="flex items-center gap-1.5">
														<span className="text-xs font-bold text-foreground truncate">
															{selectedTrainer.name}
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
															معرف الموظف: #{selectedTrainer.id.slice(0, 6)}
														</span>
														{selectedTrainer.email && (
															<span className="text-purple-600 dark:text-purple-400 hover:underline cursor-pointer truncate max-w-[150px]">
																{selectedTrainer.email}
															</span>
														)}
														{selectedTrainer.phone && (
															<span
																dir="ltr"
																className="text-purple-600 dark:text-purple-400 hover:underline cursor-pointer truncate font-mono"
															>
																{selectedTrainer.phone}
															</span>
														)}
													</div>
												</div>
											</div>

											{/* صندوق المسار والوظيفة بالشريط البنفسجي */}
											<div className="rounded-xl border border-border/80 border-r-[3.5px] border-r-purple-600 bg-background/60 p-2.5 space-y-1">
												<div className="text-xs font-bold text-foreground">
													{getDisplayName(selectedTrainer.role) || "مدرب معتمد للمسار"}
												</div>
												<div className="flex items-center gap-2 text-[10px] text-muted-foreground flex-wrap">
													<span className="px-1.5 py-0.5 rounded bg-muted">
														المسار: {selectedTrack ? `#${selectedTrack.code}` : "بدون مسار"}
													</span>
													<span className="px-1.5 py-0.5 rounded bg-muted">
														التصنيف:{" "}
														{selectedTrack
															? getDisplayName(selectedTrack.category, "تعليم وتدريب")
															: "عام"}
													</span>
													{selectedTrack && (
														<>
															<span className="px-1.5 py-0.5 rounded bg-muted">
																الدورات: {selectedTrack.coursesCount || 0} دورات
															</span>
															<span className="px-1.5 py-0.5 rounded bg-muted">
																المدة: {selectedTrack.duration || "غير محدد"}
															</span>
														</>
													)}
												</div>
											</div>
										</>
									) : (
										/* لودر رمادي (Skeleton Loader) مطابق للتصميم في حال لم يتم اختيار موظف بعد */
										<div className="space-y-3">
											{/* أفاتار الموظف الدائري وسطور التعريف الرمادية */}
											<div className="flex items-center gap-3">
												<div className="size-11 rounded-full bg-gray-200 dark:bg-gray-700 animate-pulse shrink-0" />
												<div className="min-w-0 flex-1 space-y-2">
													<div className="h-3.5 w-40 bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" />
													<div className="flex items-center gap-2">
														<div className="h-2.5 w-16 bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" />
														<span className="text-gray-400 dark:text-gray-600 text-xs">·</span>
														<div className="h-2.5 w-20 bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" />
													</div>
												</div>
											</div>

											{/* بطاقة المسار والوظيفة الداخلية الرمادية مطابقة للصورة */}
											<div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/30 p-3 space-y-2">
												<div className="h-3.5 w-36 bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" />
												<div className="flex items-center gap-2 pt-0.5">
													<div className="h-2.5 w-16 bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" />
													<span className="text-gray-400 dark:text-gray-600 text-xs">·</span>
													<div className="h-2.5 w-16 bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" />
													<span className="text-gray-400 dark:text-gray-600 text-xs">·</span>
													<div className="h-2.5 w-20 bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" />
												</div>
											</div>
										</div>
									)}
								</div>

								{/* معلومات الجلسة والتدريب */}
								<div className="rounded-xl border border-border/80 bg-card p-2.5 space-y-2 text-right">
									<div className="flex items-center gap-2 text-xs font-bold text-foreground">
										<IconCalendarEvent className="size-4 text-purple-600" />
										<span>معلومات الجلسة والتدريب</span>
									</div>

									<div className="space-y-2 text-xs">
										{/* المشاركون */}
										<div className="flex items-center gap-2.5 min-w-0">
											<div className="flex items-center gap-1.5 w-24 shrink-0 text-muted-foreground">
												<IconUsers className="size-4 text-muted-foreground/70" />
												<span className="text-[11px] font-medium">المشاركون</span>
											</div>
											{selectedTrainer || assignedStudentsCount > 0 ? (
												<div className="flex flex-col gap-1 flex-1 min-w-0">
													<div className="flex items-center gap-1.5 min-w-0">
														<span className="font-semibold text-foreground text-xs truncate">
															{selectedTrainer ? selectedTrainer.name : "بدون مدرب محدد"}
														</span>
														<span className="text-muted-foreground text-[11px]">
															{assignedStudentsCount > 0
																? `+ ${assignedStudentsCount} طالب معيّن`
																: "(بدون طلاب محددين)"}
														</span>
													</div>
													{assignedScheduleStudentIds.length > 0 && (
														<div className="flex items-center -space-x-1 rtl:space-x-reverse pt-0.5">
															{assignedScheduleStudentIds.slice(0, 5).map((id, idx) => {
																const sObj =
																	classroomStudents.find((s) => s.id === id) ||
																	allAvailableStudents.find((s) => s.id === id);
																const sName = sObj?.name || "طالب";
																return (
																	<div
																		key={id || idx}
																		className="size-5 rounded-full border border-background bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 text-[9px] font-bold flex items-center justify-center shrink-0"
																		title={sName}
																	>
																		{sName ? sName.slice(0, 1) : "ط"}
																	</div>
																);
															})}
															{assignedScheduleStudentIds.length > 5 && (
																<span className="text-[10px] text-muted-foreground font-mono mr-1.5">
																	+{assignedScheduleStudentIds.length - 5}
																</span>
															)}
														</div>
													)}
												</div>
											) : (
												/* لودر رمادي مطابق للصورة تماماً للمشاركين */
												<div className="flex items-center gap-2 flex-1 min-w-0">
													<div className="size-5 rounded-full bg-gray-200 dark:bg-gray-700 animate-pulse shrink-0" />
													<div className="h-2.5 w-20 bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" />
													<div className="h-2.5 w-16 bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" />
												</div>
											)}
										</div>

										{/* المكان / الرابط */}
										<div className="flex items-center gap-2.5 min-w-0">
											<div className="flex items-center gap-1.5 w-24 shrink-0 text-muted-foreground">
												<IconMapPin className="size-4 text-purple-600 dark:text-purple-400" />
												<span className="text-[11px] font-medium">الموقع / الرابط</span>
											</div>
											<div
												className="flex items-center justify-between gap-1.5 flex-1 min-w-0 bg-muted/40 border border-border/70 px-2.5 py-1 rounded-lg text-[11px] text-purple-600 dark:text-purple-400 font-mono overflow-hidden"
												dir="ltr"
											>
												<span className="truncate flex-1 text-left">
													{teachingLocation === "on_site"
														? roomName
														: activeMeetingUrl || "لم يُضف رابط خارجي بعد"}
												</span>
												<button
													type="button"
													onClick={() =>
														handleCopyUrl(
															teachingLocation === "on_site" ? roomName : activeMeetingUrl,
														)
													}
													className="text-muted-foreground hover:text-purple-600 dark:hover:text-purple-400 cursor-pointer shrink-0 ml-1"
													title="نسخ الرابط"
												>
													<IconCopy className="size-3.5" />
												</button>
											</div>
										</div>

										{/* الملاحظة */}
										<div className="flex items-center gap-2.5 min-w-0">
											<div className="flex items-center gap-1.5 w-24 shrink-0 text-muted-foreground">
												<IconNotes className="size-4 text-muted-foreground/70" />
												<span className="text-[11px] font-medium">ملاحظات</span>
											</div>
											{notes.trim() ? (
												<div className="text-[11px] text-muted-foreground truncate flex-1">
													{notes.trim()}
												</div>
											) : (
												/* لودر رمادي مطابق للصورة تماماً للملاحظة */
												<div className="flex-1 min-w-0">
													<div className="h-2.5 w-36 bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" />
												</div>
											)}
										</div>
									</div>
								</div>
							</div>

							{/* ──── العمود الأيسر (الخط الزمني لجلسات المسار المجدولة ومحتواه الحقيقي) ──── */}
							{isExpandedWithTimeline && selectedTrack && (
								<div className="lg:col-span-3 space-y-3.5">
									<ClassroomScheduleTimelinePanel
										track={selectedTrack}
										startTime={startTime}
										endTime={endTime}
										activeTrainerName={activeTrainerName}
										activeTrainerRole={activeTrainerRole}
										studyDays={studyDays}
										selectedDayIndices={selectedDayIndices}
										startDate={selectedDate}
										teachingLocation={teachingLocation}
										meetingUrl={activeMeetingUrl}
										roomName={roomName}
										notes={notes}
										assignedStudentsCount={assignedStudentsCount}
										classroomName={classroom.name}
										onClose={() => setIsExpandedWithTimeline(false)}
									/>
								</div>
							)}
						</div>

						{/* ─── 3. شريط التنبيه الأصفر الخاص بتأثير الجدولة أو التعارض ─── */}
						{activeScheduleConflict && !dismissedConflict ? (
							<div
								className={cn(
									"px-5 py-2.5 border-t border-b text-xs flex items-center justify-between gap-3 shrink-0 animate-in fade-in duration-150",
									activeScheduleConflict.kind === "time_overlap"
										? "bg-rose-50/95 dark:bg-rose-950/40 border-rose-200/90 dark:border-rose-800/60 text-rose-900 dark:text-rose-200"
										: "bg-[#FFFBEB] dark:bg-amber-950/40 border-[#FDE68A] dark:border-amber-800/60 text-[#92400E] dark:text-amber-200",
								)}
							>
								<div className="flex items-center gap-2">
									<IconAlertTriangle
										className={cn(
											"size-4 shrink-0",
											activeScheduleConflict.kind === "time_overlap"
												? "text-rose-600 dark:text-rose-400"
												: "text-amber-600 dark:text-amber-400",
										)}
									/>
									<span className="font-medium leading-relaxed">
										{activeScheduleConflict.message}
									</span>
								</div>
								<button
									type="button"
									onClick={() => setDismissedConflictKey(activeConflictKey)}
									className={cn(
										"p-1 rounded-md shrink-0 cursor-pointer",
										activeScheduleConflict.kind === "time_overlap"
											? "text-rose-700 dark:text-rose-400 hover:text-rose-900 dark:hover:text-rose-100"
											: "text-amber-700 dark:text-amber-400 hover:text-amber-900 dark:hover:text-amber-100",
									)}
									title="إخفاء التنبيه"
								>
									<IconX className="size-3.5" />
								</button>
							</div>
						) : showNotice ? (
							<div className="px-5 py-2 bg-[#FFFBEB] dark:bg-amber-950/40 border-t border-b border-[#FDE68A] dark:border-amber-900/60 text-xs text-[#92400E] dark:text-amber-300 flex items-center justify-between gap-3 shrink-0">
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
						) : null}

						{/* ─── 4. تذييل النافذة المنبثقة وأزرار الإجراءات السفلية ─── */}
						<div className="flex flex-col sm:flex-row items-center justify-between gap-2 px-4 py-2 border-t border-border/60 bg-card shrink-0">
							{/* الطرف الأيمن: أزرار البداية، المدرب، الطلاب مع الأفاتارات فوق الزر، وزر المزيد */}
							<div className="flex items-center gap-2 flex-wrap">
								{/* 1. زر البداية — ينقر عليه لفتح/طي التقويم والوقت المضمن */}
								<button
									type="button"
									onClick={() => {
										setIsCalendarPopoverOpen((prev) => !prev);
										setIsStudentsModalOpen(false);
									}}
									className={cn(
										"flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer transition-colors select-none",
										isCalendarPopoverOpen
											? "border-purple-600 bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 ring-2 ring-purple-500/20"
											: "border-border/80 bg-background hover:bg-muted/50 text-foreground",
									)}
									title="تحديد التاريخ ووقت الجلسة من التقويم"
								>
									<IconCalendar className="size-3.5 text-purple-600 dark:text-purple-400" />
									<span>البداية:</span>
									{hasSelectedTime || editingSession ? (
										<>
											<span className="font-bold text-purple-600 dark:text-purple-400">
												{startTime}
											</span>
											{selectedDayIndices.length > 0 && (
												<span className="text-[10px] text-muted-foreground mr-0.5">
													({selectedDate.getDate()} {ARABIC_MONTHS[selectedDate.getMonth()]})
												</span>
											)}
										</>
									) : (
										<span className="text-muted-foreground font-medium">
											{selectedDayIndices.length > 0
												? `${selectedDate.getDate()} ${ARABIC_MONTHS[selectedDate.getMonth()]} · اختر الوقت`
												: "غير محدد"}
										</span>
									)}
								</button>

								{/* 2. زر موظفي / مدربي المسار المختار */}
								<DropdownMenu dir="rtl">
									<DropdownMenuTrigger asChild>
										<button
											type="button"
											className={cn(
												"flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer transition-colors select-none",
												selectedTrainer
													? "border-purple-200 dark:border-purple-900/60 bg-purple-50/60 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300 hover:bg-purple-100/70"
													: "border-border/80 bg-background text-muted-foreground hover:bg-muted/50",
											)}
											title={
												selectedTrack
													? "تحديد موظف/مدرب المسار للجلسة"
													: "حدد مساراً أولاً لاختيار موظفيه"
											}
										>
											<IconUser className="size-3.5 text-purple-600 dark:text-purple-400" />
											<span className="text-muted-foreground">المدرب:</span>
											<span className="font-bold truncate max-w-[130px] text-foreground">
												{selectedTrainer ? selectedTrainer.name : "غير محدد"}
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
											<div className="p-3 text-center space-y-2.5">
												<div className="size-8 rounded-full bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 mx-auto flex items-center justify-center border border-purple-200 dark:border-purple-800">
													<IconUserPlus className="size-4" />
												</div>
												<div className="space-y-0.5">
													<div className="text-xs font-bold text-foreground">
														لا يوجد موظفون مسجلون لهذا المسار حالياً
													</div>
													<div className="text-[10px] text-muted-foreground leading-relaxed">
														يمكنك تعيين موظفين للمسار لتتمكن من اختيار المدرب المناسب للحصة
													</div>
												</div>
												<Button
													type="button"
													size="sm"
													onClick={() => setIsStaffSheetOpen(true)}
													className="w-full h-8 text-xs font-semibold rounded-xl bg-purple-600 hover:bg-purple-700 text-white cursor-pointer gap-1.5 "
												>
													<IconPlus className="size-3.5" />
													<span>تعيين موظف للمسار الآن</span>
												</Button>
											</div>
										) : (
											<div className="space-y-1.5">
												<div className="space-y-1 max-h-52 overflow-y-auto">
													{trackTrainers.map((trainer) => {
														const isSelected = selectedTrainer?.id === trainer.id;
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
																			{getDisplayName(trainer.role, "مدرب معتمد")} ·{" "}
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

													{selectedTrainer && (
														<button
															type="button"
															onClick={() => {
																setSelectedTrainer(null);
																toast.info("تم إلغاء تحديد المدرب");
															}}
															className="w-full flex items-center justify-between p-2 rounded-lg text-right text-xs hover:bg-muted text-rose-600 cursor-pointer border-t border-border/50 mt-1"
														>
															<span>بدون مدرب (إلغاء التحديد)</span>
														</button>
													)}
												</div>
												<div className="pt-1 border-t border-border/60">
													<button
														type="button"
														onClick={() => setIsStaffSheetOpen(true)}
														className="w-full flex items-center justify-center gap-1.5 p-1.5 rounded-lg border border-dashed border-purple-300 dark:border-purple-800 text-purple-600 dark:text-purple-400 hover:bg-purple-50/50 dark:hover:bg-purple-950/30 text-xs font-semibold cursor-pointer transition-colors"
													>
														<IconPlus className="size-3.5" />
														<span>إضافة / تعديل موظفي المسار</span>
													</button>
												</div>
											</div>
										)}
									</DropdownMenuContent>
								</DropdownMenu>

								{/* 3. زر الطلاب مع ظهور أفاتارات الطلاب فوق الزر مباشرة */}
								<div className="relative">
									{assignedStudentsCount > 0 && (
										<div className="absolute bottom-full mb-1.5 right-0 flex items-center -space-x-1.5 rtl:space-x-reverse bg-card/95 backdrop-blur-xs border border-border/80 shadow-md px-1.5 py-0.5 rounded-full z-10 animate-in fade-in slide-in-from-bottom-1 pointer-events-none">
											{selectedStudentObjects.slice(0, 4).map((st, idx) => (
												<div
													key={st.id || idx}
													className={cn(
														"size-5.5 rounded-full border-2 border-background flex items-center justify-center text-[8px] font-bold shrink-0 text-white shadow-2xs",
														st.avatarColor || "bg-purple-600",
													)}
													title={st.name}
												>
													{st.initials || st.name.slice(0, 1)}
												</div>
											))}
											{assignedStudentsCount > 4 && (
												<div className="size-5.5 rounded-full border-2 border-background bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center text-[8px] font-bold shrink-0">
													+{assignedStudentsCount - 4}
												</div>
											)}
										</div>
									)}
									<button
										type="button"
										onClick={() => {
											setIsStudentsModalOpen((prev) => !prev);
											setIsCalendarPopoverOpen(false);
										}}
										className={cn(
											"flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer transition-colors select-none",
											isStudentsModalOpen
												? "border-purple-600 bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 ring-2 ring-purple-500/20"
												: assignedStudentsCount > 0
													? "border-border/80 bg-background hover:bg-muted/50 text-foreground"
													: "border-border/60 bg-muted/30 text-muted-foreground",
										)}
										title="تعيين الطلاب المؤهلين للمسار"
									>
										<IconUsers className="size-3.5 text-purple-600 dark:text-purple-400" />
										<span>الطلاب:</span>
										<span className="font-bold text-foreground">
											{assignedStudentsCount > 0
												? `${assignedStudentsCount} طالب`
												: "بدون طلاب"}
										</span>
										<IconChevronDown
											className={cn(
												"size-3 text-muted-foreground ml-0.5 transition-transform duration-150",
												isStudentsModalOpen && "rotate-180",
											)}
										/>
									</button>
								</div>

								{/* 4. زر المزيد (...) كما في الصورة */}
								<DropdownMenu dir="rtl">
									<DropdownMenuTrigger asChild>
										<button
											type="button"
											className="size-8 rounded-xl border border-border/80 bg-background hover:bg-muted/50 text-muted-foreground hover:text-foreground flex items-center justify-center cursor-pointer transition-colors"
											title="المزيد من الخيارات"
										>
											<span className="font-bold leading-none -mt-1 text-sm tracking-widest">
												...
											</span>
										</button>
									</DropdownMenuTrigger>
									<DropdownMenuContent
										align="start"
										className="w-48 p-1"
									>
										<DropdownMenuItem
											onClick={() => handleResetCalendar()}
											className="text-xs cursor-pointer"
										>
											إعادة ضبط المواعيد
										</DropdownMenuItem>
										<DropdownMenuItem
											onClick={() => {
												setNotes("");
												toast.info("تم تفريغ الملاحظات");
											}}
											className="text-xs cursor-pointer"
										>
											تفريغ الملاحظات
										</DropdownMenuItem>
									</DropdownMenuContent>
								</DropdownMenu>

								{/* خيار أنشئ المزيد (يُخفى أثناء تعديل جلسة) */}
								{!editingSession && (
									<div className="flex items-center gap-1.5 mr-1">
										<Checkbox
											id="create-more"
											checked={createMore}
											onCheckedChange={(c) => setCreateMore(Boolean(c))}
										/>
										<Label
											htmlFor="create-more"
											className="text-xs cursor-pointer select-none font-medium text-muted-foreground"
										>
											أنشئ المزيد
										</Label>
									</div>
								)}
							</div>

							{/* الطرف الأيسر: إشعار الواتساب وزر الإرسال */}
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
									disabled={
										createSessionsMutation.isPending || updateSessionMutation.isPending
									}
									className="h-9 px-6 text-xs font-semibold rounded-xl bg-purple-600 hover:bg-purple-700 text-white cursor-pointer gap-1.5 transition-colors disabled:opacity-60"
								>
									<IconCalendarPlus className="size-3.5" />
									<span>
										{editingSession
											? updateSessionMutation.isPending
												? "جاري حفظ التعديلات..."
												: "حفظ التعديلات"
											: createSessionsMutation.isPending
												? "جاري الجدولة..."
												: "جدولة"}
									</span>
								</Button>
							</div>
						</div>
					</form>

					{/* نافذة التقويم ووقت الإتاحة العائمة فوق زر البداية مباشرة مطابقة للتصميم */}
					{isCalendarPopoverOpen && (
						<>
							<button
								type="button"
								aria-label="إغلاق التقويم"
								className="fixed inset-0 z-40 bg-transparent cursor-default border-0 p-0"
								onClick={() => setIsCalendarPopoverOpen(false)}
							/>
							<div
								className="absolute bottom-14 right-4 z-50 max-h-[calc(100%-4rem)] overflow-y-auto shadow-2xl rounded-2xl border border-border/80 bg-card animate-in fade-in zoom-in-95 duration-150"
								dir="rtl"
							>
								<ClassroomCalendarPicker
									selectedDate={selectedDate}
									onSelectDate={handleSelectCalendarDate}
									startTime={startTime}
									endTime={endTime}
									onSelectTimeSlot={handleSelectTimeSlot}
									onCustomTimeChange={handleCustomTimeChange}
									whatsappNotify={whatsappNotify}
									onWhatsappNotifyChange={setWhatsappNotify}
									enableRecurring={enableRecurring}
									onEnableRecurringChange={setEnableRecurring}
									onReset={handleResetCalendar}
									onClose={() => setIsCalendarPopoverOpen(false)}
									existingSessions={allCombinedSessions}
									selectedStudents={selectedStudentObjects}
									currentTrackId={selectedTrack?.id}
									scheduledDates={scheduledDates}
								/>
							</div>
						</>
					)}

					{/* نافذة تعيين الطلاب المؤهلين العائمة فوق زر الطلاب مباشرة وبحجم واسع مطابق للتصميم */}
					<ClassroomScheduleStudentsDialog
						open={isStudentsModalOpen}
						onOpenChange={setIsStudentsModalOpen}
						classroom={classroom}
						selectedStudentIds={assignedScheduleStudentIds}
						onSaveStudents={(ids) => {
							setAssignedScheduleStudentIds(ids);
						}}
						embedded={true}
						existingSessions={allCombinedSessions}
						scheduledDates={scheduledDates}
						selectedDate={selectedDate}
						startTime={startTime}
						endTime={endTime}
					/>
				</DialogContent>
			</Dialog>

			{/* سايد شيت إضافة وتعيين موظفي المسار مطابق لثيم المنصة تماماً */}
			<AssignTrackStaffSheet
				open={isStaffSheetOpen}
				onOpenChange={setIsStaffSheetOpen}
				track={selectedTrack}
				trackName={selectedTrack?.name}
				title="تعيين موظفي المسار التعليمي"
				initialSelectedStaffIds={trackTrainers.map((t) => t.id)}
				onSaveStaff={handleSaveStaffFromSheet}
			/>
		</>
	);
}
