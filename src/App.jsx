import React, { useState, useCallback } from 'react'
import Header from './components/Header.jsx'
import InputStage from './components/InputStage.jsx'
import ReviewStage from './components/ReviewStage.jsx'
import { analyzeCode, applyFixes } from './utils/gemini.js'
import { useRateLimit } from './hooks/useRateLimit.js'

export default function App() {
  const [stage, setStage] = useState('input')    // 'input' | 'review'
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [originalCode, setOriginalCode] = useState('')
  const [issues, setIssues] = useState([])
  const [decisions, setDecisions] = useState({}) // { [issueId]: 'accepted' | 'rejected' }
  const [tab, setTab] = useState('view')

  const { check: checkRateLimit, stats: getRateLimitStats } = useRateLimit()

  async function handleAnalyze(apiKey, code) {
    setError(null)

    const rateLimitResult = checkRateLimit()
    if (!rateLimitResult.allowed) {
      setError(rateLimitResult.reason)
      return
    }

    setLoading(true)
    try {
      const found = await analyzeCode(apiKey, code)
      setOriginalCode(code)
      setIssues(found)
      setDecisions({})
      setTab('view')
      setStage('review')
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDecide = useCallback((id, value) => {
    setDecisions(prev => {
      if (value === null) {
        const next = { ...prev }
        delete next[id]
        return next
      }
      return { ...prev, [id]: value }
    })
  }, [])

  function handleDownload() {
    // use edited textarea content if on edit tab, otherwise apply accepted fixes
    let code
    if (tab === 'edit') {
      const ta = document.querySelector('textarea.editArea') // fallback
      code = ta ? ta.value : applyFixes(originalCode, issues, decisions)
    } else {
      code = applyFixes(originalCode, issues, decisions)
    }
    const blob = new Blob([code], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    Object.assign(document.createElement('a'), { href: url, download: 'secured_code.txt' }).click()
    URL.revokeObjectURL(url)
  }

  function handleNew() {
    setStage('input')
    setIssues([])
    setDecisions({})
    setOriginalCode('')
    setError(null)
    setTab('view')
  }

  const pending  = issues.filter(i => !decisions[i.id]).length
  const accepted = issues.filter(i => decisions[i.id] === 'accepted').length
  const rejected = issues.filter(i => decisions[i.id] === 'rejected').length

  return (
    <>
      <Header
        stage={stage}
        stats={{ pending, accepted, rejected }}
        tab={tab}
        onTabChange={setTab}
        onNew={handleNew}
        onDownload={handleDownload}
      />

      {stage === 'input' && (
        <InputStage
          onAnalyze={handleAnalyze}
          loading={loading}
          error={error}
          usageStats={getRateLimitStats()}
        />
      )}

      {stage === 'review' && (
        <ReviewStage
          originalCode={originalCode}
          issues={issues}
          decisions={decisions}
          onDecide={handleDecide}
          tab={tab}
        />
      )}
    </>
  )
}
