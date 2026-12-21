import { redirect } from "next/navigation";

export default function SelfShoppingRedirectPage() {
  redirect("/dashboard/warehouse");
}
