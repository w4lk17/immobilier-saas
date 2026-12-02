import { redirect } from "next/navigation";

/**
 * Direct user creation is not exposed by the current backend API.
 * Account creation must use a supported business flow rather than a generic user form.
 * Keep this legacy URL safe by returning users to the directory.
 */
export default function NewUserPage() {
	redirect("/admin/users");
}
