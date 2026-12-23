// To'liq @cloudflare/workers-types Node.js Buffer tipini o'zgartirib, mongoose tiplarini buzadi.
// Shuning uchun faqat ishlatiladigan qismi e'lon qilingan.
declare module 'cloudflare:node' {
  export function handleAsNodeRequest(port: number, request: Request): Promise<Response>;
}
declare module 'cloudflare:workers' {
  export abstract class DurableObject<Env> {
    constructor(ctx: unknown, env: Env);
    protected env: Env;
    fetch?(request: Request): Promise<Response>;
  }
}
interface DurableObjectNamespace<_T> {
  getByName(name: string): { fetch(request: Request): Promise<Response> };
}
interface ExportedHandler<Env> {
  fetch(request: Request, env: Env): Promise<Response>;
}
