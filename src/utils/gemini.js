const MODEL = 'gemini-2.5-flash-preview-04-17'
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models'

const SECURITY_TOOL = {
  function_declarations: [{
    name: 'report_security_issues',
    description: 'Report all identified cybersecurity vulnerabilities with exact line numbers and working secure fixes',
    parameters: {
      type: 'object',
      required: ['issues'],
      properties: {
        issues: {
          type: 'array',
          items: {
            type: 'object',
            required: ['id', 'line_start', 'line_end', 'severity', 'vulnerability_type', 'description', 'original_code', 'fixed_code'],
            properties: {
              id:               { type: 'string', description: 'unique id like vuln_1' },
              line_start:       { type: 'integer', description: '1-indexed start line' },
              line_end:         { type: 'integer', description: '1-indexed end line (same as start if single line)' },
              severity:         { type: 'string', enum: ['critical', 'high', 'medium', 'low'] },
              vulnerability_type: { type: 'string', description: 'e.g. SQL Injection, Hardcoded Secret, XSS' },
              description:      { type: 'string', description: 'clear explanation of the risk' },
              original_code:    { type: 'string', description: 'exact vulnerable code snippet' },
              fixed_code:       { type: 'string', description: 'complete secure replacement' },
            },
          },
        },
      },
    },
  }],
}

const SYSTEM_PROMPT = `You are a senior application security engineer conducting a thorough code security audit.

Analyze the provided code for ALL cybersecurity vulnerabilities including but not limited to:
- Injection flaws (SQL, command, LDAP, XPath, NoSQL injection)
- Cross-site scripting (XSS) — reflected, stored, DOM-based
- Hardcoded credentials, API keys, tokens, secrets
- Path traversal and file inclusion vulnerabilities
- Insecure deserialization
- Broken authentication and session management
- Sensitive data exposure (PII, passwords in logs, unencrypted transmission)
- Security misconfiguration (debug mode, verbose errors, permissive CORS)
- Insecure direct object references
- Vulnerable dependency usage patterns
- Race conditions and TOCTOU vulnerabilities
- Cryptographic weaknesses (weak algorithms, improper key management)

For every vulnerability:
1. Identify the EXACT 1-indexed line numbers in the provided code
2. Provide a complete, working, production-ready secure replacement
3. Never truncate or abbreviate the fixed_code — it must be copy-paste ready

Be thorough. Do not skip low severity issues. If no vulnerabilities exist, call the tool with an empty issues array.`

// calls Gemini and returns array of issue objects
export async function analyzeCode(apiKey, code) {
  const url = `${API_BASE}/${MODEL}:generateContent?key=${apiKey}`

  const body = {
    system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: [{
      role: 'user',
      parts: [{ text: `Analyze this code for security vulnerabilities:\n\`\`\`\n${code}\n\`\`\`` }],
    }],
    tools: [SECURITY_TOOL],
    tool_config: {
      function_calling_config: {
        mode: 'ANY',
        allowed_function_names: ['report_security_issues'],
      },
    },
    generation_config: {
      temperature: 0.1, // low temperature for consistent structured output
    },
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    const msg = err?.error?.message || `HTTP ${res.status}`
    if (res.status === 400) throw new Error(`Invalid request: ${msg}`)
    if (res.status === 403) throw new Error('Invalid API key or Gemini API not enabled for this key')
    if (res.status === 429) throw new Error('Gemini rate limit hit — wait a moment and try again')
    throw new Error(`Gemini error: ${msg}`)
  }

  const data = await res.json()
  const part = data?.candidates?.[0]?.content?.parts?.[0]

  if (part?.functionCall?.name === 'report_security_issues') {
    return part.functionCall.args?.issues ?? []
  }

  // fallback: no vulnerabilities found
  return []
}

// applies accepted fixes to code, processing from bottom to top to preserve line numbers
export function applyFixes(originalCode, issues, decisions) {
  const lines = originalCode.split('\n')
  const accepted = issues
    .filter(i => decisions[i.id] === 'accepted')
    .sort((a, b) => b.line_start - a.line_start) // bottom-up so line numbers stay valid

  for (const issue of accepted) {
    const start = issue.line_start - 1
    const end = issue.line_end - 1
    const fixLines = issue.fixed_code.split('\n')
    lines.splice(start, end - start + 1, ...fixLines)
  }

  return lines.join('\n')
}
