import type { PatientResponse } from "@sanad/contracts/runtime/server/patients/patients.type";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface PatientListResponse {
	items: PatientResponse[];
	total: number;
	page: number;
	pageSize: number;
	totalPages?: number;
}

const EMPTY_PATIENTS: PatientResponse[] = [];

export interface UsePatientsOptions {
	page?: number;
	pageSize?: number;
	search?: string;
	academicStage?: string;
	gender?: string;
	status?: string;
	active?: boolean;
}

export const usePatients = (options: UsePatientsOptions = {}) => {
	const { data, isLoading, refetch } = useQuery<PatientListResponse>({
		queryKey: ["patients", options],
		queryFn: async () => {
			const queryObj: Record<string, string> = {};
			if (options.page) queryObj.page = String(options.page);
			if (options.pageSize) queryObj.pageSize = String(options.pageSize);
			if (options.search) queryObj.search = options.search;
			if (options.academicStage) queryObj.academicStage = options.academicStage;
			if (options.gender) queryObj.gender = options.gender;
			if (options.status) queryObj.status = options.status;
			if (options.active !== undefined) queryObj.active = String(options.active);

			const res = await api.patients.get(
				Object.keys(queryObj).length > 0 ? { query: queryObj } : undefined,
			);
			if (res.error) throw new Error("فشل تحميل الطلاب");
			const raw = res.data as PatientListResponse | PatientResponse[] | null | undefined;
			if (Array.isArray(raw)) {
				return {
					items: raw,
					total: raw.length,
					page: options.page ?? 1,
					pageSize: options.pageSize ?? (raw.length || 50),
					totalPages: 1,
				};
			}
			const items = Array.isArray(raw?.items) ? raw.items : EMPTY_PATIENTS;
			const total = raw?.total ?? items.length;
			const pageSize = raw?.pageSize ?? options.pageSize ?? 50;
			return {
				items,
				total,
				page: raw?.page ?? options.page ?? 1,
				pageSize,
				totalPages: raw?.totalPages ?? Math.max(1, Math.ceil(total / pageSize)),
			};
		},
		staleTime: 1000 * 60 * 2,
	});

	return {
		patients: Array.isArray(data?.items) ? data.items : EMPTY_PATIENTS,
		total: data?.total ?? 0,
		page: data?.page ?? 1,
		pageSize: data?.pageSize ?? 50,
		totalPages: data?.totalPages ?? 1,
		isLoading,
		refetch,
	};
};
