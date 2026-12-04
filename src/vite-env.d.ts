/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CHAT_API?: string;
  readonly VITE_UMAMI_WEBSITE_ID?: string;
  readonly VITE_UMAMI_SRC?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module "*.jpg" 
declare module "*.jpeg" 
declare module "*.png" 
declare module "*.gif" 
declare module "*.svg" 
