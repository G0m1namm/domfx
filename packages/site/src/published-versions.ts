// Update only after release:verify:registry passes. Candidate manifests are not publication proof.
export const publishedVersions = {
  '@domfx/core': '1.0.0-beta.0',
  '@domfx/browser': '1.0.0-beta.0',
  '@domfx/gsap': '1.0.0-beta.0',
} as const;

export const browserInstallCommand = `pnpm add -E @domfx/browser@${publishedVersions['@domfx/browser']}`;
