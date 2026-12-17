import { expect, test } from '@playwright/test'
import { locale, navTargets } from './content.ts'

const vi = locale('vi')

test.describe('Điều hướng theo anchor', () => {
  test('menu chính đưa người dùng tới đúng section', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Menu chính chỉ hiển thị trên desktop; mobile dùng drawer (mobile-menu.spec.ts)')
    await page.goto('/')

    const primaryNav = page.getByRole('navigation', { name: vi.header.primary })
    await expect(primaryNav).toBeVisible()

    for (const { key, hash } of navTargets) {
      await primaryNav.getByRole('link', { name: vi.nav[key], exact: true }).click()
      await expect(page).toHaveURL(new RegExp(`${hash}$`))
      await expect(page.locator(hash)).toBeInViewport()
    }
  })

  test('nút gọi hành động dẫn tới form liên hệ', async ({ page }) => {
    await page.goto('/')
    await page.locator('main a[href="#contact"]').first().click()
    await expect(page).toHaveURL(/#contact$/)
    await expect(page.locator('#contact')).toBeInViewport()
  })

  test('skip link xuất hiện khi dùng bàn phím và nhảy tới nội dung chính', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Điều hướng bằng bàn phím chỉ áp dụng trên desktop')
    await page.goto('/')

    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: vi.common.skip })
    await expect(skip).toBeFocused()
    await expect(skip).toBeVisible()

    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#main$/)
  })
})
