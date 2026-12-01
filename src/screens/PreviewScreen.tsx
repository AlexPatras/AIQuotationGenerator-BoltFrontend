import { useState } from 'react'
import { api } from '../api/index.ts'
import type { Proposal, ProposedPost } from '../api/types.ts'
import { AssistantPanel } from '../components/AssistantPanel.tsx'
import { ArrowLeftIcon, ArrowRightIcon, SparkleIcon } from '../components/icons.tsx'

type Props = {
  proposal: Proposal
  onProposalChange: (proposal: Proposal) => void
  onBack: () => void
  onSent: () => void
}

/** "The proposal": the employee checks the proposed quotation and asks the assistant for changes. */
export function PreviewScreen({ proposal, onProposalChange, onBack, onSent }: Props) {
  const [assistantOpen, setAssistantOpen] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  async function sendToRobaws() {
    setSending(true)
    setError('')
    try {
      await api.sendToRobaws(proposal.id)
      onSent()
    } catch {
      setError('The quotation could not be put in Robaws. Try again.')
      setSending(false)
    }
  }

  return (
    <>
      <div className="page">
        <main className="content content-wide">
          <div className="preview-top">
            <button type="button" className="back-link" onClick={onBack}>
              <ArrowLeftIcon /> {proposal.project.address} | {proposal.project.projectNumber}
            </button>
            {!assistantOpen && (
              <button type="button" className="button-secondary assistant-open" onClick={() => setAssistantOpen(true)} aria-label={proposal.question ? 'Open the assistant, 1 question' : 'Open the assistant'}>
                <SparkleIcon /> Assistant
                {proposal.question && <span className="badge" aria-hidden="true">1</span>}
              </button>
            )}
          </div>
          <div className="stack-tight">
            <h1 className="h1-large">The proposal</h1>
            <p className="lead">
              Made from a similar roof: {proposal.similarQuotation}.<br />
              Changed lines are highlighted.
            </p>
          </div>
          <QuotationTable posts={proposal.posts} />
          <div className="preview-actions">
            {error && <p className="error" role="alert">{error}</p>}
            <button type="button" className="button-primary" disabled={sending} onClick={sendToRobaws}>
              {sending ? 'Putting it in Robaws…' : 'Put it in Robaws'} <ArrowRightIcon />
            </button>
          </div>
        </main>
      </div>
      {assistantOpen && <AssistantPanel proposal={proposal} onProposalChange={onProposalChange} onHide={() => setAssistantOpen(false)} />}
    </>
  )
}

function QuotationTable({ posts }: { posts: ProposedPost[] }) {
  // Consecutive posts with the same chapter are shown under one chapter row.
  const chapters: { title: string; posts: ProposedPost[] }[] = []
  for (const post of posts) {
    const last = chapters[chapters.length - 1]
    if (last && last.title === post.chapter) last.posts.push(post)
    else chapters.push({ title: post.chapter, posts: [post] })
  }

  return (
    <section className="quotation" aria-label="Quotation">
      <div className="quotation-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Post</th>
              <th scope="col">Description</th>
              <th scope="col" className="number">Quantity</th>
              <th scope="col">Unit</th>
            </tr>
          </thead>
          {chapters.map((chapter) => (
            <tbody key={chapter.title}>
              <tr className="chapter">
                <th scope="colgroup" colSpan={4}>{chapter.title}</th>
              </tr>
              {chapter.posts.map((post) => (
                <tr key={post.postNumber} className={post.changed ? 'changed' : undefined}>
                  <td className="post-number">{post.postNumber}</td>
                  <td>{post.name}</td>
                  <td className="number quantity">{Math.round(post.quantity * 10) / 10}</td>
                  <td className="unit">{post.unit}</td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
    </section>
  )
}
