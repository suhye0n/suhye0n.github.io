// 포트폴리오 내용의 정본은 portfolio-admin(술라우드 관리 앱) 서버에 있고, 공개 읽기 API(SITE_API)로 읽는다(#2).
// 관리 앱에서 저장하면 커밋 없이 바로 바뀌므로, 화면을 그리기 전에 loadSite()로 최신 내용을 받는다.
// 묶여 있는 site.json은 예비본이다. API가 실패하거나 늦으면 이 내용으로 그린다(관리 앱 게시 화면의 사본 저장이 갱신한다).
// 내용을 여기에 직접 적지 않는다.
// 결정 기록: http://100.117.38.22:8083/cards/c_01m9vt434rydahxrd883pcjf68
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
  /** portfolio-admin#13 비공개 항목. 서버가 공개 응답에서 빼지만 화면도 한 번 더 거른다. */
  private?: boolean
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
  /** portfolio-admin#13 비공개 항목. 서버가 공개 응답에서 빼지만 화면도 한 번 더 거른다. */
  private?: boolean
}

export type Credential = {
  slug: string
  title: string
  organization: string
  date: string
  tag?: string
  note?: string
  images: string[]
  /** portfolio-admin#13 비공개 항목. 서버가 공개 응답에서 빼지만 화면도 한 번 더 거른다. */
  private?: boolean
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
  /** portfolio-admin#13 비공개 항목. 서버가 공개 응답에서 빼지만 화면도 한 번 더 거른다. */
  private?: boolean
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

/** 공개 읽기 API(Tailscale Funnel → portfolio-admin /api/public/portfolio). */
export const SITE_API = 'https://maxfreeserver.tailbf38a4.ts.net:10000/portfolio'
/** 첫 화면이 API를 기다리는 최대 시간. 넘기면 예비본으로 그린다. */
const LOAD_TIMEOUT_MS = 2500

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

/** 비공개 항목(portfolio-admin#13)을 뺀다. 공개 API·예비본에는 원래 없지만, 서버가 옛 버전이어도 보이지 않게 한다. */
const visible = <T extends { slug: string; private?: boolean }>(items: T[]): T[] =>
  items.filter((item) => item.private !== true)

// let으로 내보내 loadSite()가 바꿔 끼운 값이 가져다 쓰는 쪽에도 보이게 한다(ES 모듈 live binding).
// 화면은 loadSite()가 끝난 뒤에만 그리므로(main.tsx) 모듈 최상위에서 이 값으로 미리 계산하지 않는다.
export let profile: Profile = site.profile
export let socials: LinkItem[] = site.socials
export let archives: ArchiveLink[] = site.archives
export let skillGroups: SkillGroup[] = site.skillGroups
export let careers: Career[] = visible(site.careers)
export let projects: Project[] = visible(site.projects)
export let awards: Credential[] = visible(site.awards)
export let certificates: Credential[] = visible(site.certificates)
export let educations: Credential[] = visible(site.educations)
export let activities: Activity[] = visible(site.activities)
export let volunteer: Volunteer = site.volunteer

const SECTIONS = [
  'profile',
  'socials',
  'archives',
  'skillGroups',
  'careers',
  'projects',
  'awards',
  'certificates',
  'educations',
  'activities',
  'volunteer',
] as const

/** 구획 키가 모두 있고 목록 구획이 배열인지만 본다. 자세한 계약은 관리 서버가 저장할 때 검사한다. */
function looksLikeSite(value: unknown): value is SiteData {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return SECTIONS.every((key) => {
    const section = record[key]
    const single = key === 'profile' || key === 'volunteer'
    return single
      ? typeof section === 'object' && section !== null && !Array.isArray(section)
      : Array.isArray(section)
  })
}

/** 공개 읽기 API에서 최신 내용을 받아 바꿔 끼운다. 실패·지연·모양 불일치면 예비본을 그대로 둔다. */
export async function loadSite(): Promise<void> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), LOAD_TIMEOUT_MS)
  try {
    const response = await fetch(SITE_API, { signal: controller.signal, cache: 'no-cache' })
    if (!response.ok) return
    const remote: unknown = await response.json()
    if (!looksLikeSite(remote)) return
    profile = remote.profile
    socials = remote.socials
    archives = remote.archives
    skillGroups = remote.skillGroups
    careers = visible(remote.careers)
    projects = visible(remote.projects)
    awards = visible(remote.awards)
    certificates = visible(remote.certificates)
    educations = visible(remote.educations)
    activities = visible(remote.activities)
    volunteer = remote.volunteer
  } catch {
    // 서버가 멈췄거나 늦으면 예비본으로 그린다.
  } finally {
    window.clearTimeout(timer)
  }
}
