import { useState } from 'react'
import { api } from './api/index.ts'
import type { Proposal, RobawsProject, SiteSurveyItem } from './api/types.ts'
import { Sidebar } from './components/Sidebar.tsx'
import { DoneScreen } from './screens/DoneScreen.tsx'
import { MakingScreen } from './screens/MakingScreen.tsx'
import { PreviewScreen } from './screens/PreviewScreen.tsx'
import { SiteSurveyScreen } from './screens/SiteSurveyScreen.tsx'

// The employee's way through the app: tell about the roof, wait, check the proposal, done.
type Screen =
  | { name: 'site-survey' }
  | { name: 'making' }
  | { name: 'preview'; proposal: Proposal }
  | { name: 'done'; project: RobawsProject }

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'site-survey' })
  const [project, setProject] = useState<RobawsProject | null>(null)
  const [survey, setSurvey] = useState<SiteSurveyItem[]>([])
  const [error, setError] = useState('')

  function startNewQuotation() {
    setProject(null)
    setSurvey([])
    setError('')
    setScreen({ name: 'site-survey' })
  }

  async function makeQuotation() {
    if (!project) return
    setError('')
    setScreen({ name: 'making' })
    try {
      const proposal = await api.makeProposal(project, survey)
      setScreen({ name: 'preview', proposal })
    } catch {
      setError('The quotation could not be made. Try again.')
      setScreen({ name: 'site-survey' })
    }
  }

  return (
    <div className="shell">
      <Sidebar onNewQuotation={startNewQuotation} />
      {screen.name === 'site-survey' && (
        <SiteSurveyScreen
          project={project}
          onProjectChange={setProject}
          survey={survey}
          onSurveyChange={setSurvey}
          error={error}
          onMake={makeQuotation}
        />
      )}
      {screen.name === 'making' && <MakingScreen />}
      {screen.name === 'preview' && (
        <PreviewScreen
          proposal={screen.proposal}
          onProposalChange={(proposal) => setScreen({ name: 'preview', proposal })}
          onBack={() => setScreen({ name: 'site-survey' })}
          onSent={() => setScreen({ name: 'done', project: screen.proposal.project })}
        />
      )}
      {screen.name === 'done' && <DoneScreen project={screen.project} onNextJob={startNewQuotation} />}
    </div>
  )
}
