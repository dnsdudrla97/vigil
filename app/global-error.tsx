"use client";

import "./globals.css";
import styles from "./error.module.css";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body>
        <div className={styles.errorRoot}>
          <div className={styles.errorCard}>
            <h1 className={styles.errorTitle}>App error</h1>
            <p className={styles.errorText}>The app hit a fatal error. Reload to try again.</p>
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
      </body>
    </html>
  );
}
