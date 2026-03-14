import React, { useState, useEffect } from 'react'
import styles from './InputStage.module.css'

const API_KEY_STORAGE = 'akguardian_apikey'

export default function InputStage({ onAnalyze, loading, error, usageStats }) {
  const [apiKey, setApiKey] = useState('')
  const [showKey, setShowKey] = useState(false)
  const [code, setCode] = useState('')

  // load saved API key on mount (stored in localStorage, never shipped in code)
  useEffect(() => {
    const saved = localStorage.getItem(API_KEY_STORAGE)
    if (saved) setApiKey(saved)
  }, [])

  function handleKeyChange(e) {
    setApiKey(e.target.value)
    localStorage.setItem(API_KEY_STORAGE, e.target.value) // persist key locally
  }

  function handleSubmit(e) {
    e.preventDefault()
    onAnalyze(apiKey.trim(), code.trim())
  }

  const { minuteCount, dayCount, rpmLimit, rpdLimit } = usageStats || {}

  return (
    <div className={styles.stage}>
      <div className={styles.hero}>
        <div className={styles.eyebrow}>AI-POWERED SECURITY AUDIT</div>
        <h1 className={styles.title}>
          Find vulnerabilities.<br />
          <span className={styles.titleAccent}>Fix them instantly.</span>
        </h1>
        <p className={styles.subtitle}>
          Paste any code. Gemini 2.5 identifies every security risk — SQL injection,
          XSS, hardcoded secrets, and more — then suggests line-by-line fixes you
          can accept, reject, or edit before downloading.
        </p>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.keyRow}>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>GEMINI API KEY</label>
            <div className={styles.keyInputWrap}>
              <input
                className={styles.keyInput}
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={handleKeyChange}
                placeholder="AIza..."
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="button"
                className={styles.toggleKey}
                onClick={() => setShowKey(s => !s)}
              >{showKey ? 'HIDE' : 'SHOW'}</button>
            </div>
            <span className={styles.keyHint}>
              Stored in your browser only. Never sent anywhere except Gemini.{' '}
              <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer">
                Get a free key ↗
              </a>
            </span>
          </div>

          {usageStats && (
            <div className={styles.quota}>
              <div className={styles.quotaRow}>
                <span className={styles.quotaLabel}>THIS MINUTE</span>
                <span className={styles.quotaVal}>{minuteCount} / {rpmLimit}</span>
              </div>
              <div className={styles.quotaBar}>
                <div className={styles.quotaFill} style={{ width: `${Math.min(100, (minuteCount / rpmLimit) * 100)}%` }} />
              </div>
              <div className={styles.quotaRow} style={{ marginTop: 10 }}>
                <span className={styles.quotaLabel}>TODAY</span>
                <span className={styles.quotaVal}>{dayCount} / {rpdLimit}</span>
              </div>
              <div className={styles.quotaBar}>
                <div className={styles.quotaFill} style={{ width: `${Math.min(100, (dayCount / rpdLimit) * 100)}%` }} />
              </div>
            </div>
          )}
        </div>

        <div className={styles.fieldGroup}>
          <label className={styles.label}>CODE TO SCAN</label>
          <textarea
            className={styles.codeInput}
            value={code}
            onChange={e => setCode(e.target.value)}
            placeholder={`// paste any code here\nconst query = "SELECT * FROM users WHERE id = " + userId // SQL injection\nconst secret = "sk-abc123..." // hardcoded secret\n...`}
            spellCheck={false}
            autoComplete="off"
          />
        </div>

        {error && <div className={styles.error}>{error}</div>}

        <button
          className={styles.submitBtn}
          type="submit"
          disabled={loading || !apiKey || !code}
        >
          {loading ? (
            <span className={styles.scanningText}>
              <span className={styles.dot} />SCANNING...
            </span>
          ) : '↖ SCAN FOR VULNERABILITIES'}
        </button>
      </form>
    </div>
  )
}
