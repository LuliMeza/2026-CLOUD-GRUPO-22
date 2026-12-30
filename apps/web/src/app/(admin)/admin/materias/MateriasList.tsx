"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DEFAULT_PAGE_SIZE, type MateriaListItem } from "@cloud-grupo-22/shared";
import {
  BookIcon,
  Button,
  Chip,
  EditIcon,
  EmptyState,
  EyeIcon,
  FilterBar,
  IconButton,
  Loading,
  PageHeader,
  Pagination,
  PlusIcon,
  SearchField,
  Select,
  Table,
  TrashIcon,
  type TableColumn,
} from "@/components";
import { useApi } from "@/hooks/useApi";
import { useListFilters } from "@/hooks/useListFilters";
import { ApiErrorAlert } from "@/messages/ApiErrorAlert";
import { listMaterias } from "@/services/materias";
import { formatAnio, plural } from "@/utils/format";
import { ANIO_OPTIONS, materiaHref, toOptions } from "./materia";
import { MateriaFormModal } from "./MateriaFormModal";
import { MateriaRemoveModal } from "./MateriaRemoveModal";
import { useMateriaOpciones } from "./useMateriaOpciones";
import "./materias.css";

const FILTERS = ["texto", "departamentoId", "carreraId", "anio"] as const;

const COLUMNS: TableColumn<MateriaListItem>[] = [
  {
    key: "nombre",
    render: (m) => (
      <div className="materia-name">
        <span className="materia-name__icon" aria-hidden="true">
          <BookIcon size={18} />
        </span>
        <Link href={materiaHref(m.id)} className="materia-name__link">
          {m.nombre}
        </Link>
        {m.activa ? null : <Chip>Inactiva</Chip>}
      </div>
    ),
  },
  { key: "departamento", label: "Departamento", width: "minmax(0, 170px)", render: (m) => m.departamento.nombre },
  { key: "carrera", label: "Carrera", width: "minmax(0, 210px)", render: (m) => m.carrera.nombre },
  { key: "anio", label: "Año de la carrera", width: "104px", render: (m) => formatAnio(m.anio) },
  { key: "cursadas", label: "Cursadas", width: "84px", render: (m) => plural(m.cantidadCursadas, "cursada", "cursadas") },
];

/** Listado de materias, con alta, edición y baja en popups. */
export function MateriasList() {
  const { filters, page, query, active, setFilter, setPage, clear } = useListFilters(FILTERS);
  const opciones = useMateriaOpciones();
  const { data, error, loading, reload } = useApi(
    () =>
      listMaterias({
        texto: query.filters.texto,
        departamentoId: query.filters.departamentoId,
        carreraId: query.filters.carreraId,
        anio: query.filters.anio ? Number(query.filters.anio) : undefined,
        page: query.page,
        pageSize: DEFAULT_PAGE_SIZE,
      }),
    JSON.stringify(query),
  );

  // "new" abre el alta; una materia, su edición.
  const [editing, setEditing] = useState<MateriaListItem | "new" | null>(null);
  const [removing, setRemoving] = useState<MateriaListItem | null>(null);

  // Si se eliminó lo último de la última página, muestra la anterior.
  useEffect(() => {
    if (data && data.items.length === 0 && data.total > 0) setPage(Math.ceil(data.total / data.pageSize));
  }, [data, setPage]);

  return (
    <>
      <PageHeader
        title="Materias"
        subtitle="Las materias de cada carrera."
        action={
          <Button size="lg" onClick={() => setEditing("new")}>
            <PlusIcon strokeWidth={2} />
            Nueva materia
          </Button>
        }
      />

      <FilterBar label="Filtrar materias" active={active} onClear={clear}>
        <SearchField
          id="materias-texto"
          label="Materia"
          placeholder="Buscar por nombre"
          value={filters.texto}
          onChange={(e) => setFilter("texto", e.target.value)}
        />
        <Select
          id="materias-departamento"
          label="Departamento"
          placeholder="Todos los departamentos"
          options={toOptions(opciones.departamentos)}
          value={filters.departamentoId}
          onChange={(e) => setFilter("departamentoId", e.target.value)}
        />
        <Select
          id="materias-carrera"
          label="Carrera"
          placeholder="Todas las carreras"
          options={toOptions(opciones.carreras)}
          value={filters.carreraId}
          onChange={(e) => setFilter("carreraId", e.target.value)}
        />
        <Select
          id="materias-anio"
          label="Año de la carrera"
          placeholder="Todos los años"
          options={ANIO_OPTIONS}
          value={filters.anio}
          onChange={(e) => setFilter("anio", e.target.value)}
        />
      </FilterBar>

      {error ? (
        <ApiErrorAlert
          code={error}
          title="No pudimos cargar las materias"
          actions={
            <Button variant="outline" loading={loading} loadingLabel="Cargando…" onClick={() => void reload()}>
              Reintentar
            </Button>
          }
        />
      ) : !data ? (
        <Loading label="Cargando materias…" />
      ) : data.total > 0 ? (
        <>
          <div aria-busy={loading} className="materias-results">
            <Table
              label="Materias"
              columns={COLUMNS}
              rows={data.items}
              rowKey={(m) => m.id}
              actions={(m) => (
                <>
                  <Link
                    href={materiaHref(m.id)}
                    className="ac-icon-btn ac-icon-btn--ghost"
                    aria-label={`Ver detalle de ${m.nombre}`}
                    title="Ver detalle"
                  >
                    <EyeIcon />
                  </Link>
                  <IconButton label={`Editar ${m.nombre}`} tooltip="Editar" onClick={() => setEditing(m)}>
                    <EditIcon />
                  </IconButton>
                  <RemoveButton materia={m} onClick={() => setRemoving(m)} />
                </>
              )}
            />
          </div>
          <Pagination page={page} pageSize={data.pageSize} total={data.total} itemsLabel="materias" onPageChange={setPage} />
        </>
      ) : active ? (
        <EmptyState
          title="No hay materias con estos filtros."
          action={
            <Button variant="secondary" onClick={clear}>
              Limpiar filtros
            </Button>
          }
        >
          Probá con otro nombre, carrera o año.
        </EmptyState>
      ) : (
        <EmptyState title="Todavía no hay materias.">Creá la primera con “Nueva materia”.</EmptyState>
      )}

      <MateriaFormModal
        open={editing !== null}
        materia={editing === "new" ? null : editing}
        opciones={opciones}
        onClose={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          void reload();
        }}
      />
      <MateriaRemoveModal
        materia={removing}
        onClose={() => setRemoving(null)}
        onRemoved={() => {
          setRemoving(null);
          void reload();
        }}
      />
    </>
  );
}

/** Eliminar, desactivar o, si ya está inactiva y en uso, nada: el botón queda deshabilitado. */
function RemoveButton({ materia, onClick }: { materia: MateriaListItem; onClick: () => void }) {
  const { nombre, sePuedeEliminar, activa } = materia;
  const action = sePuedeEliminar ? "Eliminar" : "Desactivar";
  return (
    <IconButton label={`${action} ${nombre}`} tooltip={action} variant="danger" disabled={!sePuedeEliminar && !activa} onClick={onClick}>
      <TrashIcon />
    </IconButton>
  );
}
