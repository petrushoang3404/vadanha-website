import { expect, test } from '@playwright/test'
import { locale } from './content.ts'

const vi = locale('vi')
const en = locale('en')

test.describe('Chuyển đổi ngôn ngữ VI/EN', () => {
  test('mặc định là tiếng Việt, kèm thẻ meta tiếng Việt', async ({ page }) => {
    await page.goto('/')

    await expect(page.locator('html')).toHaveAttribute('lang', 'vi')
    await expect(page).toHaveTitle(vi.meta.title)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', vi.meta.description)
    await expect(page.getByRole('button', { name: 'Tiếng Việt' })).toHaveAttribute('aria-pressed', 'true')
  })

  test('chuyển sang tiếng Anh cập nhật nội dung, lang, title và description', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'English' }).click()

    await expect(page.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('button', { name: 'Tiếng Việt' })).toHaveAttribute('aria-pressed', 'false')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page).toHaveTitle(en.meta.title)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', en.meta.description)
    await expect(page.getByRole('group', { name: en.work.filter })).toBeVisible()
    await expect(page.getByRole('button', { name: en.common.requestProposal })).toBeVisible()
  })

  test('lựa chọn ngôn ngữ được giữ lại sau khi tải lại trang', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'English' }).click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')

    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page).toHaveTitle(en.meta.title)

    await page.getByRole('button', { name: 'Tiếng Việt' }).click()
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('lang', 'vi')
    await expect(page).toHaveTitle(vi.meta.title)
  })
})
