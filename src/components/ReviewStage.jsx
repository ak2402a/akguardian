import React, { useMemo, useEffect, useRef } from 'react'
import IssueCard from './IssueCard.jsx'
import { applyFixes } from '../utils/gemini.js'
import styles from './ReviewStage.module.css'

const SEV_ORDER = ['critical', 'high', 'medium', 'low']

// builds a map of lineNumber -> highest-severity issue at that line
function buildLineMap(issues) {
  const map = {}
  issues.forEach(issue => {
    for (let l = issue.line_start; l <= issue.line_end; l++) {
      if (!map[l]) { map[l] = []; }
      map[l].push(issue)
    }
  })
  return map
}

function topSeverity(issueList) {
  return issueList.reduce((top, i) => {
    return SEV_ORDER.indexOf(i.severity) < SEV_ORDER.indexOf(top.severity) ? i : top
  })
}

const LINE_COLORS = {
  critical: { bg: 'rgba(255,68,68,0.10)',  border: 'var(--danger)' },
  high:     { bg: 'rgba(255,170,51,0.09)', border: 'var(--warning)' },
  medium:   { bg: 'rgba(78,138,247,0.08)', border: 'var(--info)' },
  low:      { bg: 'rgba(102,204,51,0.07)', border: 'var(--success)' },
}

export default function ReviewStage({ originalCode, issues, decisions, onDecide, tab }) {
  const editRef = useRef(null)
  const lines = useMemo(() => originalCode.split('\n'), [originalCode])
  const lineMap = useMemo(() => buildLineMap(issues), [issues])

  // sync edit textarea whenever decisions change
  useEffect(() => {
    if (tab === 'edit' && editRef.current) {
      editRef.current.value = applyFixes(originalCode, issues, decisions)
    }
  }, [tab, decisions, originalCode, issues])

  const sortedIssues = useMemo(() => (
    [...issues].sort((a, b) => SEV_ORDER.indexOf(a.severity) - SEV_ORDER.indexOf(b.severity))
  ), [issues])

  return (
    <div className={styles.layout}>
      {/* left: code panel */}
      <div className={styles.codePanel}>
        <div className={styles.panelHeader}>
          <span className={styles.panelLabel}>SOURCE</span>
          <span className={styles.lineCount}>{lines.length} lines</span>
        </div>

        {tab === 'view' && (
          <pre className={styles.codeBlock}>
            {lines.map((text, idx) => {
              const ln = idx + 1
              const lineIssues = lineMap[ln] || []
              const dec = lineIssues.length ? (decisions[lineIssues[0].id] || null) : null
              const top = lineIssues.length ? topSeverity(lineIssues) : null

              let bg = 'transparent', borderLeft = '2px solid transparent'
              if (top && !dec) {
                const c = LINE_COLORS[top.severity]
                bg = c.bg
                borderLeft = `2px solid ${c.border}`
              } else if (dec === 'accepted') {
                bg = 'rgba(102,204,51,0.07)'
                borderLeft = '2px solid var(--success)'
              } else if (dec === 'rejected') {
                bg = 'rgba(255,68,68,0.05)'
                borderLeft = '2px solid transparent'
              }

              return (
                <div
                  key={idx}
                  className={styles.codeLine}
                  style={{ background: bg, borderLeft, opacity: dec === 'rejected' ? 0.45 : 1 }}
                >
                  <span className={styles.lineNum}>{ln}</span>
                  <span className={styles.lineText}>{text || ' '}</span>
                </div>
              )
            })}
          </pre>
        )}

        {tab === 'edit' && (
          <div className={styles.editWrap}>
            <div className={styles.editNote}>
              All accepted fixes applied. Edit freely before downloading.
            </div>
            <textarea
              ref={editRef}
              className={styles.editArea}
              defaultValue={applyFixes(originalCode, issues, decisions)}
              spellCheck={false}
            />
          </div>
        )}
      </div>

      {/* right: issues panel */}
      <div className={styles.issuesPanel}>
        <div className={styles.panelHeader}>
          <span className={styles.panelLabel}>
            {issues.length === 0 ? 'NO ISSUES' : `${issues.length} ISSUE${issues.length !== 1 ? 'S' : ''}`}
          </span>
          {issues.length > 0 && (
            <div className={styles.bulkActions}>
              <button className={styles.bulkBtn} onClick={() => issues.forEach(i => onDecide(i.id, 'accepted'))}>
                Accept all
              </button>
              <button className={styles.bulkBtn} onClick={() => issues.forEach(i => onDecide(i.id, 'rejected'))}>
                Reject all
              </button>
            </div>
          )}
        </div>

        {issues.length === 0 ? (
          <div className={styles.clean}>
            <div className={styles.cleanIcon}>✓</div>
            <div className={styles.cleanText}>No security issues found</div>
            <div className={styles.cleanSub}>This code passed the security audit</div>
          </div>
        ) : (
          <div className={styles.issuesList}>
            {sortedIssues.map(issue => (
              <IssueCard
                key={issue.id}
                issue={issue}
                decision={decisions[issue.id] || null}
                onDecide={onDecide}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
