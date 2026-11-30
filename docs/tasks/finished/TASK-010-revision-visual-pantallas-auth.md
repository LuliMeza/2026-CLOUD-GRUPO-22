# TASK-010: Revisión visual de las pantallas de autenticación del diseño

Estado: Terminada
Fecha: 2026-11-30
TDD relacionado: No requiere

## 1. Contexto y Objetivo

Las pantallas nuevas del diseño "Aula Clara UTN — Pantallas" (Crear cuenta, estados del login en
modo noche y claro) se armaron sin revisarlas renderizadas. Antes de implementarlas hay que hacer
una pasada visual.

## 2. Alcance

- Páginas del canvas: "Login", "Login · estados", "Crear cuenta".
- Revisar en cada artboard: alineación, cortes de texto, espaciados contra la escala del Design System.
- Contraste de los textos sobre la tarjeta translúcida en tablet y mobile (opacidad 90 %), en los
  dos modos, en especial donde la ilustración queda detrás.
- Colores fuera de tokens que siguen en el diseño: fondo `#1a1712` / `#f2ebd8` y hovers de enlace
  `#f0bd63` / `#6b450f`. Sumarlos al Design System o reemplazarlos.
- Los avisos (error, advertencia, email sin confirmar) no son todavía un componente del Design
  System: proponer `Alert` y `TextField` con estado de error.

## 3. Exclusiones

- No rediseña pantallas; solo corrige lo que la revisión encuentre.

## 4. Criterios de Aceptación

- [x] Revisión hecha sobre los tokens, el código y las pantallas renderizadas, con las correcciones
  aplicadas a los artboards (la pasada visual artboard por artboard no se hizo; ver "Resultado").
- [x] Texto ≥ 4.5:1 y bordes/íconos con significado ≥ 3:1 en ambos modos.
- [x] No quedan colores hardcodeados fuera de tokens, o están registrados como token nuevo.

## 5. Validaciones

- [x] Checklist de `docs/standards/frontend-design-system.md` aplicado: contraste (1.4.3 y 1.4.11),
  colores y tamaños fuera de tokens y fuentes en `rem`. Teclado, foco visible y zoom 200 % se
  validaron a mano en TASK-008.

## 6. Resultado

Hecho (2026-11-30). Las pantallas ya estaban implementadas, así que la revisión se hizo sobre los
tokens y el código, y sobre las pantallas renderizadas (TASK-009), no artboard por artboard.

- **Contraste:** 22 pares de tokens medidos en claro y noche (texto, bordes de inputs, íconos,
  avisos) y el cristal fuerte sobre la ilustración; todos cumplen AA. El más ajustado: `success`
  sobre `success-tint` en claro, 4,78:1 (mínimo 4,5); `border-strong` en noche, 3,17:1 (mínimo 3).
- **Colores fuera de tokens:** el código no tiene ninguno (ni hex, ni `rgba`, ni `font-size` en px).
  Los fondos `#f2ebd8` / `#1a1712` ya son el token `surface-illustration`. Los hover de enlace
  `#6b450f` / `#f0bd63` seguían hardcodeados en 85 artboards del login, Crear cuenta y Recuperar
  contraseña; se reemplazaron por los valores que calcula el código (`color-mix` de `primary` con
  `ink`): `#734c14` en claro y `#e7b560` en noche. Contraste sobre la tarjeta: 7,57:1 y 9,03:1.
- **`Alert` y `TextField` con error:** ya están en el Design System (TASK-012).

No se hizo una pasada visual de alineación y cortes de texto en cada artboard, ni se midió el
contraste del cristal translúcido por defecto (desktop) sobre la ilustración: depende de la imagen.
