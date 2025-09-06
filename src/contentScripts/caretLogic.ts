import type { Ref } from 'vue'
import * as CONST from './constant'

export interface CaretPosition {
  x: number
  y: number
}

export interface CaretState {
  isVisible: Ref<boolean>
  position: Ref<CaretPosition>
}

export interface CaretOptions {
  offsetX?: number
  offsetY?: number
}

export class CaretLogic {
  private mirrorDiv: HTMLElement | null = null
  private state: CaretState
  private options: CaretOptions

  constructor(state: CaretState, options: CaretOptions = {}) {
    this.state = state
    this.options = {
      offsetX: CONST.DEFAULT_OFFSET_X,
      offsetY: CONST.DEFAULT_OFFSET_Y,
      ...options,
    }
  }

  // Main caret tracking logic
  isEditableElement(element: Element): boolean {
    const tagName = element.tagName.toLowerCase()
    return (
      tagName === 'input'
      || tagName === 'textarea'
      || element.getAttribute('contenteditable') === 'true'
      || element.getAttribute('contenteditable') === ''
    )
  }

  getInputCaretPosition(element: HTMLInputElement | HTMLTextAreaElement): CaretPosition | null {
    const { selectionStart } = element
    if (selectionStart === null)
      return null

    // Create mirror div for measuring text
    if (!this.mirrorDiv) {
      this.mirrorDiv = document.createElement('div')
      this.mirrorDiv.style.cssText = CONST.mirrorDivStyle
      document.body.appendChild(this.mirrorDiv)
    }

    // Copy styles from input to mirror div
    const computedStyle = window.getComputedStyle(element)

    CONST.properties.forEach((prop) => {
      (this.mirrorDiv!.style as any)[prop] = (computedStyle as any)[prop]
    })

    // Get text up to caret position
    const textBeforeCaret = element.value.substring(0, selectionStart)
    this.mirrorDiv.textContent = textBeforeCaret

    // Add marker element at caret position
    const marker = document.createElement('span')
    marker.textContent = CONST.ZERO_WIDTH_SPACE
    this.mirrorDiv.appendChild(marker)

    // Get marker position relative to mirror div
    const markerRect = marker.getBoundingClientRect()
    const elementRect = element.getBoundingClientRect()

    return {
      x: elementRect.left + (markerRect.left - this.mirrorDiv.getBoundingClientRect().left),
      y: elementRect.top + (markerRect.top - this.mirrorDiv.getBoundingClientRect().top),
    }
  }

  getContentEditableCaretPosition(): CaretPosition | null {
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0)
      return null

    const range = selection.getRangeAt(0)
    const rects = range.getClientRects()

    if (rects.length > 0) {
      const rect = rects[0]
      return {
        x: rect.left,
        y: rect.top + rect.height,
      }
    }

    // Fallback: collapse range and get position
    const collapsedRange = range.cloneRange()
    collapsedRange.collapse(true)
    const clientRects = collapsedRange.getClientRects()

    if (clientRects.length > 0) {
      const rect = clientRects[0]
      return {
        x: rect.left,
        y: rect.top + rect.height,
      }
    }

    return null
  }

  updateCaretPosition(element: Element): void {
    let pos: CaretPosition | null = null

    if (element.tagName.toLowerCase() === 'input' || element.tagName.toLowerCase() === 'textarea') {
      pos = this.getInputCaretPosition(element as HTMLInputElement | HTMLTextAreaElement)
    }
    else if (element.getAttribute('contenteditable')) {
      pos = this.getContentEditableCaretPosition()
    }

    if (pos) {
      // Apply configurable offsets
      this.state.position.value = {
        x: pos.x + (this.options.offsetX!),
        y: pos.y + (this.options.offsetY!),
      }
      this.state.isVisible.value = true
    }
    else {
      this.state.isVisible.value = false
    }
  }

  // Event handlers (using arrow functions to bind 'this' context)
  handleInputEvent = (event: Event): void => {
    const target = event.target as Element
    if (this.isEditableElement(target)) {
      this.updateCaretPosition(target)
    }
  }

  handleClickEvent = (event: Event): void => {
    const target = event.target as Element
    const shouldUpdate = this.isEditableElement(target)
    if (shouldUpdate) {
      setTimeout(() => this.updateCaretPosition(target), 10)
    }
    else {
      this.state.isVisible.value = false
    }
  }

  handleKeyEvent = (event: KeyboardEvent): void => {
    const target = event.target as Element
    if (this.isEditableElement(target)) {
      this.updateCaretPosition(target)
    }
  }

  handleSelectionChange = (): void => {
    const activeElement = document.activeElement
    if (activeElement && this.isEditableElement(activeElement)) {
      this.updateCaretPosition(activeElement)
    }
  }

  // Lifecycle methods
  init(): void {
    document.addEventListener('input', this.handleInputEvent, true)
    document.addEventListener('click', this.handleClickEvent, true)
    document.addEventListener('keyup', this.handleKeyEvent, true)
    document.addEventListener('selectionchange', this.handleSelectionChange, true)
  }

  destroy(): void {
    // Remove event listeners
    document.removeEventListener('input', this.handleInputEvent, true)
    document.removeEventListener('click', this.handleClickEvent, true)
    document.removeEventListener('keyup', this.handleKeyEvent, true)
    document.removeEventListener('selectionchange', this.handleSelectionChange, true)

    // Cleanup mirror div
    if (this.mirrorDiv?.parentNode) {
      this.mirrorDiv.parentNode.removeChild(this.mirrorDiv)
    }
    this.mirrorDiv = null
  }
}

// Convenience factory function
export function createCaretTracker(state: CaretState, options?: CaretOptions): CaretLogic {
  return new CaretLogic(state, options)
}
