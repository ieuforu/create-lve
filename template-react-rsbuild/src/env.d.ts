/// <reference types="@rsbuild/core/types" />

// Make `import.meta.env` strict so a typo like PUBLIC_API_ULR fails type checking.
interface RsbuildTypeOptions {
  strictImportMetaEnv: true
}

interface ImportMetaEnv {
  readonly PUBLIC_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
