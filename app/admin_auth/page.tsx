import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/admin";

export default async function AdminHomePage() {
  await getAdminContext();
  redirect("/admin_auth/products");
}
