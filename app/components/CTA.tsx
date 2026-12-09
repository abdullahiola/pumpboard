"use client";

import styles from "./CTA.module.css";

export default function CTA() {
  return (
    <section className={styles.cta}>
      <div className={`container ${styles.ctaInner}`}>
        <div className={styles.ctaContent}>
          <span className="section-label">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
            Get Started
          </span>
          <h2 className={styles.ctaTitle}>
            Ready to Fund
            <br />
            <span className={styles.accentText}>Open Source?</span>
          </h2>
          <p className={styles.ctaDescription}>
            Join PumpBoard today and start supporting the developers who build the
            tools you rely on. Every sponsorship is on-chain, transparent, and instant.
          </p>
        </div>

        <div className={styles.ctaVisual}>
          <div className={styles.codeBlock}>
            <div className={styles.codeHeader}>
              <span className={styles.codeDot} style={{ background: "#ff5f57" }}></span>
              <span className={styles.codeDot} style={{ background: "#febc2e" }}></span>
              <span className={styles.codeDot} style={{ background: "#28c840" }}></span>
              <span className={styles.codeTitle}>sponsor.ts</span>
            </div>
            <pre className={styles.codeBody}>
              <code>
                <span className={styles.codeComment}>{"// PumpBoard sponsorship"}</span>
                {"\n"}
                <span className={styles.codeKeyword}>const</span>{" "}
                <span className={styles.codeVar}>sponsorship</span>
                <span className={styles.codePunc}>{" = "}</span>
                <span className={styles.codeKeyword}>await</span>{" "}
                <span className={styles.codeFunc}>pumpfun</span>
                <span className={styles.codePunc}>.</span>
                <span className={styles.codeFunc}>sponsor</span>
                <span className={styles.codePunc}>{"({"}</span>
                {"\n  "}
                <span className={styles.codeProp}>developer</span>
                <span className={styles.codePunc}>: </span>
                <span className={styles.codeString}>&quot;@alexrivera&quot;</span>
                <span className={styles.codePunc}>,</span>
                {"\n  "}
                <span className={styles.codeProp}>amount</span>
                <span className={styles.codePunc}>: </span>
                <span className={styles.codeNum}>5.0</span>
                <span className={styles.codePunc}>,</span>
                {"\n  "}
                <span className={styles.codeProp}>token</span>
                <span className={styles.codePunc}>: </span>
                <span className={styles.codeString}>&quot;SOL&quot;</span>
                <span className={styles.codePunc}>,</span>
                {"\n  "}
                <span className={styles.codeProp}>message</span>
                <span className={styles.codePunc}>: </span>
                <span className={styles.codeString}>&quot;Keep building!&quot;</span>
                <span className={styles.codePunc}>,</span>
                {"\n"}
                <span className={styles.codePunc}>{"});"}</span>
                {"\n\n"}
                <span className={styles.codeComment}>{"// Tx confirmed on Solana"}</span>
              </code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
