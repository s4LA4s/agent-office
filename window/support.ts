import { tr } from '../hooks/tongue'
import { make } from './dom'

// How people can thank the author. The bank code is a picture of its own beside this page, support.png, and SPONSORS is the page on GitHub.
// As long as there is neither, nothing in the office asks for anything.
const CODE = 'support.png'
const SPONSORS: string = ''

// ready: called when there is something to show.
export function newSupport(root: HTMLElement, ready: () => void) {
  root.append(make('p', '', tr('Văn phòng này miễn phí. Nếu nó làm bạn vui, bạn có thể mời tác giả một ly trà đá.')))
  if (SPONSORS !== '') {
    const link = Object.assign(make('a', 'wide', tr('Ủng hộ qua GitHub')), { href: SPONSORS, target: '_blank', rel: 'noreferrer' })
    root.append(link)
    ready()
  }
  const [frame, code] = [make('figure'), make('img')]
  const words = tr('Quét bằng app ngân hàng hoặc MoMo')
  code.alt = words
  code.onload = () => {
    frame.append(code, make('figcaption', '', words))
    root.append(frame)
    ready()
  }
  code.src = CODE
}
