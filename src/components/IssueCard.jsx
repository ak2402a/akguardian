import React from 'react'
import styles from './IssueCard.module.css'

const SEV_CONFIG = {
  critical: { label: 'CRITICAL', color: 'var(--danger)' },
  high:     { label: 'HIGH',     color: 'var(--warning)' },
  medium:   { label: 'MEDIUM',   color: 'var(--info)' },
  low:      { label: 'LOW',      color: 'var(--success)' },
}

export default function IssueCard({ issue, decision, onDecide }) {
  const sev = SEV_CONFIG[issue.severity] || SEV_CONFIG.low
  const lineRef = issue.line_end !== issue.line_start
    ? `L${issue.line_start}–${issue.line_end}`
    : `L${issue.line_start}`

  return (
    <div className={`${styles.card} ${decision ? styles[decision] : ''}`}>
      <div className={styles.meta}>
        <span className={styles.sev} style={{ color: sev.color, borderColor: sev.color }}>
          {sev.label}
        </span>
        <span className={styles.vulnType}>{issue.vulnerability_type}</span>
        <span className={styles.lineRef}>{lineRef}</span>
      </div>

      <p className={styles.desc}>{issue.description}</p>

      <div className={styles.diffRow}>
        <div className={styles.diffBlock}>
          <div className={styles.diffLabel}>VULNERABLE</div>
          <pre className={`${styles.pre} ${styles.preDanger}`}>{issue.original_code}</pre>
        </div>
        <div className={styles.diffBlock}>
          <div className={styles.diffLabel}>SUGGESTED FIX</div>
          <pre className={`${styles.pre} ${styles.preSuccess}`}>{issue.fixed_code}</pre>
        </div>
      </div>

      {!decision ? (
        <div className={styles.actions}>
          <button className={styles.acceptBtn} onClick={() => onDecide(issue.id, 'accepted')}>
            ✓ Accept
          </button>
          <button className={styles.rejectBtn} onClick={() => onDecide(issue.id, 'rejected')}>
            ✗ Reject
          </button>
        </div>
      ) : (
        <div className={styles.decided}>
          <span className={decision === 'accepted' ? styles.acceptedLabel : styles.rejectedLabel}>
            {decision === 'accepted' ? '✓ Accepted' : '✗ Rejected'}
          </span>
          <button className={styles.undoBtn} onClick={() => onDecide(issue.id, null)}>
            Undo
          </button>
        </div>
      )}
    </div>
  )
}
