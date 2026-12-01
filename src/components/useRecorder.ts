import { useEffect, useRef, useState } from 'react'

export type Recording = { seconds: number; audio?: Blob }

/**
 * Records sound from the microphone. When the browser has no microphone or the employee does not
 * allow it, the recording still counts (without sound), so the rest of the app keeps working.
 */
export function useRecorder() {
  const [recording, setRecording] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const active = useRef(false)
  const startedAt = useRef(0)
  const recorder = useRef<MediaRecorder | null>(null)
  const chunks = useRef<Blob[]>([])

  useEffect(() => {
    if (!recording) return
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt.current) / 1000)), 250)
    return () => clearInterval(timer)
  }, [recording])

  // Release the microphone when the screen closes during a recording.
  useEffect(() => () => {
    active.current = false
    recorder.current?.stream.getTracks().forEach((track) => track.stop())
  }, [])

  async function start() {
    active.current = true
    startedAt.current = Date.now()
    chunks.current = []
    setSeconds(0)
    setRecording(true)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!active.current) {
        stream.getTracks().forEach((track) => track.stop())
        return
      }
      const media = new MediaRecorder(stream)
      media.ondataavailable = (event) => chunks.current.push(event.data)
      media.start()
      recorder.current = media
    } catch {
      recorder.current = null
    }
  }

  function stop(): Promise<Recording> {
    active.current = false
    setRecording(false)
    const seconds = Math.max(1, Math.round((Date.now() - startedAt.current) / 1000))
    const media = recorder.current
    recorder.current = null
    if (!media) return Promise.resolve({ seconds })
    return new Promise((resolve) => {
      media.onstop = () => {
        media.stream.getTracks().forEach((track) => track.stop())
        resolve({ seconds, audio: new Blob(chunks.current, { type: media.mimeType }) })
      }
      media.stop()
    })
  }

  return { recording, seconds, start, stop }
}

export function minutes(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}
