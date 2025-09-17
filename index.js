/**
 * Класс для инициализации библиотеки
 * @package SmartPopJs
 * @author Almaz Farkhutdinov <prodvair.almaz@ya.ru>
 * @license CC-BY-4.0
 */

export default class SmartPopJS {
    static targetElement = null
    static popupElement = null
    static containerElement = document.body

    static options = {
        /**
         * auto | autoX | autoY | top | topLeft | topRight |
         * bottom | bottomLeft | bottomRight | left | right
         */
        position: 'auto',
        space: 10,
    }

    static init(target, popup, container = document.body) {
        this.targetElement = target
        this.popupElement = popup
        this.containerElement = container
        this.setStyles(`
            display: none;
            position: absolute;
            z-index: 9999;
            visibility: hidden;
        `)
        return this
    }

    constructor(options = {}) {
        this.constructor.options = { ...this.constructor.options, ...options }
    }

    static getPosition() {}
    static getContainerRect() {
        return this.containerElement === document.body
            ? {
                  top: 0,
                  left: 0,
                  right: window.innerWidth,
                  bottom: window.innerHeight,
                  width: window.innerWidth,
                  height: window.innerHeight,
              }
            : this.containerElement.getBoundingClientRect()
    }
    static setPositionPopup() {
        const targetRect = this.targetElement.getBoundingClientRect()
        const popupRect = this.popupElement.getBoundingClientRect()
        const containerRect = this.getContainerRect()
        const positionCalc = new PositionCalc(targetRect, popupRect, containerRect, this.options)

        let { top, left } = positionCalc?.[this.options.placement]()

        // Финальная проверка, чтобы не выйти за границы окна
        top = Math.max(containerRect.top, Math.min(top, containerRect.bottom - popupRect.height))
        left = Math.max(containerRect.left, Math.min(left, containerRect.right - popupRect.width))

        this.popupElement.style.top = `${top + window.scrollY}px`
        this.popupElement.style.left = `${left + window.scrollX}px`
    }

    static setStyles(style) {
        this.popupElement.style.cssText = style
    }

    open() {
        if (!this.constructor.popupElement) return

        this.constructor.popupElement.style.display = 'block'
        this.constructor.setPositionPopup()
        this.constructor.popupElement.style.visibility = 'visible'
        this.isOpen = true
    }

    close() {
        this.constructor.popupElement.style.display = 'none'
        this.constructor.popupElement.style.visibility = 'hidden'
        this.isOpen = false
    }

    destroy() {
        this.close()
        // this.popupElement.remove()
    }
}

export class PositionCalc {
    options = {}
    targetRect = null
    popupRect = null
    containerRect = null
    constructor(targetRect, popupRect, containerRect, options) {
        this.targetRect = targetRect
        this.popupRect = popupRect
        this.containerRect = containerRect
        this.options = options
    }
    computed() {
        return {
            top: this.targetRect.top >= this.popupRect.height + this.options.offset,
            bottom:
                this.containerRect.bottom - this.targetRect.bottom >=
                this.popupRect.height + this.options.offset,
            left: this.targetRect.left >= this.popupRect.width + this.options.offset,
            right:
                this.containerRect.right - this.targetRect.right >=
                this.popupRect.width + this.options.offset,
        }
    }
    getDirection(directions, fallback = 'bottom') {
        const computed = this.computed()
        for (const direction of directions) {
            if (computed[direction]) return this[direction]()
        }
        return this[fallback]()
    }
    auto() {
        return this.getDirection(['bottom', 'top', 'right', 'left'])
    }
    autoY() {
        return this.getDirection(['bottom', 'top'])
    }
    autoX() {
        return this.getDirection(['right', 'left'], 'right')
    }
    top() {
        return {
            top: this.targetRect.top - this.popupRect.height - this.options.offset,
            left: this.targetRect.left + (this.targetRect.width - this.popupRect.width) / 2,
        }
    }
    topLeft() {
        return {
            top: this.targetRect.top - this.popupRect.height - this.options.offset,
            left: this.targetRect.left,
        }
    }
    topRight() {
        return {
            top: this.targetRect.top - this.popupRect.height - this.options.offset,
            left: this.targetRect.right - this.popupRect.width,
        }
    }
    bottom() {
        return {
            top: this.targetRect.bottom + this.options.offset,
            left: this.targetRect.left + (this.targetRect.width - this.popupRect.width) / 2,
        }
    }
    bottomLeft() {
        return {
            top: this.targetRect.bottom + this.options.offset,
            left: this.targetRect.left,
        }
    }
    bottomRight() {
        return {
            top: this.targetRect.bottom + this.options.offset,
            left: this.targetRect.right - this.popupRect.width,
        }
    }
    left() {
        return {
            top: this.targetRect.top + (this.targetRect.height - this.popupRect.height) / 2,
            left: this.targetRect.left - this.popupRect.width - this.options.offset,
        }
    }
    right() {
        return {
            top: this.targetRect.top + (this.targetRect.height - this.popupRect.height) / 2,
            left: this.targetRect.right + this.options.offset,
        }
    }
}
