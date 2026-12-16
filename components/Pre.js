import { useRef, useState } from 'react'
import { useRouter } from 'next/router'
export default function Pre(props) {
  const code = useRef(null)
  const nl = useRouter().locale === 'nl'
  const [status, setStatus] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(code.current.innerText)
      setStatus(nl ? 'Gekopieerd' : 'Copied')
    } catch {
      window.getSelection().selectAllChildren(code.current)
      setStatus(nl ? 'Geselecteerd' : 'Selected')
    }
    setTimeout(() => setStatus(''), 1800)
  }
  return (
    <div className="code">
      <button onClick={copy} aria-live="polite">
        {status || (nl ? 'Kopieer' : 'Copy')}
      </button>
      <pre ref={code} {...props} />
    </div>
  )
}
