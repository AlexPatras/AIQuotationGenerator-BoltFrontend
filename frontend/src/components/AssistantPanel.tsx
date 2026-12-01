import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { api } from '../api/index.ts'
import type { Proposal } from '../api/types.ts'
import { ArrowRightIcon, ChevronRightIcon, MicIcon, SparkleIcon } from './icons.tsx'
import { useRecorder } from './useRecorder.ts'

type Props = {
  proposal: Proposal
  onProposalChange: (proposal: Proposal) => void
  onHide: () => void
}

/** The chat beside the proposal: the employee types or says a change, the assistant makes it. */
export function AssistantPanel({ proposal, onProposalChange, onHide }: Props) {
  const [draft, setDraft] = useState('')
  const [waitingFor, setWaitingFor] = useState<string | null>(null)
  const [error, setError] = useState('')
  const recorder = useRecorder()
  const log = useRef<HTMLDivElement>(null)

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight })
  }, [proposal.messages, waitingFor])

  async function ask(said: string, call: () => Promise<Proposal>) {
    if (waitingFor !== null) return
    setWaitingFor(said)
    setDraft('')
    setError('')
    try {
      onProposalChange(await call())
    } catch {
      setError('The assistant could not answer. Try again.')
    } finally {
      setWaitingFor(null)
    }
  }

  function send(event: FormEvent) {
    event.preventDefault()
    const text = draft.trim()
    if (text) void ask(text, () => api.tellAssistant(proposal.id, text))
  }

  async function toggleMicrophone() {
    if (!recorder.recording) {
      setDraft('')
      await recorder.start()
      return
    }
    const { audio } = await recorder.stop()
    setDraft(await api.transcribe(audio ?? null))
  }

  return (
    <aside className="assistant" aria-label="Assistant">
      <div className="assistant-header">
        <span className="assistant-mark"><SparkleIcon /></span>
        <h2>Assistant</h2>
        <button type="button" className="button-secondary button-small" onClick={onHide}>
          Hide <ChevronRightIcon />
        </button>
      </div>
      <div className="assistant-log" ref={log} role="log" aria-live="polite" aria-label="Conversation">
        {proposal.messages.map((message) => {
          const question = proposal.question?.messageId === message.id && waitingFor === null ? proposal.question : null
          return (
            <div key={message.id} className={`message message-${message.from}`}>
              <p className="bubble">{message.text}</p>
              {question && (
                <div className="options">
                  {question.options.map((option, index) => (
                    <button key={option} type="button" className="button-secondary" onClick={() => void ask(option, () => api.answerQuestion(proposal.id, index))}>
                      {option}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )
        })}
        {waitingFor !== null && (
          <>
            <div className="message message-employee"><p className="bubble">{waitingFor}</p></div>
            <div className="message message-assistant"><p className="bubble bubble-typing" aria-label="Assistant is typing">…</p></div>
          </>
        )}
        {error && <p className="error" role="alert">{error}</p>}
      </div>
      <form className="assistant-input" onSubmit={send}>
        <button
          type="button"
          className={recorder.recording ? 'mic mic-on' : 'mic'}
          aria-label={recorder.recording ? 'Stop speaking' : 'Speak'}
          aria-pressed={recorder.recording}
          onClick={() => void toggleMicrophone()}
        >
          <MicIcon />
        </button>
        <label htmlFor="assistant-message" className="visually-hidden">Message to the assistant</label>
        <div className="field">
          <input
            id="assistant-message"
            type="text"
            autoComplete="off"
            placeholder={recorder.recording ? 'Listening… tap the microphone when done' : 'Type or say a change'}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
        </div>
        <button type="submit" className="send" aria-label="Send" disabled={waitingFor !== null}>
          <ArrowRightIcon size={20} />
        </button>
      </form>
    </aside>
  )
}
