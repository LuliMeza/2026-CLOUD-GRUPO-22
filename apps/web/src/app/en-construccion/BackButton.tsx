"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components";

export function BackButton() {
  const router = useRouter();
  return (
    <Button variant="secondary" onClick={() => router.back()}>
      Volver
    </Button>
  );
}
