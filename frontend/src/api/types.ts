// What the screens send to and get from the backend. The screens only show and send this data;
// choosing posts, quantities and the assistant's answers happen in the backend.

/** A Robaws project (P-number) the employee can make a quotation for. */
export type RobawsProject = {
  projectNumber: string
  address: string
  work: string
}

/** Something the employee recorded or added about the roof during the site survey. */
export type SiteSurveyItem = {
  id: string
  kind: 'recording' | 'file'
  name: string
  /** Length of a recording ("0:48") or "Added" for a file. */
  detail: string
  /** Only for recordings made in the browser, to listen back. */
  audioUrl?: string
  /** The recording or file itself, for the backend. */
  content?: Blob
}

/** One post of the proposed quotation, as it will be written to the Concept quotation. */
export type ProposedPost = {
  postNumber: string
  name: string
  quantity: number
  unit: string
  chapter: string
  /** Different from the similar quotation it was made from, or changed by the employee. */
  changed: boolean
}

export type AssistantMessage = {
  id: string
  from: 'assistant' | 'employee'
  text: string
}

/** A question of the assistant that the employee can answer with one of the options. */
export type AssistantQuestion = {
  messageId: string
  options: string[]
}

export type Proposal = {
  id: string
  project: RobawsProject
  /** The previous quotation the proposal was made from, e.g. "Heuvelweg 11, Boekel (64 m², renovation)". */
  similarQuotation: string
  posts: ProposedPost[]
  messages: AssistantMessage[]
  question: AssistantQuestion | null
}

export type QuotationApi = {
  searchProjects(text: string): Promise<RobawsProject[]>
  makeProposal(project: RobawsProject, survey: SiteSurveyItem[]): Promise<Proposal>
  /** A change asked in words, typed or spoken. Returns the updated proposal with the answer. */
  tellAssistant(proposalId: string, text: string): Promise<Proposal>
  answerQuestion(proposalId: string, option: number): Promise<Proposal>
  /** Turns spoken words into text for the assistant. */
  transcribe(audio: Blob | null): Promise<string>
  /** Writes the proposal to the project's Concept quotation in Robaws. */
  sendToRobaws(proposalId: string): Promise<void>
}
