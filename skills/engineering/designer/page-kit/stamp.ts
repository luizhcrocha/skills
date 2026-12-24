/** Who made the page and when, as `fleet page` stamps it. A page filled by hand has no stamp. */
export type Stamp =
  | { readonly kind: "written"; readonly by: string; readonly at: string; readonly rev: number; readonly tstack: string }
  | { readonly kind: "live"; readonly data: string };
