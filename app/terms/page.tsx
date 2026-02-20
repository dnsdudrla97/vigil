import type { Metadata } from "next";
import Link from "next/link";
import styles from "./terms.module.css";

const LAST_UPDATED = "2025-12-22";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "vigil Terms of Service",
  alternates: {
    canonical: "/terms",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function TermsPage() {
  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <Link className={styles.backLink} href="/" aria-label="Back to scanner">
          Back to Scan
        </Link>

        <header className={styles.header}>
          <p className={styles.kicker}>vigil</p>
          <h1 className={styles.title}>Terms of Service</h1>
          <p className={styles.updated}>Last updated: {LAST_UPDATED}</p>
        </header>

        <section className={styles.section}>
          <h2>1. Service Overview</h2>
          <p>
            vigil (the &quot;Service&quot;) analyzes publicly available mini app manifests and
            related page signals based on a URL you provide. Results are informational
            only and do not constitute security, legal, or investment advice.
          </p>
          <ul>
            <li>Findings are heuristic and may include false positives or misses.</li>
            <li>You are responsible for your decisions and actions based on the results.</li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2>2. Eligibility and Use</h2>
          <ul>
            <li>You must use the Service in compliance with applicable laws.</li>
            <li>You may scan only publicly accessible resources.</li>
            <li>We may rate-limit or block abusive or excessive requests.</li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2>3. Prohibited Conduct</h2>
          <ul>
            <li>Using the Service for illegal activity, fraud, phishing, or malware.</li>
            <li>Attempting to bypass or undermine security protections.</li>
            <li>Scanning private or internal systems or networks.</li>
            <li>Interfering with Service operations or availability.</li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2>4. Limits of the Results</h2>
          <p>
            The Service summarizes risk signals from public data. It does not verify
            runtime behavior or guarantee safety. You should review critical actions
            such as approvals, permissions, and transactions independently.
          </p>
          <ul>
            <li>Results are signals, not definitive verdicts.</li>
            <li>Always confirm details before approving sensitive actions.</li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2>5. Third-Party Content</h2>
          <p>
            The Service may surface third-party domains, assets, and content. We are
            not responsible for the accuracy, legality, or safety of third-party
            content.
          </p>
        </section>

        <section className={styles.section}>
          <h2>6. Data and Logs</h2>
          <p>
            We do not store the URLs you enter by default. Minimal operational logs
            may exist for security and reliability purposes, subject to hosting
            provider policies.
          </p>
        </section>

        <section className={styles.section}>
          <h2>7. Intellectual Property</h2>
          <ul>
            <li>We own the Service UI, code, and documentation.</li>
            <li>Third-party trademarks, images, and content belong to their owners.</li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2>8. Changes and Availability</h2>
          <p>
            We may update, suspend, or discontinue the Service or any part of it at
            any time. We will provide notice where reasonable.
          </p>
        </section>

        <section className={styles.section}>
          <h2>9. Disclaimer and Limitation of Liability</h2>
          <p>
            The Service is provided &quot;as is&quot; without warranties of any kind. To the
            maximum extent permitted by law, we disclaim liability for losses arising
            from your use of the Service.
          </p>
        </section>

        <section className={styles.section}>
          <h2>10. Updates to These Terms</h2>
          <p>
            We may update these Terms from time to time. Changes take effect when
            posted on this page.
          </p>
        </section>

        <section className={styles.section}>
          <h2>11. Contact</h2>
          <p>
            For questions, please contact us via GitHub Issues or the contact channel
            listed on the site.
          </p>
        </section>
      </div>
    </main>
  );
}
