import { expect, test } from '@playwright/test'
import { locale, navTargets } from './content.ts'

const vi = locale('vi')

test.describe('Menu drawer trên di động', () => {
  test.beforeEach(async ({ isMobile }) => {
    test.skip(!isMobile, 'Drawer chỉ dùng trên màn hình nhỏ')
  })

  test('ẩn menu desktop và hiện nút mở menu', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('navigation', { name: vi.header.primary })).toBeHidden()
    await expect(page.getByRole('button', { name: vi.header.openMenu })).toBeVisible()
  })

  test('mở drawer, chọn một mục thì drawer đóng và trang cuộn tới section', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: vi.header.openMenu }).click()

    const drawer = page.getByRole('dialog')
    await expect(drawer).toBeVisible()
    const mobileNav = drawer.getByRole('navigation', { name: vi.header.mobile })
    for (const { key } of navTargets) {
      await expect(mobileNav.getByRole('link', { name: vi.nav[key], exact: true })).toBeVisible()
    }

    await mobileNav.getByRole('link', { name: vi.nav.work, exact: true }).click()
    await expect(drawer).toBeHidden()
    await expect(page).toHaveURL(/#work$/)
    await expect(page.locator('#work')).toBeInViewport()
  })

  test('đóng drawer bằng phím Escape', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: vi.header.openMenu }).click()
    const drawer = page.getByRole('dialog')
    await expect(drawer).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(drawer).toBeHidden()
  })
})
