# TASK-009: Definir el scroll de las pantallas de auth que no entran en la pantalla de referencia

Estado: Pendiente
Fecha: 2026-12-31
Depende de: nada. Sale de TASK-006 y TASK-012.

## 1. Contexto y Objetivo

Algunas pantallas de auth son más altas que la pantalla de referencia. Para el login ya está decidido que la
página hace scroll y que el foco va al aviso (TASK-012), y Crear cuenta sigue la misma decisión. Falta cerrar
Recuperar contraseña y que el diseño muestre lo decidido.

Medición del 2026-11-30 (solo las que no entran):

| Pantalla | Mobile 390×844 | Tablet 768×1024 | Desktop 1440×900 |
|---|---|---|---|
| Login · Ingreso bloqueado | 970 | 1070 | 920 |
| Recuperar contraseña, paso 2 | entra | entra | 959 |

## 2. Alcance

- Decidir si el paso 2 de Recuperar contraseña acepta el scroll en desktop o tiene que entrar sin él.
- Que las pantallas del diseño muestren esa decisión y la del login.

## 3. Exclusiones

- El contenido y los textos de las pantallas.

## 4. Criterios de Aceptación

- [ ] La decisión está escrita en esta tarea.
- [ ] Ningún contenido queda cortado ni tapado en 390×844, 768×1024 y 1440×900.
- [ ] El diseño y la app muestran lo mismo.
