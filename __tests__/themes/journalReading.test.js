import { fireEvent, render, screen } from '@testing-library/react'
import ArticleBody from '@/themes/journal/ArticleBody'

jest.mock(
  '@/components/NotionPage',
  () =>
    function Article() {
      return (
        <div>
          <span data-latex='x^2'>
            <span>平方</span>
          </span>
          <div data-latex='y = 3'>等式</div>
        </div>
      )
    }
)

const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
const writeText = jest.fn()
beforeEach(() => {
  writeText.mockReset()
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText }
  })
})
afterEach(() => {
  if (original) Object.defineProperty(navigator, 'clipboard', original)
  else delete navigator.clipboard
})

it('copies the source of an inline or displayed formula by click and keyboard', async () => {
  render(<ArticleBody post={{ id: 'one' }} />)
  fireEvent.click(screen.getByText('平方'))
  expect(await screen.findByText('已复制 LaTeX')).toBeVisible()
  expect(writeText).toHaveBeenCalledWith('x^2')
  const display = screen.getByRole('button', { name: '复制 LaTeX y = 3' })
  expect(display).toHaveAttribute('tabindex', '0')
  fireEvent.keyDown(display, { key: 'Tab' })
  fireEvent.keyDown(display, { key: 'Enter' })
  expect(writeText).toHaveBeenCalledTimes(2)
  expect(writeText).toHaveBeenLastCalledWith('y = 3')
})

it('informs readers when clipboard permission is denied', async () => {
  writeText.mockRejectedValueOnce(new Error('denied'))
  render(<ArticleBody post={{ id: 'one' }} />)
  fireEvent.keyDown(screen.getByText('等式'), { key: ' ' })
  expect(await screen.findByText(/复制失败/)).toBeVisible()
})
