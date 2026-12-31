"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  BookIcon,
  Breadcrumb,
  Button,
  ButtonLink,
  Chip,
  DetailCard,
  DetailSection,
  EditIcon,
  EmptyState,
  Loading,
  TrashIcon,
} from "@/components";
import { useApi } from "@/hooks/useApi";
import { ApiErrorAlert } from "@/messages/ApiErrorAlert";
import type { ApiErrorCode } from "@/messages/api-errors";
import { getMateria, updateMateria } from "@/services/materias";
import { formatAnio } from "@/utils/format";
import { MATERIAS_HREF } from "../materia";
import { MateriaFormModal } from "../MateriaFormModal";
import { MateriaRemoveModal } from "../MateriaRemoveModal";
import { useMateriaOpciones } from "../useMateriaOpciones";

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
        failureTitle="No pudimos cargar la materia"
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
      <Breadcrumb parent={{ href: MATERIAS_HREF, label: "Materias" }} current={materia.nombre} />

      {activateError ? <ApiErrorAlert code={activateError} failureTitle="No pudimos reactivar la materia" /> : null}

      <DetailCard
        icon={<BookIcon size={24} />}
        title={materia.nombre}
        status={materia.activa ? null : <Chip>Inactiva</Chip>}
        actions={
          <>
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
          </>
        }
        data={[
          { label: "Departamento", value: materia.departamento.nombre },
          { label: "Carrera", value: materia.carrera.nombre },
          { label: "Año de la carrera", value: formatAnio(materia.anio) },
          { label: "Cursadas", value: materia.cantidadCursadas },
          { label: "Experiencias", value: materia.cantidadExperiencias },
        ]}
      />

      <DetailSection title="Cursadas" subtitle="En qué comisiones se dicta, con qué docentes y en qué horario.">
        {/* TODO(L4): listado y alta de cursadas de la materia. */}
        <EmptyState title="Estamos trabajando en esto">Acá vas a poder ver y sumar las cursadas de la materia.</EmptyState>
      </DetailSection>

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
