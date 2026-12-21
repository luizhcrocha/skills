/** Text from a page's content, made safe to put in its markup. */

const ENTITIES: Readonly<Record<string, string>> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };

/** `text` with the characters markup reads as its own escaped. */
export const esc = (text: string): string => text.replace(/[&<>"]/g, (char) => ENTITIES[char] ?? char);

/** `text` escaped, with `backticked` words as code. */
export const rich = (text: string): string => esc(text).replace(/`([^`]+)`/g, "<code>$1</code>");

/** The element with this id; the shell's own markup always has it. */
export const byId = (id: string): HTMLElement => {
  const found = document.getElementById(id);
  if (found === null) throw new Error(`the shell has no #${id}`);
  return found;
};
