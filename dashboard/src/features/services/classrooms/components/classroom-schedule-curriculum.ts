import type { CourseDetailResponse } from "@sanad/contracts/runtime/server/training/training.type";
import { parseTrackStructure } from "@/features/services/training/components/track-structure-step";
import type { TrackRow } from "@/features/services/training/components/tracks-view";
import { api } from "@/lib/api";

export interface CurriculumLessonMeta {
	id?: string;
	title: string;
	unitId?: string;
	durationSeconds?: number | null;
	/** الفاصل الزمني (بالأيام) المطلوب بعد هذا الدرس قبل الدرس أو الوحدة التالية */
	gapDaysAfter?: number;
}

export interface CurriculumCourseMeta {
	lessonTitles: string[];
	lessons: CurriculumLessonMeta[];
	estimatedDurationWeeks?: number | null;
}

export interface CurriculumScheduleItem {
	id: string;
	title: string;
	courseId?: string;
	stage: string;
	type: "COURSE" | "PAGE" | "QUIZ";
	lessonsCount: number;
	durationWeeks: number;
	durationHours: number;
	durationText?: string;
	intervalDaysAfter?: number;
	lessonTitles: string[];
	lessons?: CurriculumLessonMeta[];
}

export interface TrackBuiltinItem {
	id?: string;
	type: "COURSE" | "PAGE" | "QUIZ";
	courseId?: string;
	refId?: string;
	title: string;
	durationText?: string;
	durationWeeks?: number;
	durationHours?: number;
	intervalDaysAfter?: number;
	lessonsCount?: number;
	status?: string;
	iconColor?: string;
	updatedDate?: string;
	lessonTitles?: string[];
}

export interface TrackBuiltinStage {
	id?: string;
	title?: string;
	description?: string;
	items?: TrackBuiltinItem[];
}

export interface TrackBuiltinStructure {
	priorityPath: "SEQUENTIAL" | "FLEXIBLE";
	stages: TrackBuiltinStage[];
}

export const BUILTIN_REAL_TRACK_STRUCTURES: Record<string, TrackBuiltinStructure> = {
	"trk-scratch-001": {
		priorityPath: "SEQUENTIAL",
		stages: [
			{
				id: "stg-scr-01",
				title: "المستوى الأول: أساسيات سكراتش والرسوم المتحركة",
				description: "فهم الكتل البرمجية وتصميم أول قصة تفاعلية",
				items: [
					{
						id: "item-scr-c1",
						type: "COURSE",
						courseId: "crs-scr-101",
						title: "مدخل إلى عالم سكراتش الإبداعي",
						durationText: "8 ساعات تدريبية",
						durationWeeks: 2,
						durationHours: 8,
						lessonsCount: 4,
						status: "PUBLISHED",
						iconColor: "amber",
						updatedDate: "2026-11-20",
						lessonTitles: [
							"التعرف على واجهة سكراتش والكائنات والخلفيات",
							"كتل الحركة والتوجيه وتغيير المظاهر",
							"الأصوات والتحكم بالوسائط التفاعلية",
							"مشروعك الأول: بطاقة تهنئة متحركة",
						],
					},
					{
						id: "item-scr-c2",
						type: "COURSE",
						courseId: "crs-scr-102",
						title: "القصص الرقمية والحوارات التفاعلية",
						durationText: "8 ساعات تدريبية",
						durationWeeks: 2,
						durationHours: 8,
						lessonsCount: 4,
						status: "PUBLISHED",
						iconColor: "orange",
						updatedDate: "2026-11-21",
						lessonTitles: [
							"تزامن الحوارات بين الشخصيات التفاعلية",
							"التبديل بين المشاهد والخلفيات المتعددة",
							"تسجيل المؤثرات الصوتية الخاصة وتعديلها",
							"تطبيق عملي: مسرحية تفاعلية مصغرة",
						],
					},
					{
						id: "item-scr-c3",
						type: "COURSE",
						courseId: "crs-scr-103",
						title: "الرسم الهندسي والكتل الإضافية Pen Blocks",
						durationText: "8 ساعات تدريبية",
						durationWeeks: 2,
						durationHours: 8,
						lessonsCount: 4,
						status: "PUBLISHED",
						iconColor: "purple",
						updatedDate: "2026-11-22",
						lessonTitles: [
							"استخدام امتداد القلم لرسم الأشكال الهندسية",
							"الزوايا وحساب التكرار في الأشكال المنتظمة",
							"تصميم أنماط زخرفية رقمية مذهلة",
							"مشروع مرسم الفنان الرقمي",
						],
					},
				],
			},
			{
				id: "stg-scr-02",
				title: "المستوى الثاني: الألعاب التفاعلية والمنطق الحسابي",
				description: "بناء ألعاب المتاهة والتقاط العناصر وحساب النقاط",
				items: [
					{
						id: "item-scr-c4",
						type: "COURSE",
						courseId: "crs-scr-104",
						title: "تصميم وبرمجة لعبة المتاهة الذكية",
						durationText: "9 ساعات تدريبية",
						durationWeeks: 2,
						durationHours: 9,
						lessonsCount: 4,
						status: "PUBLISHED",
						iconColor: "emerald",
						updatedDate: "2026-11-22",
						lessonTitles: [
							"استشعار الجدران والحدود اللونية",
							"بناء شروط الفوز والخسارة وإعادة المحاولة",
							"إضافة بوابات سرية ومكافآت في المتاهة",
							"اختبار اللعبة وتحسين سرعة استجابة اللاعب",
						],
					},
					{
						id: "item-scr-c5",
						type: "COURSE",
						courseId: "crs-scr-105",
						title: "المتغيرات وعداد النقاط والوقت",
						durationText: "8 ساعات تدريبية",
						durationWeeks: 2,
						durationHours: 8,
						lessonsCount: 4,
						status: "PUBLISHED",
						iconColor: "blue",
						updatedDate: "2026-11-23",
						lessonTitles: [
							"إنشاء المتغيرات العامة والخاصة بالكائن",
							"برمجة مؤقت زمني تنازلي Countdown Timer",
							"حساب أفضل نتيجة High Score محلياً",
							"مشروع لعبة التقاط التفاح السريع",
						],
					},
					{
						id: "item-scr-c6",
						type: "COURSE",
						courseId: "crs-scr-106",
						title: "بث الرسائل والتحكم بالأحداث المتعددة",
						durationText: "8 ساعات تدريبية",
						durationWeeks: 2,
						durationHours: 8,
						lessonsCount: 4,
						status: "PUBLISHED",
						iconColor: "cyan",
						updatedDate: "2026-11-23",
						lessonTitles: [
							"مفهوم بث الرسائل Broadcast وإشارات البداية",
							"التحكم بالواجهات الرسومية وأزرار القوائم",
							"الانتقال بين مراحل ومستويات اللعبة",
							"بناء لعبة متعددة الشاشات والمراحل",
						],
					},
				],
			},
			{
				id: "stg-scr-03",
				title: "المستوى الثالث: خوارزميات الاستنساخ والذكاء الاصطناعي",
				description: "المشاريع المتقدمة واستنساخ العناصر والتعرف على الصوت والصورة",
				items: [
					{
						id: "item-scr-c7",
						type: "COURSE",
						courseId: "crs-scr-107",
						title: "تقنيات الاستنساخ Clones ومحاكاة الجاذبية",
						durationText: "12 ساعة تدريبية",
						durationWeeks: 2,
						durationHours: 12,
						lessonsCount: 4,
						status: "PUBLISHED",
						iconColor: "purple",
						updatedDate: "2026-11-23",
						lessonTitles: [
							"توليد كائنات متعددة ديناميكياً باستخدام Clones",
							"إدارة ذاكرة الكائنات وحذف النسخ المنتهية",
							"محاكاة فيزياء القفز والجاذبية في ألعاب المنصات",
							"مشروع لعبة منصات Platformer Game كاملة",
						],
					},
					{
						id: "item-scr-c8",
						type: "COURSE",
						courseId: "crs-scr-108",
						title: "الكتل المخصص My Blocks وتحسين الكفاءة",
						durationText: "10 ساعات تدريبية",
						durationWeeks: 2,
						durationHours: 10,
						lessonsCount: 4,
						status: "PUBLISHED",
						iconColor: "pink",
						updatedDate: "2026-11-24",
						lessonTitles: [
							"بناء دوال مخصصة مع مدخلات رقمية ونصية",
							"تشغيل الكتل دون تحديث الشاشة لتسريع الأداء",
							"تصحيح الأخطاء البرمجية المتقدمة Debugging",
							"هيكلة الكود وفق أفضل الممارسات البرمجية",
						],
					},
					{
						id: "item-scr-c9",
						type: "COURSE",
						courseId: "crs-scr-109",
						title: "المشروع الختامي ومعرض إبداعات المبرمج الصغير",
						durationText: "12 ساعة تدريبية",
						durationWeeks: 2,
						durationHours: 12,
						lessonsCount: 4,
						status: "PUBLISHED",
						iconColor: "indigo",
						updatedDate: "2026-11-24",
						lessonTitles: [
							"التخطيط المعماري للمشروع النهائي الشامل",
							"تطبيق كافة المهارات المنطقية والحسابية",
							"إجراء التقييم التفاعلي ومراجعة الأقران",
							"عرض ونشر المشروع في مجتمع المبتكرين",
						],
					},
				],
			},
		],
	},
	"trk-rawan-001": {
		priorityPath: "SEQUENTIAL",
		stages: [
			{
				id: "stg-rwn-01",
				title: "المستوى الأول: التأسيس والمنطق البرمجي",
				description: "تأسيس المفاهيم الأساسية للتفكير المنطقي والخوارزميات",
				items: [
					{
						id: "item-rwn-c1",
						type: "COURSE",
						courseId: "crs-rwn-101",
						title: "دورة المبادئ التأسيسية لـ روان",
						durationText: "8 ساعات تدريبية",
						durationWeeks: 2,
						durationHours: 8,
						lessonsCount: 4,
						status: "PUBLISHED",
						iconColor: "purple",
						updatedDate: "2026-11-20",
						lessonTitles: [
							"مقدمة في التفكير الخوارزمي وحل المشكلات",
							"المتغيرات والعمليات الحسابية والمنطقية",
							"الجمل الشرطية والتحكم في مسار البرنامج",
							"الحلقات التكرارية والتطبيق العملي الأول",
						],
					},
					{
						id: "item-rwn-p1",
						type: "PAGE",
						title: "دليل المعايير البرمجية لبيئة روان",
						durationText: "قراءة إرشادية",
						durationWeeks: 1,
						durationHours: 1,
						lessonsCount: 1,
						status: "PUBLISHED",
						iconColor: "blue",
					},
				],
			},
			{
				id: "stg-rwn-02",
				title: "المستوى الثاني: البرمجة المتقدمة والمشاريع",
				description: "تطوير التطبيقات التفاعلية وبناء المشاريع الشاملة",
				items: [
					{
						id: "item-rwn-c2",
						type: "COURSE",
						courseId: "crs-rwn-102",
						title: "برمجة المشاريع التفاعلية والتطبيقات",
						durationText: "10 ساعات تدريبية",
						durationWeeks: 2,
						durationHours: 10,
						lessonsCount: 4,
						status: "PUBLISHED",
						iconColor: "emerald",
						updatedDate: "2026-11-22",
						lessonTitles: [
							"الدوال وتنظيم الوحدات البرمجية Modular Code",
							"هياكل البيانات والقوائم التفاعلية",
							"مقدمة في البرمجة كائنية التوجه (OOP)",
							"بناء المشروع النهائي واختبار الكفاءة البرمجية",
						],
					},
					{
						id: "item-rwn-q1",
						type: "QUIZ",
						title: "التقييم الشامل لكفاءة البرمجة والمنطق",
						durationText: "اختبار تقييمي",
						durationWeeks: 1,
						durationHours: 1,
						lessonsCount: 1,
						status: "PUBLISHED",
						iconColor: "orange",
					},
				],
			},
		],
	},
	"trk-ai-002": {
		priorityPath: "SEQUENTIAL",
		stages: [
			{
				id: "stg-ai-01",
				title: "المستوى الأول: أساسيات بايثون ومعالجة البيانات",
				description: "إتقان البرمجة بلغة بايثون والتعامل مع البيانات الضخمة",
				items: [
					{
						id: "item-ai-c1",
						type: "COURSE",
						courseId: "crs-ai-101",
						title: "لغة بايثون للذكاء الاصطناعي والبيانات",
						durationText: "10 ساعات تدريبية",
						durationWeeks: 2,
						durationHours: 10,
						lessonsCount: 4,
						status: "PUBLISHED",
						iconColor: "blue",
						updatedDate: "2026-11-20",
						lessonTitles: [
							"بيئة العمل في بايثون ومفاهيم البرمجة الموجهة للبيانات",
							"العمليات المتقدمة على المصفوفات باستخدام NumPy",
							"تنظيف وهيكلة مجموعات البيانات بـ Pandas",
							"تصور البيانات وتحليل الأنماط Visual Analytics",
						],
					},
				],
			},
			{
				id: "stg-ai-02",
				title: "المستوى الثاني: تعلم الآلة والشبكات العصبية",
				description: "تدريب ونشر النماذج الذكية التنبؤية والتوليدية",
				items: [
					{
						id: "item-ai-c2",
						type: "COURSE",
						courseId: "crs-ai-102",
						title: "تطوير ونشر نماذج تعلم الآلة",
						durationText: "12 ساعة تدريبية",
						durationWeeks: 2,
						durationHours: 12,
						lessonsCount: 4,
						status: "PUBLISHED",
						iconColor: "purple",
						updatedDate: "2026-11-21",
						lessonTitles: [
							"خوارزميات التعلم الخاضع للإشراف Supervised Models",
							"تقييم دقة النماذج وضبط المعاملات Hyperparameters",
							"أساسيات الشبكات العصبية العميقة Deep Learning",
							"بناء واجهة تطبيق ذكي وربط النموذج بالسحابة",
						],
					},
				],
			},
		],
	},
	"trk-robotics-003": {
		priorityPath: "SEQUENTIAL",
		stages: [
			{
				id: "stg-rob-01",
				title: "المستوى الأول: الدوائر الإلكترونية وبرمجة المتحكمات",
				description: "هندسة الدوائر الكهربائية والتحكم بالمستشعرات",
				items: [
					{
						id: "item-rob-c1",
						type: "COURSE",
						courseId: "crs-rob-101",
						title: "الدوائر الإلكترونية وبرمجة الأردوينو",
						durationText: "8 ساعات تدريبية",
						durationWeeks: 2,
						durationHours: 8,
						lessonsCount: 4,
						status: "PUBLISHED",
						iconColor: "orange",
						updatedDate: "2026-11-19",
						lessonTitles: [
							"مبادئ الإلكترونيات وقراءة المخططات الهندسية",
							"برمجة المتحكمات وقراءة إشارات الحساسات",
							"التحكم بمحركات السيرفو ومحركات الخطوة Stepper",
							"بناء دائرة متكاملة لقياس المسافات والبيئة",
						],
					},
				],
			},
			{
				id: "stg-rob-02",
				title: "المستوى الثاني: الروبوتات التفاعلية والسباقات",
				description: "بناء وتجميع روبوت المسابقات وتفادي العقبات الذكي",
				items: [
					{
						id: "item-rob-c2",
						type: "COURSE",
						courseId: "crs-rob-102",
						title: "بناء وبرمجة الروبوت التنافسي",
						durationText: "10 ساعات تدريبية",
						durationWeeks: 2,
						durationHours: 10,
						lessonsCount: 4,
						status: "PUBLISHED",
						iconColor: "emerald",
						updatedDate: "2026-11-21",
						lessonTitles: [
							"تصميم الهيكل الميكانيكي وتوزيع الأحمال",
							"خوارزمية تتبع المسار Line Tracking المتقدمة",
							"تجاوز العقبات وتفادي الاصطدام الذاتي",
							"اختبارات السرعة والتحدي التنافسي النهائي",
						],
					},
				],
			},
		],
	},
	"trk-web-004": {
		priorityPath: "SEQUENTIAL",
		stages: [
			{
				id: "stg-web-01",
				title: "المستوى الأول: واجهات الويب التفاعلية الحديثة",
				description: "بناء تطبيقات الويب الحديثة ذات الاستجابة السريعة",
				items: [
					{
						id: "item-web-c1",
						type: "COURSE",
						courseId: "crs-web-101",
						title: "تطوير واجهات المستخدم بـ React & Tailwind",
						durationText: "12 ساعة تدريبية",
						durationWeeks: 2,
						durationHours: 12,
						lessonsCount: 4,
						status: "PUBLISHED",
						iconColor: "blue",
						updatedDate: "2026-11-18",
						lessonTitles: [
							"أساسيات React الحديثة وهيكلة المكونات State & Props",
							"بناء أنظمة التصميم والتنسيق المتجاوب بـ Tailwind CSS",
							"إدارة الحالة وإرسال الطلبات إلى الخوادم REST API",
							"تحسين سرعة التحميل وتجربة المستخدم Web Performance",
						],
					},
				],
			},
			{
				id: "stg-web-02",
				title: "المستوى الثاني: تطوير الخوادم وقواعد البيانات",
				description: "هندسة الباك إند وقواعد البيانات السحابية المتكاملة",
				items: [
					{
						id: "item-web-c2",
						type: "COURSE",
						courseId: "crs-web-102",
						title: "هندسة الخوادم وقواعد البيانات السحابية",
						durationText: "14 ساعة تدريبية",
						durationWeeks: 2,
						durationHours: 14,
						lessonsCount: 4,
						status: "PUBLISHED",
						iconColor: "purple",
						updatedDate: "2026-11-20",
						lessonTitles: [
							"بناء وتأمين خوادم Node.js و Elysia",
							"تصميم قواعد البيانات العلائقية بـ PostgreSQL و Prisma",
							"نظام المصادقة وحماية البيانات Authentication & RBAC",
							"نشر التطبيق على السحابة وإدارة البيئة الإنتاجية",
						],
					},
				],
			},
		],
	},
	"trk-game-005": {
		priorityPath: "SEQUENTIAL",
		stages: [
			{
				id: "stg-gam-01",
				title: "المستوى الأول: أساسيات محرك الألعاب وبناء العوالم",
				description: "تصميم الألعاب ثنائية وثلاثية الأبعاد وفيزياء الحركة",
				items: [
					{
						id: "item-gam-c1",
						type: "COURSE",
						courseId: "crs-gam-101",
						title: "بناء الألعاب ثنائية الأبعاد 2D Games",
						durationText: "10 ساعات تدريبية",
						durationWeeks: 2,
						durationHours: 10,
						lessonsCount: 4,
						status: "PUBLISHED",
						iconColor: "orange",
						updatedDate: "2026-11-19",
						lessonTitles: [
							"مفاهيم محرك الألعاب والمشاهد والمكونات Game Loop",
							"برمجة حركة اللاعب والقفز وفيزياء التصادم",
							"تصميم المراحل وتوزيع العناصر والخصوم",
							"المؤثرات الصوتية والواجهات الرسومية HUD",
						],
					},
				],
			},
		],
	},
	"trk-data-006": {
		priorityPath: "SEQUENTIAL",
		stages: [
			{
				id: "stg-dat-01",
				title: "المستوى الأول: استخراج البيانات وتحليل الأعمال",
				description: "استعلامات SQL ولوحات التحكم التفاعلية ودعم القرار",
				items: [
					{
						id: "item-dat-c1",
						type: "COURSE",
						courseId: "crs-dat-101",
						title: "استعلامات SQL وبناء لوحات التحكم PowerBI",
						durationText: "12 ساعة تدريبية",
						durationWeeks: 2,
						durationHours: 12,
						lessonsCount: 4,
						status: "PUBLISHED",
						iconColor: "pink",
						updatedDate: "2026-11-22",
						lessonTitles: [
							"بناء الاستعلامات المعقدة والربط بين الجداول SQL Joins",
							"تجميع ومحاذاة مؤشرات الأداء الرئيسية KPI Aggregation",
							"بناء الداشبورد التفاعلي وتحديث المؤشرات لحظياً",
							"كتابة التقارير التنفيذية وتقديم التوصيات التحليلية",
						],
					},
				],
			},
		],
	},
};

type StoredInterval = { value?: number; unit?: "DAY" | "WEEK" | "MONTH" };

function intervalToDays(interval?: StoredInterval | null): number {
	if (!interval?.value || interval.value <= 0) return 0;
	if (interval.unit === "WEEK") return interval.value * 7;
	if (interval.unit === "MONTH") return interval.value * 30;
	return interval.value;
}

function readStoredIntervals(key: string): Record<string, StoredInterval> {
	if (typeof window === "undefined") return {};
	try {
		const raw = window.localStorage.getItem(key);
		if (!raw) return {};
		const parsed = JSON.parse(raw);
		return parsed && typeof parsed === "object" ? parsed : {};
	} catch {
		return {};
	}
}

function normalizeArabicDigits(text: string): string {
	return text.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

/** تحويل نصوص المدة مثل "6 أسابيع" أو "3 أشهر" أو "10 أيام" إلى عدد الأيام */
export function parseDurationToDays(
	durationText?: string | null,
	durationWeeks?: number | null,
): number {
	if (durationWeeks && durationWeeks > 0) return durationWeeks * 7;
	if (!durationText) return 0;
	const text = normalizeArabicDigits(durationText).trim();
	const numMatch = text.match(/(\d+(?:\.\d+)?)/);
	const qty = numMatch ? Number(numMatch[1]) : 1;

	if (/شهر|أشهر|month/i.test(text)) {
		if (/شهران|شهرين/.test(text) && !numMatch) return 60;
		return Math.max(1, Math.round(qty * 28));
	}
	if (/أسبوع|أسابيع|اسبوع|اسابيع|week/i.test(text)) {
		if (/أسبوعان|اسبوعين|أسبوعين|اسبوعان/.test(text) && !numMatch) return 14;
		return Math.max(1, Math.round(qty * 7));
	}
	if (/يوم|أيام|ايام|day/i.test(text)) {
		if (/يومان|يومين/.test(text) && !numMatch) return 2;
		return Math.max(1, Math.round(qty));
	}
	return 0;
}

/** Reads only saved path content. Empty paths stay empty instead of receiving invented courses. */
export function getTrackCurriculum(
	track: TrackRow | null,
	courseMetaOrTitlesByItemId: Record<string, string[] | CurriculumCourseMeta> = {},
): CurriculumScheduleItem[] {
	let structure: ReturnType<typeof parseTrackStructure> | TrackBuiltinStructure =
		parseTrackStructure(track?.notes) || parseTrackStructure(track?.description);

	if (!structure?.stages?.length && track?.id && BUILTIN_REAL_TRACK_STRUCTURES[track.id]) {
		structure = BUILTIN_REAL_TRACK_STRUCTURES[track.id];
	}

	if (!structure?.stages?.length) return [];

	return (structure.stages as TrackBuiltinStage[]).flatMap(
		(stage: TrackBuiltinStage, stageIndex: number) =>
			(stage.items ?? []).map((item: TrackBuiltinItem, itemIndex: number) => {
				const id = item.id || `${stageIndex}-${itemIndex}`;
				const entry = courseMetaOrTitlesByItemId[id];
				const meta: CurriculumCourseMeta | null =
					entry && !Array.isArray(entry) ? entry : null;
				const lessonTitles = meta
					? meta.lessonTitles
					: Array.isArray(entry)
						? entry
						: (item.lessonTitles ?? []);
				const lessons = meta?.lessons;
				const resolvedWeeks = Math.max(
					0,
					item.durationWeeks || meta?.estimatedDurationWeeks || 0,
				);
				return {
					id,
					title: item.title,
					courseId: item.courseId || item.refId,
					stage: stage.title || `المرحلة ${stageIndex + 1}`,
					type: item.type,
					lessonsCount:
						item.type === "COURSE"
							? Math.max(1, lessonTitles.length || item.lessonsCount || 1)
							: 1,
					durationWeeks: resolvedWeeks,
					durationHours: Math.max(0, item.durationHours || 0),
					durationText: item.durationText,
					intervalDaysAfter: Math.max(0, item.intervalDaysAfter || 0),
					lessonTitles,
					lessons,
				};
			}),
	);
}

/** Loads course structure, lessons, durations, and unit/lesson intervals for accurate track scheduling. */
export async function loadTrackCourseDetails(
	track: TrackRow | null,
): Promise<Record<string, CurriculumCourseMeta>> {
	const courses = getTrackCurriculum(track).filter(
		(item) => item.type === "COURSE" && item.courseId,
	);
	const details = await Promise.all(
		courses.map(async (item) => {
			const courseId = item.courseId as string;
			const fallbackTitles = item.lessonTitles || [];
			try {
				const { data, error } = await api.training.courses({ id: courseId }).get();
				if (error || !data) {
					return [
						item.id,
						{
							lessonTitles: fallbackTitles,
							lessons: fallbackTitles.map((title) => ({ title })),
							estimatedDurationWeeks: item.durationWeeks || null,
						},
					] as const;
				}
				const course = data as CourseDetailResponse;
				const lessonIntervals = readStoredIntervals(`sanad_course_intervals_${courseId}`);
				const unitIntervals = readStoredIntervals(`sanad_course_unit_intervals_${courseId}`);

				const sortedUnits = course.units.slice().sort((a, b) => a.order - b.order);
				const lessons: CurriculumLessonMeta[] = [];

				sortedUnits.forEach((unit, unitIndex) => {
					const sortedLessons = unit.lessons.slice().sort((a, b) => a.order - b.order);
					sortedLessons.forEach((lesson, lessonIndex) => {
						if (!lesson.title) return;
						const isLastInUnit = lessonIndex === sortedLessons.length - 1;
						const hasNextUnit = unitIndex < sortedUnits.length - 1;
						const lessonGap = intervalToDays(lessonIntervals[lesson.id]);
						const unitGap =
							isLastInUnit && hasNextUnit ? intervalToDays(unitIntervals[unit.id]) : 0;

						lessons.push({
							id: lesson.id,
							title: lesson.title,
							unitId: unit.id,
							durationSeconds: lesson.durationSeconds ?? null,
							gapDaysAfter: Math.max(lessonGap, unitGap),
						});
					});
				});

				const titles = lessons.map((l) => l.title);
				return [
					item.id,
					{
						lessonTitles: titles.length > 0 ? titles : fallbackTitles,
						lessons: lessons.length > 0 ? lessons : fallbackTitles.map((title) => ({ title })),
						estimatedDurationWeeks: course.estimatedDurationWeeks ?? null,
					},
				] as const;
			} catch {
				return [
					item.id,
					{
						lessonTitles: fallbackTitles,
						lessons: fallbackTitles.map((title) => ({ title })),
						estimatedDurationWeeks: item.durationWeeks || null,
					},
				] as const;
			}
		}),
	);
	return Object.fromEntries(details);
}

/** Loads lesson names from the selected course records (backward-compatible helper). */
export async function loadTrackCourseLessonTitles(
	track: TrackRow | null,
): Promise<Record<string, string[]>> {
	const details = await loadTrackCourseDetails(track);
	return Object.fromEntries(
		Object.entries(details).map(([id, meta]) => [id, meta.lessonTitles]),
	);
}

export interface CurriculumSession {
	item: CurriculumScheduleItem;
	lessonNumber: number;
	date: Date;
	gapDaysApplied?: number;
}

/**
 * يوزّع حصص المسار على أيام الدراسة المختارة مع احترام مدة المسار ومدة كل دورة
 * والفواصل الزمنية المحددة بين الدروس والوحدات.
 */
export function buildCurriculumSchedule({
	track,
	startDate,
	weekBaseDate,
	selectedDayIndices,
	lessonTitlesByItemId = {},
	courseDetailsByItemId,
}: {
	track: TrackRow | null;
	startDate: Date;
	weekBaseDate: Date;
	selectedDayIndices: number[];
	lessonTitlesByItemId?: Record<string, string[]>;
	courseDetailsByItemId?: Record<string, CurriculumCourseMeta>;
}): CurriculumSession[] {
	const curriculum = getTrackCurriculum(track, courseDetailsByItemId ?? lessonTitlesByItemId);
	if (!curriculum.length || !selectedDayIndices.length) return [];

	const weekdays = [...new Set(selectedDayIndices)]
		.sort((a, b) => a - b)
		.map((index) =>
			new Date(
				weekBaseDate.getFullYear(),
				weekBaseDate.getMonth(),
				weekBaseDate.getDate() + index,
			).getDay(),
		);
	if (!weekdays.length) return [];

	const snapToStudyDay = (base: Date, minCalendarDaysGap = 0): Date => {
		const date = new Date(base.getFullYear(), base.getMonth(), base.getDate());
		if (minCalendarDaysGap > 0) {
			date.setDate(date.getDate() + minCalendarDaysGap);
		}
		let guard = 0;
		while (!weekdays.includes(date.getDay()) && guard < 14) {
			date.setDate(date.getDate() + 1);
			guard++;
		}
		return date;
	};

	const countStudyDaysBetween = (fromDate: Date, toDate: Date): number => {
		let count = 0;
		const cursor = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
		const target = new Date(toDate.getFullYear(), toDate.getMonth(), toDate.getDate());
		while (cursor.getTime() < target.getTime()) {
			cursor.setDate(cursor.getDate() + 1);
			if (weekdays.includes(cursor.getDay())) count++;
		}
		return count;
	};

	const stepStudyDays = (fromDate: Date, steps: number): Date => {
		const date = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
		let remaining = Math.max(0, steps);
		while (remaining > 0) {
			date.setDate(date.getDate() + 1);
			if (weekdays.includes(date.getDay())) remaining--;
		}
		return date;
	};

	// مدة المسار الإجمالية بالأيام عند عدم وجود مدة مفصلة للعناصر
	const explicitItemsTotalDays = curriculum.reduce(
		(sum, item) => sum + parseDurationToDays(item.durationText, item.durationWeeks),
		0,
	);
	const trackTotalDays =
		explicitItemsTotalDays > 0
			? explicitItemsTotalDays
			: parseDurationToDays(track?.duration, null);
	const fallbackDaysPerItem =
		explicitItemsTotalDays === 0 && trackTotalDays > 0
			? Math.max(7, Math.floor(trackTotalDays / curriculum.length))
			: 0;

	const result: CurriculumSession[] = [];
	let cursorDate = snapToStudyDay(startDate, 0);

	for (let itemIdx = 0; itemIdx < curriculum.length; itemIdx++) {
		const item = curriculum[itemIdx];
		const lessonCount = item.lessonsCount;
		const itemStartDate = new Date(
			cursorDate.getFullYear(),
			cursorDate.getMonth(),
			cursorDate.getDate(),
		);
		const itemDurationDays =
			parseDurationToDays(item.durationText, item.durationWeeks) || fallbackDaysPerItem;
		const itemTargetEndDate =
			itemDurationDays > 0
				? new Date(
						itemStartDate.getFullYear(),
						itemStartDate.getMonth(),
						itemStartDate.getDate() + itemDurationDays,
					)
				: null;

		const totalStudySlotsInWindow = itemTargetEndDate
			? Math.max(lessonCount, countStudyDaysBetween(itemStartDate, itemTargetEndDate))
			: lessonCount;

		// حساب خطوة التوزيع المبدئية بين دروس هذه الدورة وفقاً لمدتها
		const baseStepPerLesson =
			lessonCount > 1 && totalStudySlotsInWindow > lessonCount
				? totalStudySlotsInWindow / lessonCount
				: 1;

		let currentLessonDate = new Date(itemStartDate);

		for (let lesson = 1; lesson <= lessonCount; lesson++) {
			if (lesson === 1) {
				currentLessonDate = new Date(itemStartDate);
			} else {
				const prevMeta = item.lessons?.[lesson - 2];
				const explicitGapDays = prevMeta?.gapDaysAfter ?? 0;

				if (explicitGapDays > 0) {
					// احترام الفاصل الزمني المحدد (بالأيام/الأسابيع/الأشهر) + أقرب يوم دراسة
					currentLessonDate = snapToStudyDay(currentLessonDate, explicitGapDays);
				} else {
					const idealStep = Math.max(
						1,
						Math.round(lesson * baseStepPerLesson) -
							Math.round((lesson - 1) * baseStepPerLesson),
					);
					currentLessonDate = stepStudyDays(currentLessonDate, idealStep);
				}
			}

			const gapDaysApplied = lesson > 1 ? (item.lessons?.[lesson - 2]?.gapDaysAfter ?? 0) : 0;

			result.push({
				item,
				lessonNumber: lesson,
				date: new Date(currentLessonDate),
				gapDaysApplied: gapDaysApplied > 0 ? gapDaysApplied : undefined,
			});
		}

		// نهاية العنصر الحالي: ننتقل لما بعد آخر حصة أو نهاية مدة العنصر + فاصل العنصر إن وجد
		const afterLastLesson = stepStudyDays(currentLessonDate, 1);
		const afterItemWindow = itemTargetEndDate
			? snapToStudyDay(itemTargetEndDate, 0)
			: afterLastLesson;
		let nextStart =
			afterItemWindow.getTime() > afterLastLesson.getTime()
				? afterItemWindow
				: afterLastLesson;

		if (item.intervalDaysAfter && item.intervalDaysAfter > 0) {
			nextStart = snapToStudyDay(currentLessonDate, item.intervalDaysAfter);
		}
		cursorDate = nextStart;
	}

	return result;
}
