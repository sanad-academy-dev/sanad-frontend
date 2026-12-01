import { useMemo } from "react";
import type { StatItem } from "@/features/dashboard/types/dashboard.types";
import type { OwnerResponse } from "@/server/owners/owners.type";

export function useOwnerStats(owners: OwnerResponse[]): StatItem[] {
	return useMemo(() => {
		const total = owners.length;
		const active = owners.filter((o) => o.active).length;
		const archived = owners.filter((o) => !o.active).length;
		const withPatients = owners.filter((o) => (o.patients?.length ?? 0) > 0).length;

		return [
			{
				title: "إجمالي أولياء الأمور",
				value: total,
				tooltip: "إجمالي أولياء الأمور المسجلين في النظام",
			},
			{
				title: "نشط",
				value: active,
				tooltip: "أولياء الأمور النشطين حالياً",
			},
			{
				title: "مؤرشف",
				value: archived,
				tooltip: "أولياء الأمور المؤرشفين/غير النشطين",
			},
			{
				title: "لديهم أبناء مسجلين",
				value: withPatients,
				tooltip: "أولياء الأمور المرتبطين بطلاب مسجلين",
			},
			{
				title: "إجمالي الأبناء",
				value: owners.reduce((sum, o) => sum + (o.patients?.length ?? 0), 0),
				tooltip: "إجمالي عدد الأبناء/الطلاب المرتبطين",
			},
		];
	}, [owners]);
}