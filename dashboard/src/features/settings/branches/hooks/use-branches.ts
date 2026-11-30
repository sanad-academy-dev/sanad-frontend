import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { backendFetch } from "@/lib/backend-fetch";
import type { BranchWithManager } from "@/server/branches/branches.type";

const EMPTY_BRANCHES: BranchWithManager[] = [];

export const useBranches = () => {
	const { data, isLoading } = useQuery<BranchWithManager[]>({
		queryKey: ["branches"],
		queryFn: async () => {
			try {
				const res = await api.branches.get();
				if (!res.error && res.data) {
					return res.data as BranchWithManager[];
				}
			} catch {
				// متابعة لمحاولة backendFetch المباشرة كبديل احتياطي
			}

			try {
				const res = await backendFetch("/api/branches");
				if (res.ok) {
					const json = await res.json();
					if (Array.isArray(json)) return json as BranchWithManager[];
				}
			} catch {
				// إرجاع مصفوفة فارغة بأمان
			}

			return EMPTY_BRANCHES;
		},
		staleTime: 1000 * 60 * 5,
	});
	return { branches: data ?? EMPTY_BRANCHES, isLoading };
};
