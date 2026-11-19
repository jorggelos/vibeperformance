export function createId(prefix: string) {
  const uuid = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`;
  return `${prefix}_${uuid.slice(0, 8)}`;
}
