// The Drop zone's filter (DropZone.tsx): a drop isn't filtered by the browser the way the picker is.
/** Does this file match an accept list? Extensions (".json") by name, types ("application/pdf", "image/*") by MIME. */
export function accepts(file: File, accept: string): boolean {
  const name = file.name.toLowerCase(), type = file.type.toLowerCase();
  return accept.split(",").map((a) => a.trim().toLowerCase()).filter(Boolean).some((a) =>
    a.startsWith(".") ? name.endsWith(a) : a.endsWith("/*") ? type.startsWith(a.slice(0, -1)) : type === a);
}
