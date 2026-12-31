import type { Metadata } from "next";
import { PagePlaceholder } from "@/app/_shell/PagePlaceholder";
import { DepartmentName } from "./DepartmentName";

export const metadata: Metadata = { title: "Panel del departamento · Aula Clara UTN" };

export default function JefePanelPage() {
  return <PagePlaceholder title="Panel del departamento" subtitle={<DepartmentName />} />;
}
