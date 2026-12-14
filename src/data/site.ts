// 포트폴리오 내용의 원본은 site.json이다. portfolio-admin(술라우드 관리 앱)이 GitHub API로 이 JSON을 고쳐 커밋한다.
// 이 파일은 JSON에 타입을 입혀 내보내기만 한다. 내용을 여기에 직접 적지 않는다.
// 결정 기록: http://100.117.38.22:8083/cards/c_01m9s5hmv1zd8z99h4tagzcsya
import data from './site.json'

export type Profile = {
  name: string
  nameEn: string
  role: string
  tagline: string
  birth: string
  email: string
  avatar: string
}

export type LinkItem = { label: string; href: string }
export type ArchiveLink = { label: string; display: string; href: string }
export type SkillGroup = { category: string; items: string[] }

export type Career = {
  slug: string
  company: string
  location?: string
  department: string
  period: string
  duration?: string
  current?: boolean
  works: { title: string; period?: string; stack: string[] }[]
}

export type Project = {
  slug: string
  title: string
  summary: string
  highlights: string[]
  parts: string[]
  stacks: { category: string; items: string[] }[]
  links: { label: string; display: string; href: string }[]
  images: string[]
}

export type Credential = {
  slug: string
  title: string
  organization: string
  date: string
  tag?: string
  note?: string
  images: string[]
}

export type Activity = {
  slug: string
  title: string
  role: string
  kind: string
  period: string
  highlights: string[]
  logo: string
  images: string[]
}

export type Volunteer = {
  slug: string
  title: string
  images: string[]
  details: { label: string; value: string }[]
}

export type SiteData = {
  profile: Profile
  socials: LinkItem[]
  archives: ArchiveLink[]
  skillGroups: SkillGroup[]
  careers: Career[]
  projects: Project[]
  awards: Credential[]
  certificates: Credential[]
  educations: Credential[]
  activities: Activity[]
  volunteer: Volunteer
}

// satisfies로 JSON 모양이 계약과 어긋나면 빌드가 실패하게 한다.
const site = data satisfies SiteData

// 구획 id는 화면 코드(App·Header)와 묶여 있어 관리 대상이 아니다.
export const navItems = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'career', label: 'Career' },
  { id: 'projects', label: 'Projects' },
  { id: 'awards', label: 'Awards' },
  { id: 'education', label: 'Education' },
  { id: 'activity', label: 'Activity' },
  { id: 'contact', label: 'Contact' },
] as const

export const profile: Profile = site.profile
export const socials: LinkItem[] = site.socials
export const archives: ArchiveLink[] = site.archives
export const skillGroups: SkillGroup[] = site.skillGroups
export const careers: Career[] = site.careers
export const projects: Project[] = site.projects
export const awards: Credential[] = site.awards
export const certificates: Credential[] = site.certificates
export const educations: Credential[] = site.educations
export const activities: Activity[] = site.activities
export const volunteer: Volunteer = site.volunteer
