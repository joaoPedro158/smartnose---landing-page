import { useEffect, useRef } from 'react'

interface FocusReturnRef {
  current: HTMLElement | null
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

export function useFocusTrap(isOpen: boolean, returnFocusRef: FocusReturnRef) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return

    const container = containerRef.current
    if (!container) return

    const previouslyFocused = returnFocusRef.current
      ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null)

    const getFocusableElements = () => Array.from(
      container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
    ).filter((element) => (
      element.getClientRects().length > 0
      && !element.closest('[inert], [aria-hidden="true"]')
    ))

    const focusableElements = getFocusableElements()
    const initialFocusElement = focusableElements[0] ?? container
    initialFocusElement.focus()

    const handleTabKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return

      const currentFocusableElements = getFocusableElements()
      if (currentFocusableElements.length === 0) {
        event.preventDefault()
        container.focus()
        return
      }

      const firstElement = currentFocusableElements[0]
      const lastElement = currentFocusableElements[currentFocusableElements.length - 1]
      const activeElement = document.activeElement

      if (event.shiftKey && (activeElement === firstElement || !container.contains(activeElement))) {
        event.preventDefault()
        lastElement.focus()
      } else if (!event.shiftKey && (activeElement === lastElement || !container.contains(activeElement))) {
        event.preventDefault()
        firstElement.focus()
      }
    }

    document.addEventListener('keydown', handleTabKeyDown)
    return () => {
      document.removeEventListener('keydown', handleTabKeyDown)
      if (previouslyFocused?.isConnected) previouslyFocused.focus()
      returnFocusRef.current = null
    }
  }, [isOpen, returnFocusRef])

  return containerRef
}
