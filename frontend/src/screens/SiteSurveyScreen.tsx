import { useEffect, useRef, useState } from 'react'
import { api } from '../api/index.ts'
import type { RobawsProject, SiteSurveyItem } from '../api/types.ts'
import { ArrowRightIcon, CheckIcon, FileIcon, MicIcon, SearchIcon, StopIcon, UploadIcon, WaveIcon } from '../components/icons.tsx'
import { minutes, useRecorder } from '../components/useRecorder.ts'

type Props = {
  project: RobawsProject | null
  onProjectChange: (project: RobawsProject | null) => void
  survey: SiteSurveyItem[]
  onSurveyChange: (survey: SiteSurveyItem[]) => void
  error: string
  onMake: () => void
}

let itemCount = 0
const newItemId = () => `item-${Date.now()}-${itemCount++}`

/** "New quotation": choose the Robaws project and tell about the roof. */
export function SiteSurveyScreen({ project, onProjectChange, survey, onSurveyChange, error, onMake }: Props) {
  const recorder = useRecorder()
  const recordings = survey.filter((item) => item.kind === 'recording').length
  const canMake = !!project && survey.length > 0 && !recorder.recording

  let hint = 'This takes about a minute. Nothing goes to the customer yet.'
  if (recorder.recording) hint = 'Stop the recording first.'
  else if (!project) hint = 'Choose the job first.'
  else if (!survey.length) hint = 'First talk about the roof or add a photo.'

  async function toggleRecording() {
    if (!recorder.recording) {
      await recorder.start()
      return
    }
    const { seconds, audio } = await recorder.stop()
    const numbers = survey.filter((item) => item.kind === 'recording').map((item) => Number(item.name.replace('Recording ', '')) || 0)
    const number = Math.max(0, ...numbers) + 1
    onSurveyChange([
      ...survey,
      { id: newItemId(), kind: 'recording', name: `Recording ${number}`, detail: minutes(seconds), content: audio, audioUrl: audio ? URL.createObjectURL(audio) : undefined },
    ])
  }

  function addFiles(files: FileList | null) {
    if (!files) return
    const added = Array.from(files, (file): SiteSurveyItem => ({ id: newItemId(), kind: 'file', name: file.name, detail: 'Added', content: file }))
    onSurveyChange([...survey, ...added])
  }

  return (
    <div className="page">
      <main className="content content-narrow">
        <h1>New quotation</h1>
        {project ? (
          <div className="chosen-project">
            <span className="check-dot"><CheckIcon /></span>
            <span className="grow">
              <span className="title">{project.address}</span>
              <span className="detail">{project.projectNumber} | {project.work}</span>
            </span>
            <button type="button" className="button-secondary" onClick={() => onProjectChange(null)}>Other job</button>
          </div>
        ) : (
          <ProjectSearch onChoose={onProjectChange} />
        )}

        <section className="stack" aria-labelledby="roof-heading">
          <h2 id="roof-heading">Tell us about the roof</h2>
          <button type="button" className={recorder.recording ? 'record-button recording' : 'record-button'} aria-pressed={recorder.recording} onClick={toggleRecording}>
            <span className="record-dot">{recorder.recording ? <StopIcon /> : <MicIcon size={52} />}</span>
            <span className="record-title">
              {recorder.recording ? `Recording ${minutes(recorder.seconds)}` : recordings ? 'Tap to talk again' : 'Tap and talk'}
            </span>
            <span className="record-hint" aria-live="polite">
              {recorder.recording ? 'Tap again when you are done' : recordings ? 'Forgot something? Just add it.' : 'Talk like you would to a colleague'}
            </span>
          </button>
          <label className="add-file">
            <input type="file" multiple accept=".m4a,.mp3,.wav,.ogg,.webm,.pdf,.doc,.docx,.jpg,.jpeg,.png,.heic" onChange={(event) => { addFiles(event.target.files); event.target.value = '' }} />
            <span className="add-file-icon"><UploadIcon /></span>
            <span>
              <span className="title">Add a photo or file</span>
              <span className="detail">Your drawing, notes or a voice memo</span>
            </span>
          </label>
          <SurveyList survey={survey} onSurveyChange={onSurveyChange} />
        </section>

        <div className="make">
          <button type="button" className="button-primary button-large" disabled={!canMake} onClick={onMake}>
            Make the quotation <ArrowRightIcon size={24} />
          </button>
          <p className="make-hint" aria-live="polite">{hint}</p>
          {error && <p className="error" role="alert">{error}</p>}
        </div>
      </main>
    </div>
  )
}

function ProjectSearch({ onChoose }: { onChoose: (project: RobawsProject) => void }) {
  const [query, setQuery] = useState('')
  const [found, setFound] = useState<{ query: string; projects: RobawsProject[] }>({ query: '', projects: [] })
  const q = query.trim()

  useEffect(() => {
    if (!q) return
    let current = true
    api.searchProjects(q).then((projects) => { if (current) setFound({ query: q, projects }) })
    return () => { current = false }
  }, [q])

  const searched = q !== '' && found.query === q
  return (
    <section className="stack" aria-labelledby="job-heading">
      <h2 id="job-heading">Which job?</h2>
      <div className="search">
        <label htmlFor="project-search" className="label">Search by street or number</label>
        <div className="field field-large">
          <SearchIcon />
          <input id="project-search" type="text" autoComplete="off" value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        {searched && (
          <div className="search-results">
            {found.projects.length ? (
              <ul aria-label="Jobs found">
                {found.projects.map((project) => (
                  <li key={project.projectNumber}>
                    <button type="button" onClick={() => onChoose(project)}>
                      <span className="title">{project.address}</span>
                      <span className="detail">{project.projectNumber} | {project.work}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="no-results">No job found. Check the street or the number.</p>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

function SurveyList({ survey, onSurveyChange }: { survey: SiteSurveyItem[]; onSurveyChange: (survey: SiteSurveyItem[]) => void }) {
  const [playing, setPlaying] = useState('')
  const [confirming, setConfirming] = useState('')
  const audio = useRef<HTMLAudioElement | null>(null)

  useEffect(() => () => audio.current?.pause(), [])

  function listen(item: SiteSurveyItem) {
    audio.current?.pause()
    if (playing === item.id) {
      setPlaying('')
      return
    }
    setPlaying(item.id)
    if (!item.audioUrl) {
      // A recording without sound (no microphone): show it playing for a moment.
      setTimeout(() => setPlaying((current) => (current === item.id ? '' : current)), 3000)
      return
    }
    audio.current = new Audio(item.audioUrl)
    audio.current.onended = () => setPlaying('')
    void audio.current.play()
  }

  function remove(item: SiteSurveyItem) {
    if (playing === item.id) audio.current?.pause()
    if (item.audioUrl) URL.revokeObjectURL(item.audioUrl)
    setConfirming('')
    onSurveyChange(survey.filter((other) => other.id !== item.id))
  }

  if (!survey.length) return null
  return (
    <ul className="survey-list" aria-label="Added">
      {survey.map((item) => {
        const asking = confirming === item.id
        return (
          <li key={item.id}>
            <span className="survey-icon">{item.kind === 'recording' ? <WaveIcon /> : <FileIcon />}</span>
            <span className="grow">
              <span className="title">{asking ? `Delete ${item.name}?` : item.name}</span>
              {!asking && <span className="detail">{playing === item.id ? 'Playing' : item.detail}</span>}
            </span>
            {asking ? (
              <>
                <button type="button" className="button-danger" onClick={() => remove(item)}>Yes, delete</button>
                <button type="button" className="button-secondary" onClick={() => setConfirming('')}>Keep</button>
              </>
            ) : (
              <>
                {item.kind === 'recording' && (
                  <button type="button" className="button-secondary" onClick={() => listen(item)}>{playing === item.id ? 'Stop' : 'Listen'}</button>
                )}
                <button type="button" className="button-secondary" aria-label={`Delete ${item.name}`} onClick={() => setConfirming(item.id)}>Delete</button>
              </>
            )}
          </li>
        )
      })}
    </ul>
  )
}
