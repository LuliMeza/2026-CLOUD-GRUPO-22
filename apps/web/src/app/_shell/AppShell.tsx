"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { CurrentUser, UserRole } from "@cloud-grupo-22/shared";
import { Button, Loading } from "@/components";
import { SessionContext } from "@/hooks/useSession";
import { ApiErrorAlert } from "@/messages/ApiErrorAlert";
import type { ApiErrorCode } from "@/messages/api-errors";
import { getCurrentUser } from "@/services/auth";
import { DepartmentProvider } from "./DepartmentProvider";
import { DepartmentSelector } from "./DepartmentSelector";
import { homeForRole } from "./home";
import { MobileNav, SideNav } from "./Navigation";
import { TopBar } from "./TopBar";
import "./shell.css";

type State = { status: "loading" } | { status: "error"; code: ApiErrorCode } | { status: "ready"; user: CurrentUser };

/**
 * Layout de un rol: pide el usuario de la sesión y, si es de ese rol, muestra la navegación y la
 * pantalla. Con otro rol lo manda a su inicio; sin sesión, el cliente HTTP lo lleva al login.
 *
 * Es una ayuda de navegación, no seguridad: cada endpoint controla el rol en el back.
 */
export function AppShell({ role, children }: { role: UserRole; children: ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<State>({ status: "loading" });

  const load = useCallback(async () => {
    setState({ status: "loading" });
    const result = await getCurrentUser();
    setState(result.ok ? { status: "ready", user: result.data.user } : { status: "error", code: result.code });
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const otherRole = state.status === "ready" && state.user.role !== role ? state.user.role : null;
  useEffect(() => {
    if (otherRole) router.replace(homeForRole(otherRole));
  }, [otherRole, router]);

  if (state.status === "error") {
    return (
      <div className="shell-status ac-app">
        <ApiErrorAlert
          code={state.code}
          actions={
            <Button variant="outline" onClick={() => void load()}>
              Reintentar
            </Button>
          }
        />
      </div>
    );
  }
  if (state.status === "loading" || otherRole) {
    return (
      <div className="shell-status ac-app">
        <Loading />
      </div>
    );
  }

  const layout = (
    <div className="shell ac-app">
      <a href="#contenido" className="shell__skip">
        Saltar al contenido
      </a>
      <SideNav role={role} />
      <div className="shell__column">
        <TopBar start={role === "jefe" ? <DepartmentSelector /> : null} />
        <main id="contenido" tabIndex={0} aria-label="Contenido" className="shell__main ac-scroll">
          {children}
        </main>
      </div>
      <MobileNav role={role} />
    </div>
  );

  return (
    <SessionContext value={state.user}>
      {role === "jefe" ? <DepartmentProvider>{layout}</DepartmentProvider> : layout}
    </SessionContext>
  );
}
