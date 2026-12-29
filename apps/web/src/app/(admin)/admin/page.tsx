import { redirect } from "next/navigation";
import { homeForRole } from "@/app/_shell/home";

export default function AdminIndexPage() {
  redirect(homeForRole("admin"));
}
