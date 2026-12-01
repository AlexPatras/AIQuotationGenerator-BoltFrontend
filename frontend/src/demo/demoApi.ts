// Demo only: a stand-in for the backend that answers in the browser with made-up jobs and the
// demo assistant. It keeps its state in memory, so a page reload starts over.

import type { AssistantMessage, Proposal, QuotationApi, RobawsProject, SiteSurveyItem } from '../api/types.ts'
import { answer, firstQuestion, lines, optionInText, startJob, understand } from './assistant.ts'
import type { JobModel, Question, Reply } from './assistant.ts'
import { chapterOf } from './catalogue.ts'

/** Made-up Robaws projects. */
const projects: RobawsProject[] = [
  { projectNumber: 'P261234', address: 'Voorbeeldstraat 12, Venhorst', work: 'flat roof renovation' },
  { projectNumber: 'P261219', address: 'Molenweg 8, Boekel', work: 'flat roof renovation' },
  { projectNumber: 'P261198', address: 'Kerkstraat 3, Uden', work: 'flat roof, new build' },
  { projectNumber: 'P261150', address: 'Heuvelweg 11, Boekel', work: 'flat roof renovation' },
]

/** Sentences the demo "hears" when the microphone in the chat is used, in this order. */
const spokenSamples = ['The insulation is 20 mm', 'Add edge protection', 'There is also a skylight', 'Make the edges anthracite']

type DemoProposal = {
  project: RobawsProject
  job: JobModel
  history: JobModel[]
  messages: AssistantMessage[]
  question: (Question & { messageId: string }) | null
}

const proposals = new Map<string, DemoProposal>()
let spokenCount = 0
let nextId = 1

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const newId = (prefix: string) => `${prefix}${nextId++}`

function find(proposalId: string) {
  const proposal = proposals.get(proposalId)
  if (!proposal) throw new Error('This proposal no longer exists. Make the quotation again.')
  return proposal
}

function toProposal(id: string, demo: DemoProposal): Proposal {
  return {
    id,
    project: demo.project,
    similarQuotation: 'Heuvelweg 11, Boekel (64 m², renovation)',
    posts: lines(demo.job).map((line) => ({
      postNumber: line.postNumber,
      name: line.name,
      quantity: line.quantity,
      unit: line.unit,
      chapter: chapterOf(line.postNumber),
      changed: line.changed,
    })),
    messages: demo.messages,
    question: demo.question ? { messageId: demo.question.messageId, options: demo.question.options } : null,
  }
}

function apply(demo: DemoProposal, said: string, reply: Reply) {
  demo.messages = [...demo.messages, { id: newId('m'), from: 'employee', text: said }]
  let text = reply.text
  if (reply.undo) {
    const previous = demo.history.pop()
    if (previous) {
      demo.job = previous
      text = 'Undone. The quotation is back to how it was before your last change.'
    } else text = 'There is nothing to undo.'
  } else if (reply.job) {
    demo.history.push(demo.job)
    demo.job = reply.job
  }
  const messageId = newId('m')
  demo.messages = [...demo.messages, { id: messageId, from: 'assistant', text }]
  // A new question replaces an open one. The vapour layer question stays open until it is answered.
  if (reply.question) demo.question = { ...reply.question, messageId }
  else if (reply.closeQuestion || demo.question?.kind !== 'vapourLayer') demo.question = null
  if (demo.question?.kind === 'vapourLayer' && demo.job.vapourLayer) demo.question = null
}

function startText(survey: SiteSurveyItem[]) {
  const recorded = survey.some((item) => item.kind === 'recording')
  const files = survey.some((item) => item.kind === 'file')
  const source = recorded && files ? 'your recordings and files' : recorded ? 'what you recorded' : 'your files'
  return `I made the quotation from ${source}, starting from a similar roof: Heuvelweg 11, Boekel.`
}

export const demoApi: QuotationApi = {
  async searchProjects(text) {
    await wait(150)
    const q = text.trim().toLowerCase()
    if (!q) return []
    return projects.filter((p) => `${p.projectNumber} ${p.address}`.toLowerCase().includes(q))
  },

  async makeProposal(project, survey) {
    await wait(2600)
    const id = newId('proposal-')
    const questionId = newId('m')
    proposals.set(id, {
      project,
      job: startJob(),
      history: [],
      messages: [
        { id: newId('m'), from: 'assistant', text: startText(survey) },
        { id: questionId, from: 'assistant', text: 'Similar roofs had a vapour layer. This one too?' },
      ],
      question: { ...firstQuestion, messageId: questionId },
    })
    return toProposal(id, find(id))
  },

  async tellAssistant(proposalId, text) {
    await wait(900)
    const demo = find(proposalId)
    const open = demo.question
    const option = open ? optionInText(open, text) : null
    let reply: Reply
    if (open && option !== null) reply = answer(open, option, demo.job)
    else if (open?.kind === 'thickness' && /\d/.test(text)) {
      // "142" after "which thickness?" means 142 mm insulation.
      reply = { ...understand(`insulation ${text}${/(mm|cm)\b/i.test(text) ? '' : ' mm'}`, demo.job), closeQuestion: true }
    } else reply = understand(text, demo.job)
    apply(demo, text, reply)
    return toProposal(proposalId, demo)
  },

  async answerQuestion(proposalId, option) {
    await wait(700)
    const demo = find(proposalId)
    if (!demo.question) return toProposal(proposalId, demo)
    const said = demo.question.options[option]
    apply(demo, said, answer(demo.question, option, demo.job))
    return toProposal(proposalId, demo)
  },

  async transcribe() {
    await wait(300)
    return spokenSamples[spokenCount++ % spokenSamples.length]
  },

  async sendToRobaws(proposalId) {
    await wait(800)
    find(proposalId)
  },
}
