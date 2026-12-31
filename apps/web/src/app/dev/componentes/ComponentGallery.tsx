"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import {
  Badge,
  BookIcon,
  Breadcrumb,
  Button,
  Chip,
  DetailCard,
  DetailSection,
  EditIcon,
  EmptyState,
  EyeIcon,
  FilterBar,
  FormFields,
  FormRow,
  IconButton,
  Loading,
  LockedField,
  Modal,
  NameCell,
  PageHeader,
  Pagination,
  PlusIcon,
  ScrollArea,
  SearchField,
  Select,
  Table,
  TextField,
  ThemeToggle,
  TrashIcon,
  type TableColumn,
} from "@/components";
import "./gallery.css";

interface Materia {
  id: string;
  nombre: string;
  departamento: string;
  anio: number;
}

const DEPARTAMENTOS = ["Sistemas", "Industrial", "Ciencias Básicas"].map((d) => ({ value: d, label: d }));
const ANIOS = [1, 2, 3, 4, 5].map((a) => ({ value: String(a), label: `${a}.º año` }));

const MATERIAS: Materia[] = Array.from({ length: 21 }, (_, i) => ({
  id: String(i + 1),
  nombre: `Materia ${i + 1}`,
  departamento: DEPARTAMENTOS[i % DEPARTAMENTOS.length]!.value,
  anio: (i % 5) + 1,
}));

const COLUMNS: TableColumn<Materia>[] = [
  { key: "nombre", render: (m) => <NameCell icon={<BookIcon size={18} />} name={m.nombre} /> },
  { key: "departamento", label: "Departamento", width: "190px", render: (m) => m.departamento },
  { key: "anio", label: "Año de la carrera", width: "140px", render: (m) => `${m.anio}.º año` },
];

const PAGE_SIZE = 4;

function Section({ title, note, children }: { title: string; note: ReactNode; children: ReactNode }) {
  return (
    <section className="gallery__section">
      <h2 className="h2">{title}</h2>
      <p className="body-sm gallery__note">{note}</p>
      {children}
    </section>
  );
}

/** El caso completo de un ABMC: filtros, listado, paginación, alta y baja. */
function ListExample() {
  const [filters, setFilters] = useState({ texto: "", departamento: "", anio: "" });
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string>();
  const [deleting, setDeleting] = useState<Materia | null>(null);
  const [materias, setMaterias] = useState(MATERIAS);

  // Cambiar un filtro vuelve a la página 1. En una pantalla real, esto son parámetros de la API.
  const setFilter = (key: keyof typeof filters, value: string) => {
    setFilters({ ...filters, [key]: value });
    setPage(1);
  };
  const clear = () => {
    setFilters({ texto: "", departamento: "", anio: "" });
    setPage(1);
  };
  const found = materias.filter(
    (m) =>
      m.nombre.toLowerCase().includes(filters.texto.trim().toLowerCase()) &&
      (!filters.departamento || m.departamento === filters.departamento) &&
      (!filters.anio || String(m.anio) === filters.anio),
  );

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nombre = String(new FormData(e.currentTarget).get("nombre")).trim();
    if (!nombre) {
      setError("Escribí el nombre de la materia.");
      return;
    }
    setCreating(false);
  }

  return (
    <>
      <PageHeader
        title="Materias"
        subtitle="Las materias de cada carrera."
        action={
          <Button
            size="lg"
            onClick={() => {
              setError(undefined);
              setCreating(true);
            }}
          >
            <PlusIcon strokeWidth={2} />
            Nueva materia
          </Button>
        }
      />
      <FilterBar label="Filtrar materias" active={Object.values(filters).some(Boolean)} onClear={clear}>
        <SearchField
          id="f-texto"
          label="Materia"
          placeholder="Buscar por nombre"
          value={filters.texto}
          onChange={(e) => setFilter("texto", e.target.value)}
        />
        <Select
          id="f-departamento"
          label="Departamento"
          placeholder="Todos los departamentos"
          options={DEPARTAMENTOS}
          value={filters.departamento}
          onChange={(e) => setFilter("departamento", e.target.value)}
        />
        <Select
          id="f-anio"
          label="Año de la carrera"
          placeholder="Todos los años"
          options={ANIOS}
          value={filters.anio}
          onChange={(e) => setFilter("anio", e.target.value)}
        />
      </FilterBar>

      {found.length === 0 ? (
        <EmptyState
          title="No hay materias con estos filtros."
          action={
            <Button variant="secondary" onClick={clear}>
              Limpiar filtros
            </Button>
          }
        >
          Probá con otro nombre, departamento o año.
        </EmptyState>
      ) : (
        <Table
          label="Materias"
          columns={COLUMNS}
          rows={found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)}
          rowKey={(m) => m.id}
          actions={(m) => (
            <>
              <IconButton label={`Ver detalle de ${m.nombre}`} tooltip="Ver detalle">
                <EyeIcon />
              </IconButton>
              <IconButton label={`Editar ${m.nombre}`} tooltip="Editar">
                <EditIcon />
              </IconButton>
              <IconButton label={`Eliminar ${m.nombre}`} tooltip="Eliminar" variant="danger" onClick={() => setDeleting(m)}>
                <TrashIcon />
              </IconButton>
            </>
          )}
        />
      )}
      <Pagination page={page} pageSize={PAGE_SIZE} total={found.length} itemsLabel="materias" onPageChange={setPage} />

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="Nueva materia"
        description="Las cursadas se suman después, desde el detalle de la materia."
        footer={
          <>
            <Button variant="ghost" size="lg" onClick={() => setCreating(false)}>
              Cancelar
            </Button>
            <Button type="submit" form="nueva-materia" size="lg">
              Crear materia
            </Button>
          </>
        }
      >
        <form id="nueva-materia" noValidate onSubmit={onSubmit}>
          <FormFields>
            <TextField id="n-nombre" name="nombre" label="Nombre" helper="Como figura en el plan de estudios." error={error} />
            <Select id="n-departamento" label="Departamento" placeholder="Elegí un departamento" options={DEPARTAMENTOS} />
          </FormFields>
        </form>
      </Modal>

      <Modal
        confirm
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        title="¿Eliminar esta materia?"
        description={`${deleting?.nombre} se elimina de la carrera. No se puede deshacer.`}
        footer={
          <>
            <Button variant="ghost" size="lg" onClick={() => setDeleting(null)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              size="lg"
              onClick={() => {
                setMaterias(materias.filter((m) => m !== deleting));
                setPage(1);
                setDeleting(null);
              }}
            >
              Eliminar materia
            </Button>
          </>
        }
      />
    </>
  );
}

export function ComponentGallery() {
  return (
    <main className="gallery ac-app">
      <div className="gallery__top">
        <div>
          <h1 className="display-sm">Componentes</h1>
          <p className="body gallery__note">
            Se importan todos desde <code>@/components</code>. El código de esta página está en{" "}
            <code>src/app/dev/componentes</code>.
          </p>
        </div>
        <ThemeToggle />
      </div>

      <Section
        title="Listado completo"
        note="PageHeader, FilterBar, SearchField, Select, Table, IconButton, Pagination, EmptyState y Modal, como van en cada ABMC."
      >
        <ListExample />
      </Section>

      <Section title="Table compacta" note="Filas de 64 px, para las colas de moderación. Dos líneas por celda como máximo.">
        <Table
          compact
          stackBelow="sm"
          label="Experiencias"
          rows={[
            { id: "1", autor: "Alumno 1", estado: <Chip tone="danger">Reportada · 3</Chip> },
            { id: "2", autor: "Alumno 2", estado: <Chip tone="outline">Publicada</Chip> },
          ]}
          rowKey={(r) => r.id}
          columns={[
            { key: "autor", render: (r) => r.autor },
            { key: "estado", width: "160px", render: (r) => r.estado },
          ]}
          actionsWidth="44px"
          actions={(r) => (
            <IconButton label={`Ver la experiencia de ${r.autor}`} tooltip="Ver detalle">
              <EyeIcon />
            </IconButton>
          )}
        />
      </Section>

      <Section title="Campos" note="TextField y Select: label siempre visible, y ayuda o error debajo.">
        <div className="gallery__grid">
          <TextField id="c-ayuda" label="Nombre" helper="Como figura en el plan de estudios." />
          <TextField id="c-error" label="Nombre" error="Escribí el nombre de la materia." />
          <Select id="c-select" label="Año de la carrera" placeholder="Elegí el año" options={ANIOS} helper="En qué año del plan se cursa." />
          <Select id="c-select-error" label="Año de la carrera" placeholder="Elegí el año" options={ANIOS} error="Elegí el año." />
        </div>
      </Section>

      <Section
        title="Formulario"
        note="FormFields apila los campos y los deshabilita juntos al guardar; FormRow pone dos en una fila; LockedField es un dato que ya no se puede cambiar."
      >
        <FormFields>
          <FormRow>
            <LockedField id="c-fijo" label="Carrera" value="Carrera 1" helper="No se puede cambiar: la materia ya tiene cursadas." />
            <Select id="c-fila" label="Año de la carrera" placeholder="Elegí el año" options={ANIOS} helper="En qué año del plan se cursa." />
          </FormRow>
          <TextField id="c-nombre" label="Nombre" helper="Como figura en el plan de estudios." />
        </FormFields>
      </Section>

      <Section title="Detalle" note="Breadcrumb, DetailCard y DetailSection. En una pantalla real, DetailCard lleva el <h1>.">
        <Breadcrumb parent={{ href: "/dev/componentes", label: "Materias" }} current="Materia 1" />
        <DetailCard
          icon={<BookIcon size={24} />}
          title="Materia 1"
          status={<Chip>Inactiva</Chip>}
          actions={
            <>
              <Button variant="secondary" size="lg">
                <EditIcon size={18} />
                Editar materia
              </Button>
              <Button variant="dangerSoft" size="lg">
                <TrashIcon size={18} />
                Eliminar
              </Button>
            </>
          }
          data={[
            { label: "Departamento", value: "Sistemas" },
            { label: "Año de la carrera", value: "1.º año" },
            { label: "Cursadas", value: 3 },
          ]}
        />
        <DetailSection title="Cursadas" subtitle="En qué comisiones se dicta.">
          <EmptyState title="Todavía no hay cursadas.">Sumá la primera.</EmptyState>
        </DetailSection>
      </Section>

      <Section title="Botones" note="Un solo primario por pantalla. La baja se abre con dangerSoft y se confirma con danger en un Modal.">
        <div className="gallery__row">
          <Button>Guardar cambios</Button>
          <Button variant="secondary">Ver detalle</Button>
          <Button variant="ghost">Cancelar</Button>
          <Button variant="dangerSoft">
            <TrashIcon size={18} />
            Eliminar
          </Button>
          <Button variant="danger">Eliminar materia</Button>
          <Button loading loadingLabel="Guardando…">
            Guardar
          </Button>
          <Button disabled>Guardar</Button>
        </div>
      </Section>

      <Section title="Chip y Badge" note="Chip para roles y estados; Badge solo para la valoración.">
        <div className="gallery__row">
          <Chip>Administrador</Chip>
          <Chip tone="outline">Publicada</Chip>
          <Chip tone="warning">En revisión</Chip>
          <Chip tone="danger">Reportada · 3</Chip>
          <Badge tone="success" />
          <Badge tone="warning" />
          <Badge tone="danger" />
        </div>
      </Section>

      <Section title="Loading" note="Mientras carga una pantalla o un listado.">
        <Loading label="Cargando materias…" />
      </Section>

      <Section title="ScrollArea" note="Los layouts ya deslizan el contenido: hace falta solo si una parte se desliza aparte.">
        <ScrollArea aria-label="Ejemplo de zona con scroll" className="gallery__scroll">
          {MATERIAS.map((m) => (
            <p key={m.id} className="body">
              {m.nombre}
            </p>
          ))}
        </ScrollArea>
      </Section>
    </main>
  );
}
