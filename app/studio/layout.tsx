import { redirect } from "next/navigation";
import { getSessionToken } from "@shared/firebase/serverApp";
import { verifyAdminToken } from "@shared/firebase/adminApp";
import { AdminGuard } from "@shared/components/auth/AdminGuard";

export const dynamic = "force-dynamic";

export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  if (!await verifyAdminToken(await getSessionToken())) redirect("/");
  return <AdminGuard>{children}</AdminGuard>;
}
