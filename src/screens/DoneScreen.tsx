import type { RobawsProject } from '../api/types.ts'
import { CheckIcon, ExternalIcon } from '../components/icons.tsx'

/** After the proposal is written to the project's Concept quotation in Robaws. */
export function DoneScreen({ project, onNextJob }: { project: RobawsProject; onNextJob: () => void }) {
  return (
    <div className="page">
      <main className="content content-medium">
        <section className="card-center card-done" aria-labelledby="done-heading">
          <span className="done-mark"><CheckIcon size={48} /></span>
          <div className="stack-tight">
            <h1 id="done-heading">Sent to the office</h1>
            <p className="done-project">{project.address} | {project.projectNumber}</p>
          </div>
          <p className="lead">The office checks the quotation before it goes to the customer. You are done here.</p>
          <div className="done-actions">
            <a className="button-primary" href="https://app.robaws.com" target="_blank" rel="noopener noreferrer">
              Open in Robaws <ExternalIcon />
            </a>
            <button type="button" className="button-secondary button-tall" onClick={onNextJob}>Next job</button>
          </div>
        </section>
      </main>
    </div>
  )
}
