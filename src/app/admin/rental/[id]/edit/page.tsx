import { redirect } from "next/navigation";

export default async function RentalEditRedirect({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = await params;
	redirect(`/admin/rentals/${id}/edit`);
}
