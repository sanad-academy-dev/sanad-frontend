import type {
	CreateLessonPayload,
	LessonResponse,
} from "@sanad/contracts/runtime/server/training/training.type";

/**
 * يستخرج اسمًا نظيفًا ومقروءًا للدرس من اسم الملف المرفوع، مفتاح S3، أو الرابط الخارجي،
 * مع إزالة المسار والبادئات العشوائية والامتدادات مثل (.mp4, .pdf, .mp3, etc.)
 */
export function extractCleanTitle(
	fileNameOrKeyOrUrl?: string | null,
	fallback = "درس جديد",
): string {
	if (!fileNameOrKeyOrUrl?.trim()) return fallback;
	let name = fileNameOrKeyOrUrl.trim();

	// إذا كان رابط خارجي، نحاول استخراج اسم المسار الأخير
	if (name.includes("://") || name.startsWith("http")) {
		try {
			const parsed = new URL(name);
			const segments = parsed.pathname.split("/").filter(Boolean);
			const lastSegment = segments.pop();
			if (lastSegment && !lastSegment.includes("watch")) {
				name = decodeURIComponent(lastSegment);
			} else if (parsed.searchParams.get("v")) {
				return `فيديو ${parsed.searchParams.get("v")}`;
			} else {
				return parsed.hostname.replace(/^www\./, "");
			}
		} catch {
			// استمر بالاسم الأصلي
		}
	}

	// إزالة المسارات والأدلة إن وجدت
	name = name.split("/").pop() || name;
	name = name.split("\\").pop() || name;

	// إزالة بادئات UUID والـ timestamp مثل (media_1795482602400_c526aa44_ أو 550e8400-...)
	name = name.replace(/^([a-f0-9-]{32,}_?|[0-9]{10,}_?|[a-zA-Z0-9_-]{8,}_)/i, "");

	// إزالة امتدادات الملفات الشائعة
	name = name.replace(/\.[a-zA-Z0-9]{2,5}$/, "");

	name = name.trim();
	return name || fallback;
}

// يحوّل درسًا محفوظًا إلى حمولة إنشاء مطابقة — للاستنساخ داخل نفس الوحدة أو ضمن وحدة منسوخة
export const lessonToPayload = (
	lesson: LessonResponse,
	unitId: string,
	options?: { duplicate?: boolean },
): CreateLessonPayload => ({
	unitId,
	title: options?.duplicate ? `نسخة من ${lesson.title}` : lesson.title,
	type: lesson.type,
	description: lesson.description,
	mediaSource: lesson.mediaSource,
	mediaKey: lesson.mediaKey,
	mediaUrl: lesson.mediaUrl,
	content: lesson.content,
	...(Array.isArray(lesson.contents) && lesson.contents.length > 0
		? { contents: lesson.contents }
		: {}),
	durationSeconds: lesson.durationSeconds,
});
