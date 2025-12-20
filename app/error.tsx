"use client";

import { useEffect } from "react";
import styles from "./error.module.css";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Surface the error in devtools without crashing the UI.
    console.error(error);
  }, [error]);

  return (
    <div className={styles.errorRoot}>
      <div className={styles.errorCard}>
        <h1 className={styles.errorTitle}>Something went wrong.</h1>
        <p className={styles.errorText}>Try reloading the page or scanning again.</p>
        <div className={styles.errorActions}>
          <button className={styles.errorButton} onClick={() => reset()}>
            Try again
          </button>
          <button className={styles.errorButtonSecondary} onClick={() => window.location.reload()}>
            Reload
          </button>
        </div>
      </div>
    </div>
  );
}
