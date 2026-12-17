import { expect, test } from '@playwright/test'
import { locale, projects } from './content.ts'

const vi = locale('vi')

test.describe('Lọc danh sách dự án theo danh mục', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/#work')
  })

  test('mặc định hiển thị toàn bộ dự án', async ({ page }) => {
    const filter = page.getByRole('group', { name: vi.work.filter })
    await expect(filter.getByRole('button', { name: vi.work.categories.all })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('#work article')).toHaveCount(projects.length)
  })

  for (const category of [...new Set(projects.map((p) => p.category))]) {
    test(`danh mục "${category}" chỉ hiển thị dự án thuộc danh mục đó`, async ({ page }) => {
      const filter = page.getByRole('group', { name: vi.work.filter })
      await filter.getByRole('button', { name: vi.work.categories[category], exact: true }).click()

      const expected = projects.filter((p) => p.category === category)
      const cards = page.locator('#work article')
      await expect(filter.getByRole('button', { name: vi.work.categories[category], exact: true })).toHaveAttribute('aria-pressed', 'true')
      await expect(filter.getByRole('button', { name: vi.work.categories.all })).toHaveAttribute('aria-pressed', 'false')
      await expect(cards).toHaveCount(expected.length)
      for (const p of expected) {
        await expect(cards.getByRole('heading', { name: p.name })).toBeVisible()
      }

      // Back to "all" restores the full list
      await filter.getByRole('button', { name: vi.work.categories.all }).click()
      await expect(cards).toHaveCount(projects.length)
    })
  }

  test('mỗi dự án liên kết tới website của khách hàng trong tab mới', async ({ page }) => {
    const links = page.locator('#work article a')
    await expect(links).toHaveCount(projects.length)
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('href', /^https:\/\//)
      await expect(link).toHaveAttribute('target', '_blank')
    }
  })
})
