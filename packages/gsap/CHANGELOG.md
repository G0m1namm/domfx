# @domfx/gsap

## 1.0.0-beta.0

### Major Changes

- First beta. The public API is frozen: during beta it changes only to fix a defect in the contract, as described on the Upgrading page. `@domfx/browser/experimental` stays unstable and can change in any release.

### Minor Changes

- 01bc9b8: Remove `bindFire`, `bindFireAsync`, `FireBindingOptions`, `FireBinding` and `AsyncFireBinding`. Use `bindEffect`, `bindEffectAsync`, `EffectBindingOptions`, `EffectBinding` and `AsyncEffectBinding`. Behavior does not change.

### Patch Changes

- 47096fb: Load GSAP's types from the package declarations, so a TypeScript project that imports only types from `@domfx/gsap` compiles with `skipLibCheck` off.
- ce4f2f0: The published manifests gain test-only `scripts` and `devDependencies`. There is no change to behavior or exports.
- c097156: All public `@domfx` packages now share one version, so use the same version of every `@domfx` package. `@domfx/core` is installed automatically and no longer appears in the install steps. All three packages set `"sideEffects": false`, so bundlers can drop unused modules.
- 40c114e: Link package installation instructions to the verified quickstart so release-specific version pins stay current in one guide.
- Updated dependencies
- Updated dependencies [6a08b07]
- Updated dependencies [7986000]
- Updated dependencies [c097156]
- Updated dependencies [40c114e]
  - @domfx/core@1.0.0-beta.0

## 0.1.0-alpha.2

### Patch Changes

- Update packaged installation guidance to the verified alpha release. Core and GSAP runtime behavior is unchanged.
- Updated dependencies
  - @domfx/core@0.1.0-alpha.2

## 0.1.0-alpha.1

### Patch Changes

- Update the package guides to describe the published alpha and link to npm installation instructions.
- Updated dependencies
  - @domfx/core@0.1.0-alpha.1

## 0.1.0-alpha.0

### Minor Changes

- b31832a: Prepare the first experimental alpha of domfx. Add decorative Fire to real DOM
  silhouettes using a standalone attachment or a caller-owned GSAP timeline.
  Preserve native content/interaction, respect reduced motion and explicitly dispose
  attachments and bindings. Browser, placement and capture support remains limited
  to the documented experimental contract; consult support and migration guidance.

### Patch Changes

- c74bc3a: Add `clock: 'auto'` for automatic animation while preserving `'ambient'` and the
  existing default `'manual'`. The read-only clock reports the supplied spelling.
  Expose generic `bindEffect` / `bindEffectAsync` names and matching types alongside
  the compatible Fire-named snapshot bindings. Document native GSAP property tweens
  as the primary sequencing approach, with explicit effect cleanup.
- 19f9eec: Add the optional GSAP binding for manual attachments. Caller-owned timelines
  drive absolute time and intensity through the attachment scheduler, including seek
  and reverse. Disposing a binding removes only its owned tween. Ambient clocks reject;
  standalone core and browser consumers do not acquire a GSAP dependency.
- 9a26626: Detach GSAP bindings when their attachment is disposed. Context cleanup disposes an
  attachment only with explicit `disposeEffect: true` ownership. Add `bindFireAsync()`
  to register cleanup before a pending attachment resolves, release late results, and
  prevent tween insertion after teardown while preserving caller timelines and siblings.

  Breaking change for custom handle implementations: `ManualEffectHandle` now requires
  `onDispose(callback)`, returning an unsubscribe function and notifying once on disposal
  (immediately for an already disposed handle). Browser-created handles implement it.
  Binding an already disposed handle now rejects synchronously.

- Updated dependencies [3465eec]
- Updated dependencies [c74bc3a]
- Updated dependencies [7696598]
- Updated dependencies [c5e6eac]
- Updated dependencies [20ab1e6]
- Updated dependencies [7ba013e]
- Updated dependencies [df1dfb6]
- Updated dependencies [b31832a]
- Updated dependencies [75a374c]
- Updated dependencies [dbad985]
- Updated dependencies [9a26626]
  - @domfx/core@0.1.0-alpha.0
