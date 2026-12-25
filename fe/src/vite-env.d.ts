/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PORT: string
  readonly VITE_BASE: string
  readonly VITE_API_BASE_URL: string
  readonly VITE_API_TIMEOUT: string
  readonly VITE_API_DATA_PREVIEW_LIMIT: string
  readonly VITE_EMPLOYMENT_SITE_URL?: string
  readonly VITE_OPEN_API_CENTER_URL?: string
  readonly VITE_POLICY_ASSISTANT_URL?: string
  readonly VITE_ROUTE_GUIDE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
