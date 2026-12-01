import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { OwnerResponse } from "@/server/owners/owners.type";

const EMPTY_OWNERS: OwnerResponse[] = [];

export const useOwners = () => {
	const { data, isLoading } = useQuery<OwnerResponse[]>({
		queryKey: ["owners"],
		queryFn: async () => {
			const res = await api.owners.get();
			if (res.error) throw new Error("فشل جلب أولياء الأمور");
			const raw = res.data as OwnerResponse[] | { items?: OwnerResponse[] } | null | undefined;
			if (Array.isArray(raw)) return raw;
			if (Array.isArray(raw?.items)) return raw.items;
			return EMPTY_OWNERS;
		},
	});
	return { owners: Array.isArray(data) ? data : EMPTY_OWNERS, isLoading };
};
