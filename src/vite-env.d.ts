/// <reference types="vite/client" />

declare module '*.sql?raw' {
  const content: string;
  export default content;
}

declare module '*.svg?raw' {
  const content: string;
  export default content;
}

declare module '*.wasm?url' {
  const src: string;
  export default src;
}
