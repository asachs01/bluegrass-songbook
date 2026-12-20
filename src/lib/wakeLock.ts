/**
 * Keeps the screen on while a song is being read: the player's hands are on the
 * guitar, so nobody is there to tap a dimming phone. Does nothing where the
 * Screen Wake Lock API is missing or the request is refused (low battery).
 */
type Lock = { release(): Promise<void> };

export type WakeLockNavigator = {
  wakeLock?: { request(type: "screen"): Promise<Lock> };
};

export type VisibilityDocument = {
  visibilityState: string;
  addEventListener(type: "visibilitychange", fn: () => void): void;
  removeEventListener(type: "visibilitychange", fn: () => void): void;
};

/** Takes the lock and returns the function that gives it back. */
export function holdWakeLock(nav: WakeLockNavigator, doc: VisibilityDocument): () => void {
  let lock: Lock | undefined;
  let done = false;

  const acquire = () => {
    nav.wakeLock?.request("screen").then(
      (next) => {
        // It can arrive after the song has been left.
        if (done) void next.release().catch(() => {});
        else lock = next;
      },
      () => {},
    );
  };
  // The browser drops the lock when the page is hidden; ask again on return.
  const onChange = () => {
    if (doc.visibilityState === "visible") acquire();
  };

  doc.addEventListener("visibilitychange", onChange);
  acquire();

  return () => {
    done = true;
    doc.removeEventListener("visibilitychange", onChange);
    void lock?.release().catch(() => {});
    lock = undefined;
  };
}
