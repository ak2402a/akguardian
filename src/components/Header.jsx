import React from 'react'
import styles from './Header.module.css'

export default function Header({ stage, stats, onNew, onDownload, tab, onTabChange }) {
  return (
    <header className={styles.header}>
      <div className={styles.left}>
        {/* Palantir-style wordmark */}
        <span className={styles.logo}>SECURE<span className={styles.accent}>REVIEW</span></span>
        <span className={styles.powered}>powered by Gemini 2.5</span>
      </div>

      <div className={styles.right}>
        {stage === 'review' && stats && (
          <div className={styles.stats}>
            {stats.pending > 0 && <span className={styles.statPending}>{stats.pending} pending</span>}
            {stats.accepted > 0 && <span className={styles.statAccepted}>{stats.accepted} accepted</span>}
            {stats.rejected > 0 && <span className={styles.statRejected}>{stats.rejected} rejected</span>}
          </div>
        )}

        {stage === 'review' && (
          <div className={styles.tabs}>
            <button
              className={`${styles.tab} ${tab === 'view' ? styles.tabActive : ''}`}
              onClick={() => onTabChange('view')}
            >View</button>
            <button
              className={`${styles.tab} ${tab === 'edit' ? styles.tabActive : ''}`}
              onClick={() => onTabChange('edit')}
            >Edit</button>
          </div>
        )}

        {stage === 'review' && (
          <button className={styles.btnPrimary} onClick={onDownload}>
            ↓ Download
          </button>
        )}

        {stage === 'review' && (
          <button className={styles.btnSecondary} onClick={onNew}>
            New Scan
          </button>
        )}
      </div>
    </header>
  )
}
