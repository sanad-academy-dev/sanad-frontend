import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { backendFetch } from "@/lib/backend-fetch";
import type {
	ClassroomSessionResponse,
	CreateClassroomSessionsInput,
	UpdateClassroomSessionInput,
} from "@/server/classrooms/classrooms.type";

export interface ClassroomSessionFilters {
	trackId?: string;
	status?: string;
	from?: string;
	to?: string;
}

/**
 * جلب جميع جلسات الفصل الدراسي المجدولة من الباك إند
 */
export const useClassroomSessions = (
	classroomId?: string,
	filters?: ClassroomSessionFilters,
) => {
	const { data, isLoading, isError, refetch } = useQuery<ClassroomSessionResponse[]>({
		queryKey: ["classroom-sessions", classroomId, filters],
		queryFn: async () => {
			if (!classroomId) return [];
			const params = new URLSearchParams();
			if (filters?.trackId) params.set("trackId", filters.trackId);
			if (filters?.status) params.set("status", filters.status);
			if (filters?.from) params.set("from", filters.from);
			if (filters?.to) params.set("to", filters.to);

			const query = params.toString() ? `?${params.toString()}` : "";
			try {
				const res = await backendFetch(`/api/classrooms/${classroomId}/sessions${query}`);
				if (!res.ok) {
					console.warn(
						`[useClassroomSessions] backend returned ${res.status} for classroom ${classroomId}, returning fallback list`,
					);
					return [];
				}
				return await res.json();
			} catch (fetchErr) {
				console.warn("[useClassroomSessions] network fallback:", fetchErr);
				return [];
			}
		},
		enabled: Boolean(classroomId),
		staleTime: 1000 * 60 * 2,
	});

	return {
		sessions: data ?? [],
		isLoading,
		isError,
		refetch,
	};
};

/**
 * جلب جميع جلسات العيادة / الفصول لفحص التعارضات الشاملة بين المسارات
 */
export const useAllClinicSessions = (filters?: ClassroomSessionFilters, enabled = true) => {
	const { data, isLoading, refetch } = useQuery<ClassroomSessionResponse[]>({
		queryKey: ["classroom-all-sessions", filters],
		queryFn: async () => {
			const params = new URLSearchParams();
			if (filters?.trackId) params.set("trackId", filters.trackId);
			if (filters?.status) params.set("status", filters.status);
			if (filters?.from) params.set("from", filters.from);
			if (filters?.to) params.set("to", filters.to);

			const query = params.toString() ? `?${params.toString()}` : "";
			try {
				const res = await backendFetch(`/api/classrooms/all-sessions${query}`);
				if (res.ok) {
					return (await res.json()) as ClassroomSessionResponse[];
				}
			} catch {
				// إرجاع مصفوفة فارغة بأمان
			}
			return [];
		},
		enabled,
		// تقليل وقت التخزين المؤقت لضمان فحص التعارضات في الوقت الفعلي
		staleTime: 1000 * 30, // 30 ثانية بدلاً من دقيقتين
		refetchInterval: 1000 * 60, // إعادة الجلب كل دقيقة عند فتح نافذة الجدولة
	});

	return {
		sessions: data ?? [],
		isLoading,
		refetch,
	};
};

/**
 * جدولة وإنشاء جلسات جديدة للفصل ومساره التعليمي
 */
export const useCreateClassroomSessions = (classroomId?: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (input: CreateClassroomSessionsInput) => {
			const targetClassroomId = classroomId || input.classroomId;
			if (!targetClassroomId) throw new Error("معرّف الفصل مطلوب");

			const res = await backendFetch(`/api/classrooms/${targetClassroomId}/sessions`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(input),
			});

			if (!res.ok) {
				const err = await res.json().catch(() => ({}));
				throw new Error(err.message || "فشل جدولة الجلسات");
			}

			return (await res.json()) as ClassroomSessionResponse[];
		},
		onSuccess: (data) => {
			queryClient.invalidateQueries({ queryKey: ["classroom-sessions", classroomId] });
			queryClient.invalidateQueries({ queryKey: ["classroom-all-sessions"] });
			queryClient.invalidateQueries({ queryKey: ["classrooms", classroomId] });
			toast.success(`تمت جدولة ${data.length} جلسة تدريبية بنجاح في قاعدة البيانات`);
		},
		onError: (error: Error) => {
			toast.error(error.message || "حدث خطأ أثناء حفظ الجلسات");
		},
	});
};

/**
 * تحديث بيانات جلسة معينة
 */
export const useUpdateClassroomSession = (classroomId?: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({
			sessionId,
			data,
		}: {
			sessionId: string;
			data: UpdateClassroomSessionInput;
		}) => {
			if (!classroomId) throw new Error("معرّف الفصل مطلوب");

			const res = await backendFetch(`/api/classrooms/${classroomId}/sessions/${sessionId}`, {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(data),
			});

			if (!res.ok) {
				const err = await res.json().catch(() => ({}));
				throw new Error(err.message || "فشل تحديث بيانات الجلسة");
			}

			return (await res.json()) as ClassroomSessionResponse;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["classroom-sessions", classroomId] });
			queryClient.invalidateQueries({ queryKey: ["classroom-all-sessions"] });
			queryClient.invalidateQueries({ queryKey: ["classrooms", classroomId] });
			toast.success("تم تحديث الجلسة بنجاح");
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

/**
 * حذف أو إلغاء جلسة
 */
export const useDeleteClassroomSession = (classroomId?: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (sessionId: string) => {
			if (!classroomId) throw new Error("معرّف الفصل مطلوب");

			const res = await backendFetch(`/api/classrooms/${classroomId}/sessions/${sessionId}`, {
				method: "DELETE",
			});

			if (!res.ok) {
				const err = await res.json().catch(() => ({}));
				throw new Error(err.message || "فشل حذف الجلسة");
			}

			return true;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["classroom-sessions", classroomId] });
			queryClient.invalidateQueries({ queryKey: ["classroom-all-sessions"] });
			toast.success("تم حذف الجلسة من الجدول بنجاح");
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

/**
 * حذف جميع جلسات مسار معيّن داخل الفصل الدراسي
 */
export const useDeleteClassroomTrackSessions = (classroomId?: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (trackId: string) => {
			if (!classroomId) throw new Error("معرّف الفصل مطلوب");

			const params = new URLSearchParams({ trackId });
			const res = await backendFetch(
				`/api/classrooms/${classroomId}/sessions?${params.toString()}`,
				{ method: "DELETE" },
			);

			if (!res.ok) {
				const err = await res.json().catch(() => ({}));
				throw new Error(err.message || "فشل حذف حصص المسار");
			}

			return (await res.json()) as { success: boolean; deletedCount: number };
		},
		onSuccess: (res) => {
			queryClient.invalidateQueries({ queryKey: ["classroom-sessions", classroomId] });
			queryClient.invalidateQueries({ queryKey: ["classroom-all-sessions"] });
			toast.success(
				res.deletedCount > 0
					? `تم حذف ${res.deletedCount} حصة من جدول المسار بنجاح`
					: "تم حذف حصص المسار من الجدول بنجاح",
			);
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};
