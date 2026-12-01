import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { OwnerResponse } from "@/server/owners/owners.type";

export interface OwnerListResponse {
	items: OwnerResponse[];
	total: number;
	page: number;
	pageSize: number;
	totalPages?: number;
}

const EMPTY_OWNERS: OwnerResponse[] = [];

export interface UseOwnersOptions {
	page?: number;
	pageSize?: number;
	search?: string;
	active?: boolean;
}

export const useOwners = (options: UseOwnersOptions = {}) => {
	const { data, isLoading, refetch } = useQuery<OwnerListResponse>({
		queryKey: ["owners", options],
		queryFn: async () => {
			const queryObj: Record<string, string> = {};
			if (options.page) queryObj.page = String(options.page);
			if (options.pageSize) queryObj.pageSize = String(options.pageSize);
			if (options.search) queryObj.search = options.search;
			if (options.active !== undefined) queryObj.active = String(options.active);

			const res = await api.owners.get(
				Object.keys(queryObj).length > 0 ? { query: queryObj } : undefined,
			);
			if (res.error) throw new Error("فشل جلب أولياء الأمور");
			const raw = res.data as OwnerListResponse | OwnerResponse[] | null | undefined;
			if (Array.isArray(raw)) {
				return {
					items: raw,
					total: raw.length,
					page: options.page ?? 1,
					pageSize: options.pageSize ?? (raw.length || 50),
					totalPages: 1,
				};
			}
			const items = Array.isArray(raw?.items) ? raw.items : EMPTY_OWNERS;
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
		owners: Array.isArray(data?.items) ? data.items : EMPTY_OWNERS,
		total: data?.total ?? 0,
		page: data?.page ?? 1,
		pageSize: data?.pageSize ?? 50,
		totalPages: data?.totalPages ?? 1,
		isLoading,
		refetch,
	};
};
