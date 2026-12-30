"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { materiaSchema, type MateriaListItem, type MateriaValues, type Opcion } from "@cloud-grupo-22/shared";
import { Button, LockIcon, Modal, Select, TextField } from "@/components";
import { ApiErrorAlert } from "@/messages/ApiErrorAlert";
import type { ApiErrorCode } from "@/messages/api-errors";
import { applyFieldErrors } from "@/services/form-errors";
import { createMateria, updateMateria } from "@/services/materias";
import { MATERIA_MESSAGES, NOMBRE_TAKEN } from "@/validations/materias";
import { ANIO_OPTIONS, toOptions } from "./materia";
import type { MateriaOpciones } from "./useMateriaOpciones";

const FIELDS = ["carreraId", "anio", "nombre", "departamentoId"] as const;
const FORM_ID = "materia-form";

const fieldError = (key: string | undefined) => (key ? (MATERIA_MESSAGES[key as keyof typeof MATERIA_MESSAGES] ?? key) : undefined);

/** Suma la opción que ya tiene la materia, por si está inactiva o la lista todavía no llegó. */
const withCurrent = (items: readonly Opcion[], current: Opcion | undefined) =>
  current && !items.some((o) => o.id === current.id) ? [current, ...items] : items;

interface MateriaFormModalProps {
  open: boolean;
  /** La materia a editar, o `null` para crear una. */
  materia: MateriaListItem | null;
  opciones: MateriaOpciones;
  onClose: () => void;
  onSaved: () => void;
}

/** Alta y edición de una materia: el mismo formulario. Con cursadas, la carrera queda fija. */
export function MateriaFormModal({ open, materia, opciones, onClose, onSaved }: MateriaFormModalProps) {
  const [failure, setFailure] = useState<ApiErrorCode | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<MateriaValues>({ resolver: zodResolver(materiaSchema) });

  // El popup queda montado para devolver el foco al cerrarse: los datos se cargan al abrirlo.
  useEffect(() => {
    if (!open) return;
    setFailure(null);
    reset({
      nombre: materia?.nombre ?? "",
      carreraId: materia?.carrera.id ?? "",
      // Vacío y no undefined: con undefined, el select conserva el año de la carga anterior.
      anio: materia?.anio ?? ("" as unknown as number),
      departamentoId: materia?.departamento.id ?? "",
    });
  }, [open, materia, reset]);

  // Errores que mandó el back: foco al primero cuando los campos se vuelven a habilitar.
  useEffect(() => {
    if (isSubmitting) return;
    const first = FIELDS.find((f) => errors[f]?.type === "server");
    if (first) setFocus(first);
  }, [isSubmitting, errors, setFocus]);

  async function onSubmit(values: MateriaValues) {
    setFailure(null);
    const result = materia ? await updateMateria(materia.id, values) : await createMateria(values);
    if (result.ok) {
      onSaved();
    } else if (result.code === "MATERIA_NAME_TAKEN") {
      setError("nombre", { type: "server", message: NOMBRE_TAKEN });
    } else if (!applyFieldErrors(result.problem, FIELDS, setError)) {
      setFailure(result.code);
    }
  }

  const close = () => {
    if (!isSubmitting) onClose();
  };
  const carreras = opciones.carreras.filter((c) => c.activa);

  return (
    <Modal
      open={open}
      onClose={close}
      title={materia ? "Editar materia" : "Nueva materia"}
      description={materia ? undefined : "Las cursadas se suman después, desde el detalle de la materia."}
      footer={
        <>
          <Button variant="ghost" size="lg" disabled={isSubmitting} onClick={close}>
            Cancelar
          </Button>
          <Button type="submit" form={FORM_ID} size="lg" loading={isSubmitting} loadingLabel="Guardando…">
            {materia ? "Guardar cambios" : "Crear materia"}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} noValidate aria-busy={isSubmitting} onSubmit={(e) => void handleSubmit(onSubmit)(e)}>
        <fieldset className="materia-form" disabled={isSubmitting}>
          {failure ? <ApiErrorAlert code={failure} title={failure === "INTERNAL_ERROR" ? "No pudimos guardar la materia" : undefined} /> : null}
          {opciones.error ? (
            <ApiErrorAlert
              code={opciones.error}
              title="No pudimos cargar las carreras y los departamentos"
              actions={
                <Button variant="outline" onClick={opciones.reload}>
                  Reintentar
                </Button>
              }
            />
          ) : null}
          <div className="materia-form__row">
            {materia && materia.cantidadCursadas > 0 ? (
              // No se registra: el valor cargado al abrir viaja igual.
              <TextField
                id="materia-carrera"
                label="Carrera"
                value={materia.carrera.nombre}
                readOnly
                trailing={<LockIcon className="materia-form__lock" size={18} />}
                helper="No se puede cambiar: la materia ya tiene cursadas."
              />
            ) : (
              <Select
                id="materia-carrera"
                label="Carrera"
                placeholder="Elegí una carrera"
                options={toOptions(withCurrent(carreras, materia?.carrera))}
                helper="A qué carrera pertenece."
                error={fieldError(errors.carreraId?.message)}
                {...register("carreraId")}
              />
            )}
            <Select
              id="materia-anio"
              label="Año de la carrera"
              placeholder="Elegí el año"
              options={ANIO_OPTIONS}
              helper="En qué año del plan se cursa."
              error={fieldError(errors.anio?.message)}
              {...register("anio", { valueAsNumber: true })}
            />
          </div>
          <TextField
            id="materia-nombre"
            label="Nombre"
            autoComplete="off"
            helper="Como figura en el plan de estudios."
            error={fieldError(errors.nombre?.message)}
            {...register("nombre")}
          />
          <Select
            id="materia-departamento"
            label="Departamento"
            placeholder="Elegí un departamento"
            options={toOptions(withCurrent(opciones.departamentos, materia?.departamento))}
            helper="Define qué jefe de departamento ve esta materia."
            error={fieldError(errors.departamentoId?.message)}
            {...register("departamentoId")}
          />
        </fieldset>
      </form>
    </Modal>
  );
}
