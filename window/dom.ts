export const make = <K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') => {
  const node = document.createElement(tag)
  node.className = className
  node.textContent = text

  return node
}
// Says the words that stand in the page itself in another language. say gives the words for a text, or the text itself.
export function reword(say: (text: string) => string) {
  for (const name of ['aria-label', 'placeholder']) for (const node of document.querySelectorAll(`[${name}]`)) node.setAttribute(name, say(node.getAttribute(name)!))
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (texts.nextNode()) {
    const node = texts.currentNode
    const words = node.nodeValue!.trim()
    if (words !== '' && node.parentElement?.tagName !== 'SCRIPT') node.nodeValue = say(words)
  }
}
export const write = (node: HTMLElement, text: string) => {
  if (node.textContent !== text) node.textContent = text
}
