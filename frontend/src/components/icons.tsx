// Line icons used in the screens. All are decorative: the text next to them says what they mean.

import type { ReactNode } from 'react'

type IconProps = { size?: number }

function Icon({ size = 20, strokeWidth = 2, children }: IconProps & { strokeWidth?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  )
}

export const HouseIcon = ({ size }: IconProps) => <Icon size={size} strokeWidth={1.8}><path d="M2.5 11.5L12 4l9.5 7.5" /><path d="M5.5 10v10h13V10" /><path d="M10 20v-5.5h4V20" /></Icon>
export const PlusIcon = ({ size = 22 }: IconProps) => <Icon size={size}><path d="M12 5v14" /><path d="M5 12h14" /></Icon>
export const SearchIcon = ({ size = 22 }: IconProps) => <Icon size={size}><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></Icon>
export const CheckIcon = ({ size }: IconProps) => <Icon size={size} strokeWidth={2.6}><path d="M5 12l5 5L19 7" /></Icon>
export const MicIcon = ({ size = 22 }: IconProps) => <Icon size={size} strokeWidth={size > 30 ? 1.8 : 2}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0" /><path d="M12 18v3" /></Icon>
export const UploadIcon = ({ size = 26 }: IconProps) => <Icon size={size} strokeWidth={1.9}><path d="M12 15V4" /><path d="M7 9l5-5 5 5" /><path d="M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" /></Icon>
export const WaveIcon = ({ size }: IconProps) => <Icon size={size}><path d="M4 10v4" /><path d="M8 7v10" /><path d="M12 4v16" /><path d="M16 8v8" /><path d="M20 11v2" /></Icon>
export const FileIcon = ({ size }: IconProps) => <Icon size={size}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></Icon>
export const ArrowRightIcon = ({ size = 22 }: IconProps) => <Icon size={size}><path d="M5 12h14" /><path d="M13 6l6 6-6 6" /></Icon>
export const ArrowLeftIcon = ({ size = 18 }: IconProps) => <Icon size={size} strokeWidth={2.2}><path d="M19 12H5" /><path d="M11 18l-6-6 6-6" /></Icon>
export const ChevronRightIcon = ({ size = 18 }: IconProps) => <Icon size={size} strokeWidth={2.2}><path d="M9 6l6 6-6 6" /></Icon>
export const SparkleIcon = ({ size }: IconProps) => <Icon size={size}><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" /><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" /></Icon>
export const ExternalIcon = ({ size }: IconProps) => <Icon size={size}><path d="M14 5h5v5" /><path d="M19 5l-9 9" /><path d="M18 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4" /></Icon>

export function StopIcon({ size = 44 }: IconProps) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
}
