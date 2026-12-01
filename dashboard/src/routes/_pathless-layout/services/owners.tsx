import { createFileRoute, redirect } from "@tanstack/react-router";
import { Stats } from "@/components/common/stats";
import { OwnersTable } from "@/features/services/owners/components/owners-table";
import { useOwners } from "@/features/services/owners/hooks/use-owners";
import { useOwnerStats } from "@/features/services/owners/data/stats";
import { getSession } from "@/functions/get-session";
import { PERMISSIONS } from "@/lib/permissions";

export const Route = createFileRoute("/_pathless-layout/services/owners")({
	component: RouteComponent,
	beforeLoad: async () => {
		const { session } = await getSession();
		const currentSession = session?.session;
		if (currentSession?.role === "MEMBER") {
			const perms: string[] = JSON.parse(currentSession.permissions ?? "[]");
			const canView =
				perms.includes(PERMISSIONS.PATIENTS_OWNERS_VIEW_LIMITED) ||
				perms.includes(PERMISSIONS.PATIENTS_OWNERS_VIEW_FULL);
			if (!canView) throw redirect({ to: "/dashboard" });
		}
	},
});

function RouteComponent() {
	const { owners } = useOwners();
	const stats = useOwnerStats(owners);

	return (
		<div className="flex flex-1 flex-col">
			<Stats
				className="px-4"
				stats={stats}
			/>
			<OwnersTable />
		</div>
	);
}
