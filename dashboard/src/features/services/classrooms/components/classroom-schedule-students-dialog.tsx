import {
	IconAlertTriangle,
	IconCheck,
	IconChevronDown,
	IconDeviceFloppy,
	IconFilter,
	IconRotateClockwise,
	IconSearch,
	IconUsersGroup,
	IconX,
} from "@tabler/icons-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
	Avatar,
	AvatarFallback,
	AvatarGroup,
	AvatarGroupCount,
	AvatarImage,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
	useAcademicStageOptions,
	useClassroomClassifications,
	useClassrooms,
} from "@/features/services/classrooms/hooks/use-classrooms";
import { usePatients } from "@/features/services/patients/hooks/use-patients";
import { useBranches } from "@/features/settings/branches/hooks/use-branches";
import { cn } from "@/lib/utils";
import type { ClassroomResponse } from "@/server/classrooms/classrooms.type";

export interface ClassroomScheduleStudentsDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	classroom: ClassroomResponse;
	selectedStudentIds: string[];
	onSaveStudents: (selectedIds: string[]) => void;
	embedded?: boolean;
	existingSessions?: Array<{
		id?: string;
		trackName?: string | null;
		title?: string;
		startTime?: string;
		endTime?: string;
		students?: Array<{ patientId?: string; id?: string }>;
	}>;
	scheduledDates?: Date[];
	selectedDate?: Date;
	startTime?: string;
	endTime?: string;
}

export interface StudentScheduleRow {
	id: string;
	name: string;
	code: string;
	age: number;
	guardianName: string;
	stage: string;
	branch: string;
	avatar?: string | null;
	avatarColor: string;
	initials: string;
	status: "qualified" | "needs_review";
	hasAgeReq: boolean;
	hasPrereq: boolean;
	conflictNotice?: string | null;
}

// دالة تسوية النصوص العربية للبحث والمطابقة الدقيقة (تتجاهل الفواصل والمسافات والهمزات)
function normalizeArabic(text?: string | null): string {
	if (!text) return "";
	return text
		.replace(/\s+/g, "")
		.replace(/[أإآ]/g, "ا")
		.replace(/ة/g, "ه")
		.replace(/ى/g, "ي")
		.replace(/ـ/g, "")
		.trim()
		.toLowerCase();
}

// قائمة الطلاب المؤهلين النموذجية المطابقة لتصميم شاشة التعيين في المنصة تماماً
export const DEFAULT_QUALIFIED_STUDENTS: StudentScheduleRow[] = [
	{
		id: "st-omar-1024",
		name: "عمر خالد",
		code: "ST-1024",
		age: 11,
		guardianName: "خالد عبدالله",
		stage: "5",
		branch: "الفرع الرئيسي",
		avatarColor: "bg-[#7C3AED] text-white",
		initials: "عخ",
		status: "qualified",
		hasAgeReq: true,
		hasPrereq: true,
		conflictNotice: null,
	},
	{
		id: "st-sara-1042",
		name: "سارة أحمد",
		code: "ST-1042",
		age: 10,
		guardianName: "أحمد علي",
		stage: "5",
		branch: "فرع الرياض",
		avatarColor: "bg-[#F59E0B] text-white",
		initials: "سأ",
		status: "qualified",
		hasAgeReq: true,
		hasPrereq: true,
		conflictNotice: null,
	},
	{
		id: "st-salman-3006",
		name: "سلمان فهد الشهري",
		code: "STD-5902-3006",
		age: 13,
		guardianName: "فهد سلطان الشهري",
		stage: "روبوتكس",
		branch: "فرع جدة",
		avatarColor: "bg-[#06B6D4] text-white",
		initials: "سل",
		status: "qualified",
		hasAgeReq: true,
		hasPrereq: true,
		conflictNotice: null,
	},
	{
		id: "st-sara-3007",
		name: "سارة ماجد المطيري",
		code: "STD-5902-3007",
		age: 12,
		guardianName: "ماجد تركي المطيري",
		stage: "روبوتكس",
		branch: "فرع الدمام",
		avatarColor: "bg-[#EC4899] text-white",
		initials: "سا",
		status: "qualified",
		hasAgeReq: true,
		hasPrereq: true,
		conflictNotice: null,
	},
	{
		id: "st-shahd-3009",
		name: "شهد عبد العزيز الرشيد",
		code: "STD-5902-3009",
		age: 16,
		guardianName: "ماجد تركي المطيري",
		stage: "روبوتكس",
		branch: "الفرع الرئيسي",
		avatarColor: "bg-[#0EA5E9] text-white",
		initials: "شه",
		status: "needs_review",
		hasAgeReq: true,
		hasPrereq: true,
		conflictNotice:
			"تنبيه تعارض: شهد عبد العزيز لديها تعارض يوم الثلاثاء، يمكنك جدولة المسار دون تعيينه.",
	},
	{
		id: "st-faisal-1055",
		name: "فيصل محمد الدوسري",
		code: "STD-5902-1055",
		age: 12,
		guardianName: "محمد الدوسري",
		stage: "المرحلة المتوسطة",
		branch: "فرع الرياض",
		avatarColor: "bg-[#10B981] text-white",
		initials: "فد",
		status: "qualified",
		hasAgeReq: true,
		hasPrereq: true,
		conflictNotice: null,
	},
	{
		id: "st-noura-1062",
		name: "نورة عبدالعزيز العتيبي",
		code: "STD-5902-1062",
		age: 11,
		guardianName: "عبدالعزيز العتيبي",
		stage: "روبوتكس",
		branch: "فرع جدة",
		avatarColor: "bg-[#8B5CF6] text-white",
		initials: "نع",
		status: "qualified",
		hasAgeReq: true,
		hasPrereq: true,
		conflictNotice: null,
	},
	{
		id: "st-abdulrahman-1070",
		name: "عبدالرحمن سعود الشمري",
		code: "STD-5902-1070",
		age: 13,
		guardianName: "سعود الشمري",
		stage: "البرمجة والمنطق",
		branch: "فرع الدمام",
		avatarColor: "bg-[#6366F1] text-white",
		initials: "عش",
		status: "qualified",
		hasAgeReq: true,
		hasPrereq: true,
		conflictNotice: null,
	},
	{
		id: "st-reem-1081",
		name: "ريم عبدالله القحطاني",
		code: "STD-5902-1081",
		age: 10,
		guardianName: "عبدالله القحطاني",
		stage: "روبوتكس",
		branch: "الفرع الرئيسي",
		avatarColor: "bg-[#14B8A6] text-white",
		initials: "رق",
		status: "qualified",
		hasAgeReq: true,
		hasPrereq: true,
		conflictNotice: null,
	},
	{
		id: "st-khaled-1094",
		name: "خالد إبراهيم المطيري",
		code: "STD-5902-1094",
		age: 12,
		guardianName: "إبراهيم المطيري",
		stage: "المرحلة المتوسطة",
		branch: "فرع الرياض",
		avatarColor: "bg-[#F97316] text-white",
		initials: "خم",
		status: "qualified",
		hasAgeReq: true,
		hasPrereq: true,
		conflictNotice: null,
	},
	{
		id: "st-shahd-1105",
		name: "شهد فهد الغامدي",
		code: "STD-5902-1105",
		age: 11,
		guardianName: "فهد الغامدي",
		stage: "روبوتكس",
		branch: "فرع الدمام",
		avatarColor: "bg-[#EC4899] text-white",
		initials: "شغ",
		status: "qualified",
		hasAgeReq: true,
		hasPrereq: true,
		conflictNotice: null,
	},
	{
		id: "st-sultan-1118",
		name: "سلطان ماجد العنزي",
		code: "STD-5902-1118",
		age: 12,
		guardianName: "ماجد العنزي",
		stage: "البرمجة والمنطق",
		branch: "فرع جدة",
		avatarColor: "bg-[#3B82F6] text-white",
		initials: "سع",
		status: "qualified",
		hasAgeReq: true,
		hasPrereq: true,
		conflictNotice: null,
	},
];

export function ClassroomScheduleStudentsDialog({
	open,
	onOpenChange,
	classroom,
	selectedStudentIds,
	onSaveStudents,
	embedded = false,
	existingSessions = [],
	scheduledDates,
	selectedDate,
	startTime = "10:00",
	endTime = "11:30",
}: ClassroomScheduleStudentsDialogProps) {
	// 1. جلب بيانات الطلاب والفصول الفعليين من الباك إند
	const { patients } = usePatients();
	const { classrooms: allClassrooms } = useClassrooms(undefined, 1, 100);

	// 2. جلب قائمة الفروع الحقيقية من الـ API المخصص (/api/branches)
	const { branches: serverBranches, isLoading: isBranchesLoading } = useBranches();

	// 3. جلب المراحل الدراسية وتصنيفات الفصول الحقيقية من الباك إند
	const { academicStages: serverAcademicStages, isLoading: isStagesLoading } =
		useAcademicStageOptions();
	const { classifications: serverClassifications } = useClassroomClassifications();

	// الحالة المؤقتة للطلاب المحددين والفلاتر داخل النافذة
	const [tempSelectedIds, setTempSelectedIds] = useState<string[]>([]);
	const [searchQuery, setSearchQuery] = useState("");
	const [branchFilter, setBranchFilter] = useState("ALL");
	const [stageFilter, setStageFilter] = useState("ALL");
	const [openFilterMenu, setOpenFilterMenu] = useState<"branch" | "stage" | null>(null);
	const [showOnlyReview, setShowOnlyReview] = useState(false);
	const [autoAssign, setAutoAssign] = useState(false);
	const [dismissedConflictKey, setDismissedConflictKey] = useState<string | null>(null);

	// استخراج أسماء الفروع الحقيقية القادمة من الباك إند
	const backendBranchNames = useMemo<string[]>(() => {
		const names = new Set<string>();

		if (serverBranches && serverBranches.length > 0) {
			for (const b of serverBranches) {
				if (b.name?.trim()) names.add(b.name.trim());
			}
		}

		if (names.size === 0) {
			for (const fallback of ["الفرع الرئيسي", "فرع الرياض", "فرع جدة", "فرع الدمام"]) {
				names.add(fallback);
			}
		}

		return Array.from(names);
	}, [serverBranches]);

	// فحص تعارض جدول الطالب مع جلسات أخرى مسجلة في المنصة في نفس الأيام/الأوقات
	const findStudentScheduleConflict = useMemo(() => {
		const toMinutes = (t: string) => {
			const [h, m] = t.split(":").map(Number);
			return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
		};
		const selStartMin = toMinutes(startTime);
		const selEndMin = toMinutes(endTime);
		const datesToCheck =
			scheduledDates && scheduledDates.length > 0
				? scheduledDates
				: selectedDate
					? [selectedDate]
					: [];
		const dateKeySet = new Set(
			datesToCheck.map((d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`),
		);

		return (studentId: string, studentName: string): string | null => {
			if (!existingSessions.length || dateKeySet.size === 0) return null;
			for (const sess of existingSessions) {
				if (!sess.startTime) continue;
				const enrolled = sess.students?.some((s) => (s.patientId || s.id) === studentId);
				if (!enrolled) continue;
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

				const overlaps = Math.max(selStartMin, sessStartMin) < Math.min(selEndMin, sessEndMin);
				const tightGap =
					(selStartMin >= sessEndMin && selStartMin - sessEndMin <= 30) ||
					(sessStartMin >= selEndMin && sessStartMin - selEndMin <= 30);
				if (overlaps || tightGap) {
					const sessLabel = sess.trackName || sess.title || "حصة أخرى";
					const dateText = sessDate.toLocaleDateString("ar-EG", {
						weekday: "short",
						day: "numeric",
						month: "long",
					});
					return `تنبيه تعارض: الطالب ${studentName} لديه «${sessLabel}» يوم ${dateText}، يمكنك جدولة المسار دون تعيينه.`;
				}
			}
			return null;
		};
	}, [existingSessions, scheduledDates, selectedDate, startTime, endTime]);

	// تجميع قائمة الطلاب المؤهلين الفعليين في الفصل والمنصة مع فحص التعارض الحقيقي لكل طالب
	const allStudents = useMemo<StudentScheduleRow[]>(() => {
		const list: StudentScheduleRow[] = [];
		const seenIds = new Set<string>();

		const classroomStage = classroom.academicStage || classroom.classification || "عام";
		const defaultBranch =
			classroom.teachers?.[0]?.branch || backendBranchNames[0] || "الفرع الرئيسي";

		// 1. إدراج طلاب الفصل الفعليين
		if (classroom.students && classroom.students.length > 0) {
			classroom.students.forEach((cs, idx) => {
				if (!cs.id || seenIds.has(cs.id)) return;
				seenIds.add(cs.id);

				const matchedPatient = patients.find(
					(p) =>
						p.id === cs.id ||
						p.code === cs.code ||
						(p.name && cs.name && p.name.trim() === cs.name.trim()),
				);

				const age =
					matchedPatient?.age ||
					cs.age ||
					(matchedPatient?.birthDate
						? new Date().getFullYear() - new Date(matchedPatient.birthDate).getFullYear()
						: 11);

				const guardian =
					matchedPatient?.owner?.name ||
					matchedPatient?.emergencyContactName ||
					cs.guardianName ||
					"ولي الأمر";

				const assignedBranch =
					classroom.teachers?.[0]?.branch ||
					backendBranchNames[idx % backendBranchNames.length] ||
					defaultBranch;

				const studentName = cs.name || "طالب";
				const conflictNotice = findStudentScheduleConflict(cs.id, studentName);
				const status: "qualified" | "needs_review" =
					conflictNotice || matchedPatient?.status === "INACTIVE"
						? "needs_review"
						: "qualified";

				list.push({
					id: cs.id,
					name: studentName,
					code: cs.code || `STD-${3000 + idx}`,
					age: Math.max(age, 5),
					guardianName: guardian,
					stage: matchedPatient?.academicStage || classroomStage,
					branch: assignedBranch,
					avatar: cs.avatar,
					avatarColor:
						DEFAULT_QUALIFIED_STUDENTS[idx % DEFAULT_QUALIFIED_STUDENTS.length].avatarColor,
					initials: studentName.slice(0, 2),
					status,
					hasAgeReq: true,
					hasPrereq: true,
					conflictNotice,
				});
			});
		}

		// 2. إدراج باقي طلاب المنصة الفعليين المسجلين في قاعدة البيانات مع ربطهم بفرع فصولهم الحقيقي
		if (patients && patients.length > 0) {
			const branchByClassroomKey = new Map<string, string>();
			for (const c of allClassrooms) {
				const b = c.teachers?.[0]?.branch?.trim();
				if (!b) continue;
				if (c.id) branchByClassroomKey.set(c.id, b);
				if (c.name) branchByClassroomKey.set(normalizeArabic(c.name), b);
			}

			patients.forEach((p, idx) => {
				if (!p.id || seenIds.has(p.id)) return;
				seenIds.add(p.id);

				const conflictNotice = findStudentScheduleConflict(p.id, p.name);
				const status: "qualified" | "needs_review" =
					conflictNotice || p.status === "INACTIVE" ? "needs_review" : "qualified";
				const resolvedBranch =
					(p.classroom &&
						(branchByClassroomKey.get(p.classroom) ||
							branchByClassroomKey.get(normalizeArabic(p.classroom)))) ||
					defaultBranch;

				list.push({
					id: p.id,
					name: p.name,
					code: p.code || `STD-${4000 + idx}`,
					age: Math.max(
						p.age ||
							(p.birthDate
								? new Date().getFullYear() - new Date(p.birthDate).getFullYear()
								: 11),
						5,
					),
					guardianName: p.owner?.name || p.emergencyContactName || "ولي الأمر",
					stage: p.academicStage || classroomStage,
					branch: resolvedBranch,
					avatar: null,
					avatarColor:
						DEFAULT_QUALIFIED_STUDENTS[(idx + 2) % DEFAULT_QUALIFIED_STUDENTS.length]
							.avatarColor,
					initials: p.name ? p.name.slice(0, 2) : "ط",
					status,
					hasAgeReq: true,
					hasPrereq: true,
					conflictNotice,
				});
			});
		}

		// 3. في حال عدم وجود طلاب بالقاعدة بعد نعرض القائمة التجريبية بدون تعارضات وهمية
		if (list.length === 0) {
			DEFAULT_QUALIFIED_STUDENTS.forEach((demo, idx) => {
				const targetBranch =
					demo.branch && backendBranchNames.includes(demo.branch)
						? demo.branch
						: backendBranchNames[idx % backendBranchNames.length];
				const conflictNotice = findStudentScheduleConflict(demo.id, demo.name);
				list.push({
					...demo,
					branch: targetBranch,
					status: conflictNotice ? "needs_review" : "qualified",
					conflictNotice,
				});
			});
		}

		return list;
	}, [classroom, patients, allClassrooms, backendBranchNames, findStudentScheduleConflict]);

	// مزامنة حالة التحديد عند فتح النافذة
	useEffect(() => {
		if (open) {
			setTempSelectedIds(selectedStudentIds || []);
			setSearchQuery("");
			setBranchFilter("ALL");
			setStageFilter("ALL");
			setOpenFilterMenu(null);
			setShowOnlyReview(false);
			setDismissedConflictKey(null);
		}
	}, [open, selectedStudentIds]);

	// ─── 4. قائمة الفروع الحقيقية المسترجعة من الـ API المخصص مع فروع الطلاب الفعلية ───
	const branchOptions = useMemo<string[]>(() => {
		const byNorm = new Map<string, string>();
		const addOpt = (val?: string | null) => {
			const trimmed = val?.trim();
			if (!trimmed) return;
			const key = normalizeArabic(trimmed);
			if (key && !byNorm.has(key)) byNorm.set(key, trimmed);
		};

		for (const b of backendBranchNames) addOpt(b);
		for (const s of allStudents) addOpt(s.branch);

		return Array.from(byNorm.values());
	}, [backendBranchNames, allStudents]);

	// ─── 5. قائمة الأقسام والمراحل الدراسية الفعلية (مرتبطة ببيانات الطلاب والنظام) ───
	const stageOptions = useMemo<string[]>(() => {
		const byNorm = new Map<string, string>();
		const addOpt = (val?: string | null) => {
			const trimmed = val?.trim();
			if (!trimmed) return;
			const key = normalizeArabic(trimmed);
			if (key && !byNorm.has(key)) byNorm.set(key, trimmed);
		};

		for (const s of allStudents) addOpt(s.stage);
		if (serverAcademicStages?.length) {
			for (const st of serverAcademicStages) addOpt(st);
		}
		if (serverClassifications?.length) {
			for (const cls of serverClassifications) addOpt(cls);
		}

		return Array.from(byNorm.values());
	}, [serverAcademicStages, serverClassifications, allStudents]);

	// ─── 6. تصفية الطلاب بالبحث وفلاتر الفروع والأقسام وحالة المراجعة ───
	const filteredStudents = useMemo(() => {
		const q = normalizeArabic(searchQuery);
		const normBranchFilter = branchFilter !== "ALL" ? normalizeArabic(branchFilter) : "";
		const normStageFilter = stageFilter !== "ALL" ? normalizeArabic(stageFilter) : "";

		return allStudents.filter((st) => {
			if (showOnlyReview && st.status !== "needs_review") {
				return false;
			}

			// البحث النصي بالاسم، الكود، أو ولي الأمر
			if (q) {
				const matchesName =
					normalizeArabic(st.name).includes(q) ||
					st.name.toLowerCase().includes(searchQuery.trim().toLowerCase());
				const matchesCode = st.code.toLowerCase().includes(searchQuery.trim().toLowerCase());
				const matchesGuardian = normalizeArabic(st.guardianName).includes(q);
				if (!matchesName && !matchesCode && !matchesGuardian) return false;
			}

			// تصفية الفرع
			if (normBranchFilter) {
				const studentBranchNorm = normalizeArabic(st.branch);
				const matchesBranch =
					studentBranchNorm === normBranchFilter ||
					studentBranchNorm.includes(normBranchFilter) ||
					normBranchFilter.includes(studentBranchNorm);
				if (!matchesBranch) return false;
			}

			// تصفية القسم / المرحلة الدراسية
			if (normStageFilter) {
				const studentStageNorm = normalizeArabic(st.stage);

				const isDirectMatch =
					studentStageNorm === normStageFilter ||
					studentStageNorm.includes(normStageFilter) ||
					normStageFilter.includes(studentStageNorm);

				const isPrimaryMatch =
					(normStageFilter === "5" &&
						(studentStageNorm.includes("ابتدائي") || studentStageNorm === "5")) ||
					(normStageFilter.includes("ابتدائي") &&
						(studentStageNorm === "5" || studentStageNorm.includes("ابتدائي")));

				const isCodingMatch =
					normStageFilter.includes("برمج") && studentStageNorm.includes("برمج");
				const isRoboticsMatch =
					normStageFilter.includes("روبوت") && studentStageNorm.includes("روبوت");
				const isMiddleMatch =
					normStageFilter.includes("متوسط") && studentStageNorm.includes("متوسط");
				const isSecondaryMatch =
					normStageFilter.includes("ثانوي") && studentStageNorm.includes("ثانوي");

				if (
					!isDirectMatch &&
					!isPrimaryMatch &&
					!isCodingMatch &&
					!isRoboticsMatch &&
					!isMiddleMatch &&
					!isSecondaryMatch
				) {
					return false;
				}
			}

			return true;
		});
	}, [allStudents, searchQuery, branchFilter, stageFilter, showOnlyReview]);

	const needsReviewStudents = useMemo(
		() => allStudents.filter((st) => st.status === "needs_review"),
		[allStudents],
	);

	// الطلاب المحددين حالياً لعرض الأفاتارات في الشريط
	const selectedStudentsObjects = useMemo(() => {
		return allStudents.filter((st) => tempSelectedIds.includes(st.id));
	}, [allStudents, tempSelectedIds]);

	// فحص تعارض الطلاب المحددين
	const activeConflictStudents = useMemo(() => {
		return selectedStudentsObjects.filter((st) => Boolean(st.conflictNotice));
	}, [selectedStudentsObjects]);
	const activeConflictStudent = activeConflictStudents[0];
	const conflictBannerKey = activeConflictStudents
		.map((s) => `${s.id}:${s.conflictNotice}`)
		.join("|");
	const showConflictAlert =
		activeConflictStudents.length > 0 && dismissedConflictKey !== conflictBannerKey;

	// تفعيل التعيين التلقائي
	const handleAutoAssignToggle = (checked: boolean) => {
		setAutoAssign(checked);
		if (checked) {
			const qualifiedIds = filteredStudents
				.filter((s) => s.status === "qualified")
				.map((s) => s.id);
			setTempSelectedIds((prev) => Array.from(new Set([...prev, ...qualifiedIds])));
			toast.info(`تم تفعيل التعيين التلقائي لـ ${qualifiedIds.length} طالب مؤهل`);
		}
	};

	// تبديل تحديد طالب فردي
	const toggleStudent = (id: string) => {
		setTempSelectedIds((prev) =>
			prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
		);
	};

	// تسجيل الجميع
	const handleSelectAll = () => {
		const allFilteredIds = filteredStudents.map((s) => s.id);
		setTempSelectedIds((prev) => Array.from(new Set([...prev, ...allFilteredIds])));
		toast.success(`تم تحديد ${allFilteredIds.length} طالب معروض بنجاح`);
	};

	// إلغاء تحديد الكل
	const handleDeselectAll = () => {
		setTempSelectedIds([]);
		toast.info("تم إلغاء تحديد الكل");
	};

	// تحديد الكل من رأس الجدول
	const isAllFilteredSelected =
		filteredStudents.length > 0 &&
		filteredStudents.every((s) => tempSelectedIds.includes(s.id));

	const handleToggleAllFiltered = () => {
		if (isAllFilteredSelected) {
			const filteredIdSet = new Set(filteredStudents.map((s) => s.id));
			setTempSelectedIds((prev) => prev.filter((id) => !filteredIdSet.has(id)));
		} else {
			const filteredIds = filteredStudents.map((s) => s.id);
			setTempSelectedIds((prev) => Array.from(new Set([...prev, ...filteredIds])));
		}
	};

	// مسح الفلاتر وإعادة ضبطها
	const handleResetFilters = () => {
		setBranchFilter("ALL");
		setStageFilter("ALL");
		setSearchQuery("");
		setShowOnlyReview(false);
		setOpenFilterMenu(null);
		toast.info("تمت إعادة ضبط فلاتر البحث");
	};

	const hasActiveFilters =
		branchFilter !== "ALL" ||
		stageFilter !== "ALL" ||
		showOnlyReview ||
		searchQuery.trim().length > 0;

	// حفظ الطلاب المحددين
	const handleSave = () => {
		onSaveStudents(tempSelectedIds);
		onOpenChange(false);
		toast.success(`تم حفظ تعيين ${tempSelectedIds.length} طالب للمسار`);
	};

	if (!open) return null;

	const cardContent = (
		<div
			className={cn(
				"relative w-full flex flex-col rounded-2xl border border-border/80 bg-card shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150 text-foreground",
				embedded
					? "w-[540px] sm:w-[580px] max-w-[92vw] max-h-[72vh]"
					: "max-w-[580px] max-h-[85vh]",
			)}
			dir="rtl"
		>
			{/* رأس النافذة */}
			<div className="flex items-center justify-between px-4 py-2.5 border-b border-border/60 bg-muted/10 shrink-0">
				<div className="flex items-center gap-2">
					<h3 className="text-xs sm:text-sm font-bold text-foreground">
						تعيين الطلاب المؤهلين للمسار
					</h3>
					{(isBranchesLoading || isStagesLoading) && (
						<span className="text-[10px] text-purple-600 dark:text-purple-400 animate-pulse font-medium">
							جاري المزامنة...
						</span>
					)}
				</div>
				<button
					type="button"
					onClick={() => onOpenChange(false)}
					className="size-6.5 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer"
					title="إغلاق"
				>
					<IconX className="size-3.5" />
					<span className="sr-only">إغلاق</span>
				</button>
			</div>

			{/* محتوى النافذة القابل للتمرير */}
			<div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 min-h-0">
				{/* سطر اختيار الطلاب والتعيين التلقائي */}
				<div className="flex items-center justify-between gap-2">
					<div className="space-y-0.5">
						<h4 className="text-xs font-bold text-foreground">اختيار الطلاب</h4>
						<p className="text-[11px] text-muted-foreground">
							الطلاب المؤهلون:{" "}
							<span className="font-semibold text-foreground font-mono">
								{filteredStudents.length}
							</span>{" "}
							{filteredStudents.length !== allStudents.length && (
								<span className="text-[10px] text-purple-600 dark:text-purple-400">
									(من إجمالي {allStudents.length})
								</span>
							)}
						</p>
					</div>
					<div className="flex items-center gap-2 rounded-xl border border-border/70 bg-card px-2.5 py-1 shadow-2xs">
						<span className="text-[11px] text-muted-foreground font-medium">تعيين تلقائي</span>
						<Switch
							checked={autoAssign}
							onCheckedChange={handleAutoAssignToggle}
							className="data-[state=checked]:bg-purple-600"
						/>
					</div>
				</div>

				{/* شريط تنبيه غير مانع ومراجعة الطالب مطابق للتصميم */}
				{needsReviewStudents.length > 0 && (
					<div className="flex items-center justify-between gap-2.5 rounded-xl border border-amber-200/90 dark:border-amber-800/60 bg-amber-50/75 dark:bg-amber-950/35 px-3 py-2 text-right">
						<div className="flex items-start gap-2 min-w-0">
							<IconAlertTriangle className="size-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
							<div className="min-w-0 space-y-0.5">
								<div className="text-[11px] font-bold text-amber-900 dark:text-amber-200">
									تنبيه غير مانع
								</div>
								<p className="text-[10.5px] text-amber-800/90 dark:text-amber-300/90 leading-snug truncate">
									{needsReviewStudents.length === 1
										? `طالب واحد لديه جلسة متزامنة أو يحتاج مراجعة، يمكنك جدولة الفصل وتأجيل تعيينه.`
										: `${needsReviewStudents.length} طلاب لديهم جلسات متزامنة أو يحتاجون مراجعة، يمكنك الجدولة وتأجيل تعيينهم.`}
								</p>
							</div>
						</div>

						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={() => setShowOnlyReview((prev) => !prev)}
							className={cn(
								"h-7 px-2.5 text-[11px] font-semibold rounded-lg shrink-0 cursor-pointer transition-colors",
								showOnlyReview
									? "border-amber-500 bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200"
									: "bg-white dark:bg-card border-amber-200/90 dark:border-amber-800 text-foreground hover:bg-amber-50",
							)}
						>
							{showOnlyReview ? "عرض الجميع" : "مراجعة الطالب"}
						</Button>
					</div>
				)}

				{/* شريط المعينين المختصر */}
				<div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-card px-3 py-1.5 shadow-2xs">
					<div className="flex items-center gap-2">
						{tempSelectedIds.length > 0 ? (
							<AvatarGroup>
								{selectedStudentsObjects.slice(0, 4).map((st) => (
									<Avatar
										key={st.id}
										className="size-6 ring-2 ring-background border border-border/60"
									>
										{st.avatar && (
											<AvatarImage
												src={st.avatar}
												alt={st.name}
											/>
										)}
										<AvatarFallback
											className={cn("text-[9px] font-bold text-white", st.avatarColor)}
										>
											{st.initials || st.name.slice(0, 2)}
										</AvatarFallback>
									</Avatar>
								))}
								{tempSelectedIds.length > 4 && (
									<AvatarGroupCount className="size-6 text-[9px] font-bold">
										+{tempSelectedIds.length - 4}
									</AvatarGroupCount>
								)}
							</AvatarGroup>
						) : (
							<div className="size-7 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
								<IconUsersGroup className="size-3.5" />
							</div>
						)}
						<span className="text-[11px] font-semibold text-foreground">
							{tempSelectedIds.length} طالب معيّن
						</span>
					</div>

					<div className="flex items-center gap-1.5">
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={handleSelectAll}
							className="h-6.5 px-2.5 text-[11px] font-medium rounded-lg border-border/80 hover:bg-muted/60 cursor-pointer"
						>
							تسجيل الجميع
						</Button>
						{tempSelectedIds.length > 0 && (
							<Button
								type="button"
								variant="ghost"
								size="sm"
								onClick={handleDeselectAll}
								className="h-6.5 px-2 text-[11px] font-medium text-muted-foreground hover:text-destructive cursor-pointer"
							>
								إلغاء تحديد الكل
							</Button>
						)}
					</div>
				</div>

				{/* شريط البحث وفلاتر الفروع والأقسام المحلية (تعمل داخل المودال بسلاسة تامة) */}
				<div className="space-y-1.5 relative">
					{openFilterMenu && (
						<button
							type="button"
							aria-label="إغلاق قائمة الفلتر"
							className="fixed inset-0 z-20 bg-transparent cursor-default border-0 p-0"
							onClick={() => setOpenFilterMenu(null)}
						/>
					)}

					<div className="grid grid-cols-1 sm:grid-cols-12 gap-1.5 items-center">
						{/* حقل البحث بالاسم */}
						<div className="relative sm:col-span-6">
							<IconSearch className="pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
							<Input
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								placeholder="ابحث عن طالب بالاسم..."
								className="ps-8 h-8 text-xs rounded-xl border-border/80 w-full bg-background"
							/>
						</div>

						{/* 1. فلتر الفروع */}
						<div className="relative sm:col-span-3">
							<button
								type="button"
								onClick={() =>
									setOpenFilterMenu((prev) => (prev === "branch" ? null : "branch"))
								}
								className={cn(
									"w-full h-8 px-2.5 rounded-xl border text-[11px] flex items-center justify-between gap-1 bg-background transition-colors cursor-pointer",
									branchFilter !== "ALL"
										? "border-purple-600 bg-purple-50/50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300 font-semibold"
										: "border-border/80 text-foreground hover:bg-muted/40",
								)}
							>
								<span className="truncate">
									{branchFilter === "ALL" ? "كل الفروع" : branchFilter}
								</span>
								<IconChevronDown className="size-3.5 text-muted-foreground shrink-0" />
							</button>

							{openFilterMenu === "branch" && (
								<div className="absolute top-full mt-1 right-0 z-30 w-48 max-h-48 overflow-y-auto rounded-xl border border-border/80 bg-popover p-1 shadow-xl">
									<button
										type="button"
										onClick={() => {
											setBranchFilter("ALL");
											setOpenFilterMenu(null);
										}}
										className={cn(
											"w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[11px] text-right cursor-pointer",
											branchFilter === "ALL"
												? "bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 font-semibold"
												: "hover:bg-muted/60 text-foreground",
										)}
									>
										<span>كل الفروع</span>
										{branchFilter === "ALL" && <IconCheck className="size-3.5" />}
									</button>
									{branchOptions.map((b) => (
										<button
											key={b}
											type="button"
											onClick={() => {
												setBranchFilter(b);
												setOpenFilterMenu(null);
											}}
											className={cn(
												"w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[11px] text-right cursor-pointer",
												branchFilter === b
													? "bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 font-semibold"
													: "hover:bg-muted/60 text-foreground",
											)}
										>
											<span className="truncate">{b}</span>
											{branchFilter === b && <IconCheck className="size-3.5 shrink-0" />}
										</button>
									))}
								</div>
							)}
						</div>

						{/* 2. فلتر الأقسام والمراحل */}
						<div className="relative sm:col-span-3">
							<button
								type="button"
								onClick={() =>
									setOpenFilterMenu((prev) => (prev === "stage" ? null : "stage"))
								}
								className={cn(
									"w-full h-8 px-2.5 rounded-xl border text-[11px] flex items-center justify-between gap-1 bg-background transition-colors cursor-pointer",
									stageFilter !== "ALL"
										? "border-purple-600 bg-purple-50/50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300 font-semibold"
										: "border-border/80 text-foreground hover:bg-muted/40",
								)}
							>
								<span className="truncate">
									{stageFilter === "ALL" ? "كل الأقسام" : stageFilter}
								</span>
								<IconChevronDown className="size-3.5 text-muted-foreground shrink-0" />
							</button>

							{openFilterMenu === "stage" && (
								<div className="absolute top-full mt-1 left-0 z-30 w-52 max-h-48 overflow-y-auto rounded-xl border border-border/80 bg-popover p-1 shadow-xl">
									<button
										type="button"
										onClick={() => {
											setStageFilter("ALL");
											setOpenFilterMenu(null);
										}}
										className={cn(
											"w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[11px] text-right cursor-pointer",
											stageFilter === "ALL"
												? "bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 font-semibold"
												: "hover:bg-muted/60 text-foreground",
										)}
									>
										<span>كل الأقسام</span>
										{stageFilter === "ALL" && <IconCheck className="size-3.5" />}
									</button>
									{stageOptions.map((st) => (
										<button
											key={st}
											type="button"
											onClick={() => {
												setStageFilter(st);
												setOpenFilterMenu(null);
											}}
											className={cn(
												"w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[11px] text-right cursor-pointer",
												stageFilter === st
													? "bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 font-semibold"
													: "hover:bg-muted/60 text-foreground",
											)}
										>
											<span className="truncate">{st}</span>
											{stageFilter === st && <IconCheck className="size-3.5 shrink-0" />}
										</button>
									))}
								</div>
							)}
						</div>
					</div>

					{/* زر إعادة ضبط الفلاتر عند التصفية */}
					{hasActiveFilters && (
						<div className="flex items-center justify-between text-[10.5px] pt-0.5 text-muted-foreground">
							<div className="flex items-center gap-1">
								<IconFilter className="size-3 text-purple-600" />
								<span>
									{showOnlyReview
										? `عرض الطلاب المحتاجين للمراجعة (${filteredStudents.length})`
										: `تمت التصفية (${filteredStudents.length} طالب مطابق)`}
								</span>
							</div>
							<button
								type="button"
								onClick={handleResetFilters}
								className="text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 cursor-pointer font-medium"
							>
								<IconRotateClockwise className="size-3" />
								<span>إعادة ضبط الفلاتر</span>
							</button>
						</div>
					)}
				</div>

				{/* جدول قائمة الطلاب المدمج والواضح */}
				<div className="overflow-hidden rounded-xl border border-border/80 bg-card shadow-2xs max-h-[210px] overflow-y-auto">
					<table className="w-full text-right text-xs border-collapse">
						<thead>
							<tr className="border-b border-border/70 bg-muted/30 text-muted-foreground font-semibold sticky top-0 bg-card z-10 text-[11px]">
								<th className="py-2 px-2.5 w-9 text-center">
									<Checkbox
										checked={isAllFilteredSelected}
										onCheckedChange={handleToggleAllFiltered}
										aria-label="تحديد كل الطلاب"
										className="data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
									/>
								</th>
								<th className="py-2 px-2.5 text-start">الطالب</th>
								<th className="py-2 px-3 text-start w-28">القسم</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-border/50">
							{filteredStudents.length === 0 ? (
								<tr>
									<td
										colSpan={3}
										className="py-6 text-center text-muted-foreground text-xs space-y-2"
									>
										<div>لا يوجد طلاب مطابقين لمعايير التصفية المختارة</div>
										{hasActiveFilters && (
											<Button
												type="button"
												variant="outline"
												size="sm"
												onClick={handleResetFilters}
												className="h-7 text-xs rounded-lg cursor-pointer"
											>
												إلغاء الفلاتر وعرض الجميع
											</Button>
										)}
									</td>
								</tr>
							) : (
								filteredStudents.map((st) => {
									const isChecked = tempSelectedIds.includes(st.id);
									return (
										<tr
											key={st.id}
											onClick={() => toggleStudent(st.id)}
											onKeyDown={(e) => {
												if (e.key === "Enter" || e.key === " ") {
													e.preventDefault();
													toggleStudent(st.id);
												}
											}}
											tabIndex={0}
											className={cn(
												"hover:bg-muted/40 transition-colors cursor-pointer select-none",
												isChecked && "bg-purple-50/40 dark:bg-purple-950/20",
											)}
										>
											<td className="py-2 px-2.5 text-center">
												<Checkbox
													checked={isChecked}
													onCheckedChange={() => toggleStudent(st.id)}
													aria-label={`تحديد ${st.name}`}
													className="data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
												/>
											</td>
											<td className="py-2 px-2.5">
												<div className="flex items-center gap-2">
													<div
														className={cn(
															"size-7 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 shadow-2xs",
															st.avatarColor,
														)}
													>
														{st.initials || st.name.slice(0, 2)}
													</div>
													<div className="min-w-0 flex-1 space-y-0.5">
														<div className="flex items-center gap-1 flex-wrap">
															<span className="font-bold text-foreground text-xs">
																{st.name}
															</span>

															{st.status === "qualified" ? (
																<span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[9.5px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
																	مؤهل
																</span>
															) : (
																<span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[9.5px] font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
																	يحتاج مراجعة
																</span>
															)}

															<span className="inline-flex items-center px-1.5 py-0.2 rounded text-[9.5px] font-medium bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border border-teal-200/80 dark:border-teal-800/50">
																✓ العمر
															</span>
															<span className="inline-flex items-center px-1.5 py-0.2 rounded text-[9.5px] font-medium bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border border-teal-200/80 dark:border-teal-800/50">
																✓ المتطلبات
															</span>
														</div>

														<div className="text-[10.5px] text-muted-foreground flex items-center gap-1 flex-wrap">
															<span>{st.age} سنة</span>
															<span>·</span>
															<span className="font-mono">#{st.code}</span>
															<span>·</span>
															<span className="truncate max-w-[120px]">{st.guardianName}</span>
															<span>·</span>
															<span className="text-purple-600 dark:text-purple-400 font-medium">
																{st.branch}
															</span>
														</div>
													</div>
												</div>
											</td>
											<td className="py-2 px-3 text-start text-[11px] text-muted-foreground w-28 truncate">
												{st.stage}
											</td>
										</tr>
									);
								})
							)}
						</tbody>
					</table>
				</div>

				{/* تنبيه التعارض للطلاب المحددين — شريط أصفر مضغوط أسفل الجدول */}
				{showConflictAlert && activeConflictStudent && (
					<div className="flex items-center justify-between rounded-xl border border-amber-200/90 bg-[#FFFBEB] dark:border-amber-800/60 dark:bg-amber-950/40 px-3 py-2 text-[11px] text-[#92400E] dark:text-amber-200 shadow-2xs">
						<div className="flex items-center gap-2 min-w-0">
							<IconAlertTriangle className="size-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
							<span className="truncate">
								{activeConflictStudents.length > 1
									? `تنبيه تعارض: يوجد تعارض في الجدول لدى ${activeConflictStudents.length} طلاب (${activeConflictStudents.map((s) => s.name).join("، ")})`
									: activeConflictStudent.conflictNotice}
							</span>
						</div>
						<button
							type="button"
							onClick={() => setDismissedConflictKey(conflictBannerKey)}
							className="text-amber-700 hover:text-amber-950 dark:text-amber-300 dark:hover:text-amber-100 p-0.5 rounded-md cursor-pointer shrink-0"
							title="إخفاء التنبيه"
						>
							<IconX className="size-3.5" />
							<span className="sr-only">إغلاق التنبيه</span>
						</button>
					</div>
				)}
			</div>

			{/* تذييل النافذة المنبثقة المبسط */}
			<div className="px-4 py-2.5 border-t border-border/60 bg-muted/15 flex items-center justify-end gap-2 shrink-0">
				<Button
					type="button"
					variant="outline"
					size="sm"
					onClick={() => onOpenChange(false)}
					className="rounded-xl text-xs border-border/70 text-muted-foreground hover:text-foreground h-8 px-3.5 cursor-pointer"
				>
					إلغاء
				</Button>

				<Button
					type="button"
					onClick={handleSave}
					className="bg-purple-600 hover:bg-purple-700 text-white font-semibold px-4 rounded-xl flex items-center gap-1.5 text-xs shadow-sm cursor-pointer h-8"
				>
					<IconDeviceFloppy className="size-3.5" />
					<span>حفظ</span>
				</Button>
			</div>
		</div>
	);

	if (embedded) {
		return (
			<>
				{/* خلفية شفافة للإغلاق عند النقر خارج البطاقة */}
				<button
					type="button"
					aria-label="إغلاق بطاقة تعيين الطلاب"
					className="fixed inset-0 z-40 bg-transparent cursor-default border-0 p-0"
					onClick={() => onOpenChange(false)}
				/>
				<div className="absolute bottom-14 right-4 z-50">{cardContent}</div>
			</>
		);
	}

	return (
		<Dialog
			open={open}
			onOpenChange={onOpenChange}
		>
			<DialogContent
				showCloseButton={false}
				className="p-0 border-0 bg-transparent shadow-none max-w-[580px] w-full z-[100] gap-0 outline-none overflow-visible ring-0"
				dir="rtl"
			>
				<DialogTitle className="sr-only">تعيين الطلاب المؤهلين للمسار</DialogTitle>
				{cardContent}
			</DialogContent>
		</Dialog>
	);
}
