# domfx domain

Decorative effects follow captured shapes while the original page remains the source of content and interaction.

## Language

**Effect target**: The exact element selected for an effect; its captured paint determines the shape. Selecting a container does not implicitly select its children separately.
_Avoid_: Subject, affected subtree (when a single selected element is meant).
_Reader-facing label_: Target element.
_Spanish_: Elemento objetivo.

**Silhouette**: The inside/outside shape classified from captured alpha, including inner holes and disconnected regions.
_Reader-facing label_: Visible shape.
_Spanish_: Forma visible.

**Coverage mask**: The captured alpha coverage before classification into silhouette membership.

**Effect host**: The caller-selected page container that contains the target and its decorative output layer.
_Reader-facing label_: Effect container.
_Spanish_: Contenedor del efecto.

**Effect layer**: The decorative output associated with one target, spatially aligned to the page.

**Capture revision**: One requested version of the target's painted appearance.

**Stale raster**: A previous capture that no longer represents the target's current paint.

**Unavailable effect**: An effect that cannot currently render under the environment, resource or composition conditions; its original target remains usable.

**Effect instance**: One attached effect with its animation controls, current state and cleanup lifetime.
_Avoid_: Attachment handle in introductory documentation.

**Effect time**: The animation sample selected in seconds. It can move forward or backward independently of elapsed real time.

**Automatic animation**: domfx advances effect time while the effect can render, excluding time spent paused or hidden.
_Avoid_: Ambient animation in reader-facing prose.

**External control**: Caller code or an animation library sets effect time. domfx does not advance it automatically.
_Avoid_: Manual clock ownership in reader-facing prose.

**Capture status**: Whether the captured appearance is up to date, being refreshed or out of date.
_Avoid_: Raster health in reader-facing prose.

**Default appearance**: The fixed-scale look an effect renders when its reach and depth options are omitted.
_Avoid_: Legacy appearance.
_Spanish_: Apariencia predeterminada.

**Root color**: The color of an effect where its spatial ramp begins, such as the base of a flame.
_Avoid_: Inside color, beginning color.
_Spanish_: Color de la base.

**Tip color**: The color of an effect where its spatial ramp ends, such as the ends of a flame.
_Avoid_: Outer color, end color.
_Spanish_: Color de las puntas.

**Settings link**: A URL that reopens a preview with chosen effect settings.
_Avoid_: Permalink, share URL.
_Spanish_: Enlace de ajustes.

**Frozen API**: The public API and documented behavior that, from the first beta, change only to fix a defect in the contract.
_Avoid_: Stable API (before `1.0.0`), locked API.
_Spanish_: API congelada.

**Support record**: A dated, versioned list of the browser runs actually recorded; support claims name only its runs.
_Avoid_: Compatibility matrix, supported browsers.
_Spanish_: Registro de compatibilidad.

**Control box**: The compact dock that adjusts an effect preview, copies its code and creates its settings link.
_Avoid_: Toolbar, settings panel.
_Spanish_: Caja de controles.

## Reader-facing EN/ES terms

Use these terms in public guidance; keep API identifiers, package names and effect
names unchanged. The Spanish terms describe behavior rather than translating identifiers.

| English             | Spanish                            | Usage                                                                                                             |
| ------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Effect instance     | Instancia de efecto                | One returned `EffectHandle`.                                                                                      |
| Automatic animation | Animación automática               | domfx advances effect time.                                                                                       |
| External control    | Control externo                    | Caller code or GSAP sets effect time.                                                                             |
| Capture status      | Estado de captura                  | Whether the captured appearance is current.                                                                       |
| Refresh             | Actualizar la captura              | `refresh()` captures the target again.                                                                            |
| Retry               | Reintentar                         | `retry()` starts setup again after correcting a condition.                                                        |
| Dispose / cleanup   | Liberar recursos / limpieza        | `dispose()` releases the effect; cleanup can also remove caller-owned animations and listeners.                   |
| Timeline / playback | Línea de tiempo / reproducción     | Follow established Spanish animation terminology.                                                                 |
| Keyframe            | Fotograma clave                    | A specified state in an animation.                                                                                |
| Tween               | Animación de propiedades           | Introduce GSAP's `Tween` as an animation object; interpolation is the process of calculating intermediate values. |
| Easing              | Curva de aceleración               | Explain `ease` as the rate of change, including linear change.                                                    |
| Snapshot binding    | Enlace con valores iniciales fijos | Optional GSAP helper that captures starting controls when created.                                                |

Terminology references: [MDN's Spanish animation guide](https://developer.mozilla.org/es/docs/Web/API/Web_Animations_API/Using_the_Web_Animations_API)
and [Animation reference](https://developer.mozilla.org/es/docs/Web/API/Animation).
Their vocabulary does not change domfx units: effect time and GSAP durations are in seconds.
