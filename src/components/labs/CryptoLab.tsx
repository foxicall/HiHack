import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { hash as bcryptHash } from 'bcryptjs'

const methods = {
  aes: {
    name: 'AES-GCM｜對稱加密',
    instruction: '使用同一把工作階段金鑰加密與解密。每次執行會產生新的金鑰和 96 位元 IV。',
    action: '加密訊息',
  },
  rsa: {
    name: 'RSA-OAEP｜非對稱加密',
    instruction: '產生 2048 位元金鑰對，用公鑰加密，再用留在記憶體中的私鑰解密。輸入最多 190 個 UTF-8 位元組。',
    action: '產生金鑰對並加密',
  },
  hash: {
    name: 'SHA-256 與 bcrypt｜雜湊',
    instruction: '用相同輸入計算兩種雜湊。再次執行可比較固定的 SHA-256 與使用新 salt 的 bcrypt。請使用練習文字，最多 72 個 UTF-8 位元組。',
    action: '計算雜湊',
  },
  caesar: {
    name: 'Caesar｜字母位移',
    instruction: '沿英文字母表位移，保留大小寫。其他字元照原樣輸出。',
    action: '套用位移',
  },
  base64: {
    name: 'Base64｜編碼',
    instruction: '將 UTF-8 位元組轉成可列印的文字，再將輸出解碼還原。',
    action: '編碼文字',
  },
} as const

type Method = keyof typeof methods

interface LabResult {
  lines: string[]
  reverse?: () => string | Promise<string>
}

const encoder = new TextEncoder()
const decoder = new TextDecoder('utf-8', { ignoreBOM: true })

function toBase64(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes))
}

function shiftLetters(message: string, shift: number) {
  return message.replace(/[A-Za-z]/g, (letter) => {
    const code = letter.charCodeAt(0)
    const alphabetStart = code >= 97 ? 97 : 65
    return String.fromCharCode(alphabetStart + (code - alphabetStart + shift + 26) % 26)
  })
}

function requireSubtleCrypto() {
  if (!globalThis.crypto?.subtle) {
    throw new Error('AES、RSA 與 SHA-256 需要 HTTPS 或 localhost 才能使用瀏覽器的 Web Crypto API。')
  }
  return globalThis.crypto.subtle
}

async function runMethod(method: Method, message: string, shift: number): Promise<LabResult> {
  const input = encoder.encode(message)

  switch (method) {
    case 'aes': {
      const subtle = requireSubtleCrypto()
      const key = await subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
      const iv = crypto.getRandomValues(new Uint8Array(12))
      const parameters = { name: 'AES-GCM', iv }
      const ciphertext = await subtle.encrypt(parameters, key, input)

      return {
        lines: [
          '演算法       AES-256-GCM',
          `IV           ${toBase64(iv)}`,
          `密文與標籤   ${toBase64(new Uint8Array(ciphertext))}`,
        ],
        reverse: async () => decoder.decode(await subtle.decrypt(parameters, key, ciphertext)),
      }
    }
    case 'rsa': {
      if (input.byteLength > 190) throw new Error('RSA-OAEP 的輸入超過 190 個 UTF-8 位元組。')
      const subtle = requireSubtleCrypto()
      const algorithm = { name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }
      const pair = await subtle.generateKey(algorithm, false, ['encrypt', 'decrypt'])
      const publicKey = await subtle.exportKey('spki', pair.publicKey)
      const ciphertext = await subtle.encrypt({ name: 'RSA-OAEP' }, pair.publicKey, input)

      return {
        lines: [
          '演算法       RSA-2048-OAEP / SHA-256',
          `公鑰（SPKI） ${toBase64(new Uint8Array(publicKey))}`,
          `密文         ${toBase64(new Uint8Array(ciphertext))}`,
        ],
        reverse: async () => decoder.decode(await subtle.decrypt({ name: 'RSA-OAEP' }, pair.privateKey, ciphertext)),
      }
    }
    case 'hash': {
      if (input.byteLength > 72) throw new Error('此 bcrypt 練習最多接受 72 個 UTF-8 位元組。')
      const subtle = requireSubtleCrypto()
      const [sha, bcrypt] = await Promise.all([subtle.digest('SHA-256', input), bcryptHash(message, 10)])
      const hex = [...new Uint8Array(sha)].map((byte) => byte.toString(16).padStart(2, '0')).join('')

      return {
        lines: [
          `SHA-256      ${hex}`,
          `bcrypt       ${bcrypt}`,
          `bcrypt salt  ${bcrypt.slice(7, 29)}`,
          'bcrypt cost  10',
        ],
      }
    }
    case 'caesar': {
      const shifted = shiftLetters(message, shift)
      return { lines: [`位移         +${shift}`, `輸出         ${shifted}`], reverse: () => shiftLetters(shifted, -shift) }
    }
    case 'base64': {
      const encoded = toBase64(input)
      return {
        lines: [`UTF-8 長度   ${input.byteLength} bytes`, `Base64       ${encoded}`],
        reverse: () => decoder.decode(Uint8Array.from(atob(encoded), (character) => character.charCodeAt(0))),
      }
    }
  }
}

export function CryptoLab() {
  const hintId = useId()
  const [method, setMethod] = useState<Method>('aes')
  const [message, setMessage] = useState('HiHack Lab')
  const [shift, setShift] = useState(3)
  const [result, setResult] = useState<LabResult>()
  const [restored, setRestored] = useState<string>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const selected = methods[method]

  function clearOutput() {
    setResult(undefined)
    setRestored(undefined)
    setError('')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    clearOutput()
    setBusy(true)
    try {
      setResult(await runMethod(method, message, shift))
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : '無法完成密碼學操作。')
    } finally {
      setBusy(false)
    }
  }

  async function reverse() {
    if (!result?.reverse) return
    setBusy(true)
    setError('')
    try {
      setRestored(await result.reverse())
    } catch {
      setError('無法還原輸出。請重新執行操作。')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <form className="lab-controls" onSubmit={submit} aria-busy={busy}>
        <label className="field">
          演算法
          <select value={method} disabled={busy} aria-describedby={hintId} onChange={(event) => {
            setMethod(event.target.value as Method)
            clearOutput()
          }}>
            {Object.entries(methods).map(([value, info]) => <option key={value} value={value}>{info.name}</option>)}
          </select>
        </label>
        <label className="field">
          練習文字
          <input value={message} maxLength={256} required disabled={busy} onChange={(event) => {
            setMessage(event.target.value)
            clearOutput()
          }} />
        </label>
        {method === 'caesar' && (
          <label className="field">
            位移（1 到 25）
            <select value={shift} disabled={busy} onChange={(event) => {
              setShift(Number(event.target.value))
              clearOutput()
            }}>
              {Array.from({ length: 25 }, (_, index) => <option key={index} value={index + 1}>{index + 1}</option>)}
            </select>
          </label>
        )}
        <button type="submit" className="button primary" disabled={busy}>{selected.action}</button>
      </form>
      <p id={hintId} className="callout">{selected.instruction}</p>
      <div className="lab-output" aria-live="polite">
        <pre className="terminal">{result?.lines.join('\n') ?? (busy ? '正在運算…' : '等待執行')}</pre>
        {error && <p role="alert" className="callout">{error}</p>}
        {result?.reverse && <button type="button" className="button" disabled={busy} onClick={reverse}>
          {method === 'aes' || method === 'rsa' ? '解密密文' : '還原文字'}
        </button>}
        {restored !== undefined && <pre className="terminal">{`還原結果     ${restored}`}</pre>}
      </div>
    </div>
  )
}
