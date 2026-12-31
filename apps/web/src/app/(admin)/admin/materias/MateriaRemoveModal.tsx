"use client";

import { useEffect, useState } from "react";
import type { MateriaListItem } from "@cloud-grupo-22/shared";
import { Button, Modal } from "@/components";
import { ApiErrorAlert } from "@/messages/ApiErrorAlert";
import type { ApiErrorCode } from "@/messages/api-errors";
import { deleteMateria, updateMateria } from "@/services/materias";

interface MateriaRemoveModalProps {
  /** La materia a dar de baja, o `null` con el popup cerrado. */
  materia: MateriaListItem | null;
  onClose: () => void;
  /** `deleted` es `false` si se desactivó. */
  onRemoved: (deleted: boolean) => void;
}

/** Confirma la baja: elimina la materia o, si está en uso, la desactiva. */
export function MateriaRemoveModal({ materia, onClose, onRemoved }: MateriaRemoveModalProps) {
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState<ApiErrorCode | null>(null);

  useEffect(() => setFailure(null), [materia]);

  async function confirm(target: MateriaListItem) {
    setPending(true);
    setFailure(null);
    const result = target.sePuedeEliminar
      ? await deleteMateria(target.id)
      : await updateMateria(target.id, { activa: false });
    setPending(false);
    if (result.ok) onRemoved(target.sePuedeEliminar);
    else setFailure(result.code);
  }

  const close = () => {
    if (!pending) onClose();
  };
  const deletes = materia?.sePuedeEliminar;

  return (
    <Modal
      confirm
      open={materia !== null}
      onClose={close}
      title={deletes ? "¿Eliminar esta materia?" : "¿Desactivar esta materia?"}
      description={
        deletes
          ? `${materia.nombre} se elimina de ${materia.carrera.nombre}. No se puede deshacer.`
          : `${materia?.nombre} ya tiene cursadas o resúmenes, así que no se puede eliminar. Si la desactivás no se pierde nada, y la podés reactivar desde su detalle.`
      }
      footer={
        materia ? (
          <>
            <Button variant="ghost" size="lg" disabled={pending} onClick={close}>
              Cancelar
            </Button>
            <Button
              variant={deletes ? "danger" : "primary"}
              size="lg"
              loading={pending}
              loadingLabel={deletes ? "Eliminando…" : "Desactivando…"}
              onClick={() => void confirm(materia)}
            >
              {deletes ? "Eliminar materia" : "Desactivar materia"}
            </Button>
          </>
        ) : null
      }
    >
      {failure ? <ApiErrorAlert code={failure} failureTitle={`No pudimos ${deletes ? "eliminar" : "desactivar"} la materia`} /> : null}
    </Modal>
  );
}
