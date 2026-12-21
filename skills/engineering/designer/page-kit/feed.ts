/** How a live page hears from fleet. It changes only in feedStep. */

/** Whether the page has data, and how old its word is. `at` and `since` are milliseconds. */
export type Feed =
  | { readonly tag: "Waiting" }
  | { readonly tag: "Fresh"; readonly at: number }
  | { readonly tag: "Silent"; readonly since: number };

/** Data that arrived, stamped by fleet, or the clock. */
export type FeedEvent =
  | { readonly tag: "Read"; readonly fedAt: number; readonly now: number }
  | { readonly tag: "Tick"; readonly now: number };

/** Past this long without a word from fleet, the page says so. */
export const SILENT_AFTER_MS = 5 * 60_000;

const aged = (at: number, now: number): Feed =>
  now - at > SILENT_AFTER_MS ? { tag: "Silent", since: at } : { tag: "Fresh", at };

/** Every move a feed can make. Old data that arrives now is still old: only fleet's stamp counts. */
export const feedStep = (feed: Feed, event: FeedEvent): Feed => {
  switch (event.tag) {
    case "Read":
      return aged(event.fedAt, event.now);
    case "Tick":
      switch (feed.tag) {
        case "Waiting":
        case "Silent":
          return feed;
        case "Fresh":
          return aged(feed.at, event.now);
      }
  }
};
