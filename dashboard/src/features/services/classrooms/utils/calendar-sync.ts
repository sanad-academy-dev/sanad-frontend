export type CalendarProviderId = "google" | "apple" | "outlook";

export interface CalendarEventInput {
	title: string;
	start: Date;
	end: Date;
	location?: string;
	description?: string;
}

export interface CalendarProviderOption {
	id: CalendarProviderId;
	name: string;
	arabicName: string;
	subtitle: string;
	badgeText: string;
	badgeClass: string;
}

export const EASY_CALENDAR_PROVIDERS: CalendarProviderOption[] = [
	{
		id: "google",
		name: "Google Calendar",
		arabicName: "تقويم جوجل (Google Calendar)",
		subtitle: "إضافة المواعيد مباشرة إلى حسابك في جوجل",
		badgeText: "31",
		badgeClass:
			"bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800",
	},
	{
		id: "apple",
		name: "Apple Calendar",
		arabicName: "تقويم أبل (.ics)",
		subtitle: "تنزيل ملف تقويم قياسي متوافق مع أبل",
		badgeText: "17",
		badgeClass:
			"bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800",
	},
	{
		id: "outlook",
		name: "Outlook Calendar",
		arabicName: "تقويم أوتلوك (Outlook)",
		subtitle: "إضافة الموعد مباشرة في تقويم Outlook",
		badgeText: "O",
		badgeClass:
			"bg-sky-50 text-sky-600 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800",
	},
];

const CALENDAR_STORAGE_KEY = "sanad:classroom-linked-calendars";

export function loadSavedCalendarProviders(): CalendarProviderId[] {
	if (typeof window === "undefined") return [];
	try {
		const raw = window.localStorage.getItem(CALENDAR_STORAGE_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		return parsed.filter(
			(id): id is CalendarProviderId => id === "google" || id === "apple" || id === "outlook",
		);
	} catch {
		return [];
	}
}

export function saveCalendarProviders(providers: CalendarProviderId[]): void {
	if (typeof window === "undefined") return;
	try {
		window.localStorage.setItem(CALENDAR_STORAGE_KEY, JSON.stringify(providers));
	} catch {
		// تجاهل أخطاء التخزين المحلي في الوضع الخاص
	}
}

/**
 * توليد كود قاعة اجتماع حقيقي صالح لغرف LiveKit داخل المنصة
 */
export function generatePlatformRoomCode(
	classroomCodeOrId?: string | null,
	seed?: string,
): string {
	const rawClass = (classroomCodeOrId || "cls")
		.toLowerCase()
		.replace(/[^a-z0-9-]+/g, "-")
		.replace(/^-+|-+$/g, "")
		.slice(0, 16);
	const baseClass = rawClass && !rawClass.startsWith("registration") ? rawClass : "sanad-cls";
	const suffix = seed?.trim()
		? seed
				.toLowerCase()
				.replace(/[^a-z0-9-]+/g, "")
				.slice(0, 10)
		: Math.random().toString(36).slice(2, 8);
	return `${baseClass}-${suffix}`.slice(0, 48);
}

/**
 * بناء رابط المكالمة الفعلي على منصة سند (/video-call?room=...)
 */
export function buildPlatformMeetingUrl(roomCode: string): string {
	const origin =
		typeof window !== "undefined" && window.location?.origin
			? window.location.origin
			: "http://localhost:3001";
	return `${origin}/video-call?room=${encodeURIComponent(roomCode)}`;
}

function formatUtcIcsDate(date: Date): string {
	const pad = (n: number) => String(n).padStart(2, "0");
	return (
		`${date.getUTCFullYear()}` +
		`${pad(date.getUTCMonth() + 1)}` +
		`${pad(date.getUTCDate())}T` +
		`${pad(date.getUTCHours())}` +
		`${pad(date.getUTCMinutes())}` +
		`${pad(date.getUTCSeconds())}Z`
	);
}

function escapeIcsText(val: string): string {
	return val
		.replace(/\\/g, "\\\\")
		.replace(/\r?\n/g, "\\n")
		.replace(/;/g, "\\;")
		.replace(/,/g, "\\,");
}

export function buildGoogleCalendarUrl(event: CalendarEventInput): string {
	const params = new URLSearchParams({
		action: "TEMPLATE",
		text: event.title,
		dates: `${formatUtcIcsDate(event.start)}/${formatUtcIcsDate(event.end)}`,
	});
	if (event.location) params.set("location", event.location);
	if (event.description) params.set("details", event.description);
	return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildOutlookCalendarUrl(event: CalendarEventInput): string {
	const params = new URLSearchParams({
		path: "/calendar/action/compose",
		rru: "add",
		subject: event.title,
		startdt: event.start.toISOString(),
		enddt: event.end.toISOString(),
	});
	if (event.location) params.set("location", event.location);
	if (event.description) params.set("body", event.description);
	return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`;
}

export function downloadIcsCalendarFile(
	events: CalendarEventInput[],
	filename = "sanad-schedule.ics",
): void {
	if (typeof window === "undefined" || events.length === 0) return;

	const stamp = formatUtcIcsDate(new Date());
	const vevents = events
		.map((ev, index) => {
			const lines = [
				"BEGIN:VEVENT",
				`UID:sanad-${Date.now()}-${index}@sanad.edu.sa`,
				`DTSTAMP:${stamp}`,
				`DTSTART:${formatUtcIcsDate(ev.start)}`,
				`DTEND:${formatUtcIcsDate(ev.end)}`,
				`SUMMARY:${escapeIcsText(ev.title)}`,
			];
			if (ev.location) lines.push(`LOCATION:${escapeIcsText(ev.location)}`);
			if (ev.description) lines.push(`DESCRIPTION:${escapeIcsText(ev.description)}`);
			lines.push("END:VEVENT");
			return lines.join("\r\n");
		})
		.join("\r\n");

	const icsContent = [
		"BEGIN:VCALENDAR",
		"VERSION:2.0",
		"PRODID:-//Sanad Academy//Classroom Schedule//AR",
		"CALSCALE:GREGORIAN",
		"METHOD:PUBLISH",
		vevents,
		"END:VCALENDAR",
	].join("\r\n");

	const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	document.body.appendChild(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * مزامنة موعد واحد أو مجموعة مواعيد مع مزودي التقويم المختارين
 */
export function syncCalendarWithProvider(
	provider: CalendarProviderId,
	events: CalendarEventInput[],
	filename = "sanad-classroom-schedule.ics",
): boolean {
	if (events.length === 0) return false;
	const primary = events[0];

	if (provider === "apple") {
		downloadIcsCalendarFile(events, filename);
		return true;
	}

	const targetUrl =
		provider === "google" ? buildGoogleCalendarUrl(primary) : buildOutlookCalendarUrl(primary);

	if (typeof window !== "undefined") {
		const win = window.open(targetUrl, "_blank", "noopener,noreferrer");
		return Boolean(win);
	}
	return false;
}
