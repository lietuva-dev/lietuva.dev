// Registry cards open their install dialog; #mcp/<name> opens one on load. Copy buttons copy.
function dialogFor(name: string): HTMLDialogElement | null {
  return document.querySelector<HTMLDialogElement>(`#install-${CSS.escape(name)}`)
}

function open(name: string) {
  const dialog = dialogFor(name)
  if (!dialog) return
  dialog.showModal()
  history.replaceState(null, '', `#mcp/${name}`)
}

function wireDialog(dialog: HTMLDialogElement) {
  dialog.addEventListener('click', (e) => {
    // A click on the backdrop lands on the dialog itself.
    if (e.target === dialog || (e.target as Element).closest('[data-close]')) dialog.close()
  })
  dialog.addEventListener('close', () => {
    if (location.hash.startsWith('#mcp/')) history.replaceState(null, '', location.pathname)
  })
}

async function copy(button: HTMLButtonElement) {
  const label = button.textContent
  try {
    await navigator.clipboard.writeText(button.dataset.copy ?? '')
    button.textContent = button.dataset.copied ?? 'Copied'
  } catch {
    button.textContent = button.dataset.press ?? 'Press ⌘C'
  }
  setTimeout(() => {
    button.textContent = label
  }, 1300)
}

export function wireInstall() {
  for (const card of document.querySelectorAll<HTMLAnchorElement>('[data-install]')) {
    card.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
      e.preventDefault()
      open(card.dataset.install ?? '')
    })
  }
  for (const dialog of document.querySelectorAll<HTMLDialogElement>('dialog')) wireDialog(dialog)
  wireCopy()
  const hash = location.hash.match(/^#mcp\/([\w-]+)$/)
  if (hash) open(hash[1])
}

export function wireCopy() {
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
    button.addEventListener('click', () => copy(button))
  }
}
