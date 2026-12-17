import { readFileSync } from 'node:fs'
import path from 'node:path'

// Expected text is read from the same JSON files the site (and the CMS) use,
// so editing copy from the Dashboard does not break the tests.
const root = path.resolve(import.meta.dirname, '..', 'src')

function readJson<T>(file: string): T {
  return JSON.parse(readFileSync(path.join(root, file), 'utf8')) as T
}

type Lang = 'vi' | 'en'

export function locale(lang: Lang) {
  return {
    meta: readJson<{ title: string; description: string }>(`locales/${lang}/meta.json`),
    nav: readJson<Record<'services' | 'work' | 'whyUs' | 'process' | 'faq', string>>(`locales/${lang}/nav.json`),
    header: readJson<Record<'primary' | 'mobile' | 'openMenu' | 'language', string>>(`locales/${lang}/header.json`),
    work: readJson<{ filter: string; categories: Record<string, string> }>(`locales/${lang}/work.json`),
    contact: readJson<Record<'name' | 'company' | 'message' | 'hint' | 'sent', string>>(`locales/${lang}/contact.json`),
    common: readJson<Record<'skip' | 'requestProposal', string>>(`locales/${lang}/common.json`),
  }
}

export const projects = readJson<{ projects: { slug: string; name: string; category: string }[] }>('content/projects.json').projects

export const navTargets = [
  { key: 'services', hash: '#services' },
  { key: 'work', hash: '#work' },
  { key: 'whyUs', hash: '#why-us' },
  { key: 'process', hash: '#process' },
  { key: 'faq', hash: '#faq' },
] as const
