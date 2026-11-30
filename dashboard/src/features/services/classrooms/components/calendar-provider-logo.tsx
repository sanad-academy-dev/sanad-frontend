import type { CalendarProviderId } from "../utils/calendar-sync";

interface CalendarProviderLogoProps {
	providerId: CalendarProviderId;
	className?: string;
}

/**
 * الشعارات الحقيقية لمزودي التقويم (Google Calendar، Apple Calendar، Outlook Calendar)
 */
export function CalendarProviderLogo({
	providerId,
	className = "size-6 shrink-0",
}: CalendarProviderLogoProps) {
	if (providerId === "google") {
		return (
			<svg
				viewBox="0 0 24 24"
				className={className}
				aria-label="Google Calendar"
			>
				<rect
					x="5.5"
					y="5.5"
					width="13"
					height="13"
					fill="#FFFFFF"
				/>
				{/* الحافة العلوية واليسرى */}
				<path
					d="M6 2h12v4.5H6z"
					fill="#4285F4"
				/>
				<path
					d="M2 6h4.5v12H2z"
					fill="#4285F4"
				/>
				{/* الزاوية العلوية اليسرى */}
				<path
					d="M2 6a4 4 0 0 1 4-4v4.5H2z"
					fill="#1967D2"
				/>
				{/* الحافة اليمنى */}
				<path
					d="M17.5 6H22v11.5h-4.5z"
					fill="#FBBC04"
				/>
				{/* الزاوية العلوية اليمنى */}
				<path
					d="M18 2a4 4 0 0 1 4 4h-4.5V2z"
					fill="#1967D2"
				/>
				{/* الحافة السفلية */}
				<path
					d="M6.5 17.5h11V22h-11z"
					fill="#34A853"
				/>
				{/* الزاوية السفلية اليسرى */}
				<path
					d="M2 18a4 4 0 0 0 4 4h.5v-4.5H2z"
					fill="#188038"
				/>
				{/* طية الزاوية السفلية اليمنى */}
				<path
					d="M17.5 17.5H22L17.5 22z"
					fill="#EA4335"
				/>
				<text
					x="12"
					y="15.2"
					textAnchor="middle"
					fill="#1A73E8"
					fontSize="8.5"
					fontWeight="700"
					fontFamily="system-ui, -apple-system, sans-serif"
				>
					31
				</text>
			</svg>
		);
	}

	if (providerId === "apple") {
		return (
			<svg
				viewBox="0 0 24 24"
				className={className}
				aria-label="Apple Calendar"
			>
				<rect
					x="2"
					y="2"
					width="20"
					height="20"
					rx="5"
					fill="#FFFFFF"
					stroke="#E2E8F0"
					strokeWidth="1"
				/>
				<path
					d="M2 7a5 5 0 0 1 5-5h10a5 5 0 0 1 5 5v1.5H2V7z"
					fill="#FF3B30"
				/>
				<circle
					cx="7.5"
					cy="5.2"
					r="0.9"
					fill="#FFFFFF"
					fillOpacity="0.85"
				/>
				<circle
					cx="16.5"
					cy="5.2"
					r="0.9"
					fill="#FFFFFF"
					fillOpacity="0.85"
				/>
				<text
					x="12"
					y="18.2"
					textAnchor="middle"
					fill="#1E293B"
					fontSize="10.2"
					fontWeight="700"
					fontFamily="system-ui, -apple-system, sans-serif"
				>
					17
				</text>
			</svg>
		);
	}

	// Outlook Calendar
	return (
		<svg
			viewBox="0 0 24 24"
			className={className}
			aria-label="Outlook Calendar"
		>
			{/* الجسم الخلفي للشبكة */}
			<rect
				x="7.5"
				y="3"
				width="14.5"
				height="18"
				rx="2"
				fill="#0364B8"
			/>
			<path
				d="M12.5 3H20a2 2 0 0 1 2 2v4.5h-9.5V3z"
				fill="#28A8EA"
			/>
			<path
				d="M12.5 9.5H22V15h-9.5V9.5z"
				fill="#0078D4"
			/>
			<path
				d="M7.5 11.5L22 19a2 2 0 0 1-2 2H9.5a2 2 0 0 1-2-2v-7.5z"
				fill="#14447D"
			/>
			<path
				d="M22 11.5v7.5a2 2 0 0 1-2 2h-7l9-9.5z"
				fill="#50D9FF"
				fillOpacity="0.85"
			/>
			{/* المربع الأمامي المميز لحرف O */}
			<rect
				x="2"
				y="6.5"
				width="11"
				height="11"
				rx="2"
				fill="#0078D4"
			/>
			<rect
				x="2.2"
				y="6.7"
				width="10.6"
				height="10.6"
				rx="1.8"
				stroke="#FFFFFF"
				strokeOpacity="0.2"
				strokeWidth="0.6"
				fill="none"
			/>
			<circle
				cx="7.5"
				cy="12"
				r="2.8"
				stroke="#FFFFFF"
				strokeWidth="1.5"
				fill="none"
			/>
		</svg>
	);
}
