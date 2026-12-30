import coreWebVitals from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

const config = [
  ...coreWebVitals,
  ...typescript,
  { ignores: [".next/**", "next-env.d.ts"] },
  // As fotos já são geradas em WebP e vários tamanhos no envio; ver components/photo.tsx.
  { rules: { "@next/next/no-img-element": "off" } },
];
export default config;
