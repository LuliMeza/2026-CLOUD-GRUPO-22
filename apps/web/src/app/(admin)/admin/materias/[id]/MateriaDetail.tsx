"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { MateriaDetalle } from "@cloud-grupo-22/shared";
import { BookIcon, Button, ButtonLink, ChevronLeftIcon, Chip, EditIcon, EmptyState, Loading, TrashIcon } from "@/components";
import { useApi } from "@/hooks/useApi";
import { ApiErrorAlert } from "@/messages/ApiErrorAlert";
import type { ApiErrorCode } from "@/messages/api-errors";
import { getMateria, updateMateria } from "@/services/materias";
import { formatAnio } from "@/utils/format";
import { MATERIAS_HREF } from "../materia";
import { MateriaFormModal } from "../MateriaFormModal";
import { MateriaRemoveModal } from "../MateriaRemoveModal";
import { useMateriaOpciones } from "../useMateriaOpciones";
import "../materias.css";

/** Detalle de una materia. Sus cursadas se suman en L4. */
export function MateriaDetail({ id }: { id: string }) {
  const router = useRouter();
  const opciones = useMateriaOpciones();
  const { data, error, reload } = useApi(() => getMateria(id), id);
  const materia = data?.materia;

  const [editing, setEditing] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [activating, setActivating] = useState(false);
  const [activateError, setActivateError] = useState<ApiErrorCode | null>(null);

  async function activate() {
    setActivating(true);
    setActivateError(null);
    const result = await updateMateria(id, { activa: true });
    if (result.ok) await reload();
    else setActivateError(result.code);
    setActivating(false);
  }

  if (error) {
    return (
      <ApiErrorAlert
        code={error}
        actions={
          error === "MATERIA_NOT_FOUND" ? (
            <ButtonLink href={MATERIAS_HREF} variant="outline">
              Volver a Materias
            </ButtonLink>
          ) : (
            <Button variant="outline" onClick={() => void reload()}>
              Reintentar
            </Button>
          )
        }
      />
    );
  }
  if (!materia) return <Loading label="Cargando materia…" />;

  return (
    <>
      <nav aria-label="Ruta" className="materia-path">
        <Link href={MATERIAS_HREF} className="materia-path__back">
          <ChevronLeftIcon size={16} />
          Materias
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="materia-path__current">
          {materia.nombre}
        </span>
      </nav>

      {activateError ? <ApiErrorAlert code={activateError} title="No pudimos reactivar la materia" /> : null}

      <section aria-labelledby="materia-titulo" className="materia-card">
        <div className="materia-card__top">
          <div className="materia-card__heading">
            <span className="materia-card__icon" aria-hidden="true">
              <BookIcon size={24} />
            </span>
            <h1 id="materia-titulo" className="ac-page-header__title">
              {materia.nombre}
            </h1>
            {materia.activa ? null : <Chip>Inactiva</Chip>}
          </div>
          <div className="materia-card__actions">
            {materia.activa ? null : (
              <Button size="lg" loading={activating} loadingLabel="Reactivando…" onClick={() => void activate()}>
                Reactivar
              </Button>
            )}
            <Button variant="secondary" size="lg" onClick={() => setEditing(true)}>
              <EditIcon size={18} />
              Editar materia
            </Button>
            {materia.sePuedeEliminar || materia.activa ? (
              <Button variant="dangerSoft" size="lg" onClick={() => setRemoving(true)}>
                <TrashIcon size={18} />
                {materia.sePuedeEliminar ? "Eliminar" : "Desactivar"}
              </Button>
            ) : null}
          </div>
        </div>
        <Data materia={materia} />
      </section>

      <section aria-labelledby="materia-cursadas" className="materia-cursadas">
        <div>
          <h2 id="materia-cursadas" className="h2">
            Cursadas
          </h2>
          <p className="ac-page-header__subtitle">En qué comisiones se dicta, con qué docentes y en qué horario.</p>
        </div>
        {/* TODO(L4): listado y alta de cursadas de la materia. */}
        <EmptyState title="Estamos trabajando en esto">Acá vas a poder ver y sumar las cursadas de la materia.</EmptyState>
      </section>

      <MateriaFormModal
        open={editing}
        materia={materia}
        opciones={opciones}
        onClose={() => setEditing(false)}
        onSaved={() => {
          setEditing(false);
          void reload();
        }}
      />
      <MateriaRemoveModal
        materia={removing ? materia : null}
        onClose={() => setRemoving(false)}
        onRemoved={(deleted) => {
          setRemoving(false);
          if (deleted) router.replace(MATERIAS_HREF);
          else void reload();
        }}
      />
    </>
  );
}

function Data({ materia }: { materia: MateriaDetalle }) {
  const items = [
    ["Departamento", materia.departamento.nombre],
    ["Carrera", materia.carrera.nombre],
    ["Año de la carrera", formatAnio(materia.anio)],
    ["Cursadas", materia.cantidadCursadas],
    ["Experiencias", materia.cantidadExperiencias],
  ] as const;
  return (
    <dl className="materia-card__data">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
