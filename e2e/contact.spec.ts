import { expect, test, type Page } from '@playwright/test'
import { locale } from './content.ts'

const vi = locale('vi')

// The form has no backend: on submit it sets window.location.href to a mailto: link.
// Record that navigation instead of letting the browser try to open a mail app.
async function captureMailto(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __mailto?: string; navigation?: EventTarget }
    w.navigation?.addEventListener('navigate', (event) => {
      const e = event as Event & { destination: { url: string } }
      if (e.destination.url.startsWith('mailto:')) {
        w.__mailto = e.destination.url
        e.preventDefault()
      }
    })
  })
}

test.describe('Kiểm tra dữ liệu đầu vào ở form liên hệ', () => {
  test.beforeEach(async ({ page }) => {
    await captureMailto(page)
    await page.goto('/#contact')
  })

  test('không gửi được khi bỏ trống các trường bắt buộc', async ({ page }) => {
    const name = page.getByLabel(vi.contact.name)
    const message = page.getByLabel(vi.contact.message)
    const status = page.locator('#contact [role="status"]')

    await page.getByRole('button', { name: vi.common.requestProposal }).click()

    expect(await name.evaluate((el: HTMLInputElement) => el.validity.valueMissing)).toBe(true)
    expect(await message.evaluate((el: HTMLTextAreaElement) => el.validity.valueMissing)).toBe(true)
    await expect(status).toHaveText(vi.contact.hint)
    expect(await page.evaluate(() => (window as unknown as { __mailto?: string }).__mailto)).toBeUndefined()
  })

  test('chỉ điền tên vẫn bị chặn vì thiếu mô tả dự án', async ({ page }) => {
    await page.getByLabel(vi.contact.name).fill('Nguyễn Văn A')
    await page.getByRole('button', { name: vi.common.requestProposal }).click()

    const message = page.getByLabel(vi.contact.message)
    expect(await message.evaluate((el: HTMLTextAreaElement) => el.validity.valueMissing)).toBe(true)
    await expect(page.locator('#contact [role="status"]')).toHaveText(vi.contact.hint)
  })

  test('điền đủ thông tin thì soạn email gửi công ty kèm nội dung đã nhập', async ({ page }) => {
    await page.getByLabel(vi.contact.name).fill('Nguyễn Văn A')
    await page.getByLabel(vi.contact.company).fill('Công ty ABC')
    await page.getByLabel(vi.contact.message).fill('Cần website giới thiệu song ngữ.')
    await page.getByRole('button', { name: vi.common.requestProposal }).click()

    await expect(page.locator('#contact [role="status"]')).toHaveText(vi.contact.sent)

    const mailto = await page.evaluate(() => (window as unknown as { __mailto?: string }).__mailto)
    expect(mailto).toBeDefined()
    const url = new URL(mailto!)
    expect(url.protocol).toBe('mailto:')
    expect(url.pathname).toBe('hello@vadanha.com')
    const body = url.searchParams.get('body') ?? ''
    expect(url.searchParams.get('subject')).toContain('Nguyễn Văn A')
    expect(body).toContain('Nguyễn Văn A')
    expect(body).toContain('Công ty ABC')
    expect(body).toContain('Cần website giới thiệu song ngữ.')
  })
})
