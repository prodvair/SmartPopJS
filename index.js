export class SmartPop {
    static parentElement = null
    static popupElement = null
    static windowElement = document.body

    constructor(parent, popup, window = document.body) {
        this.parentElement = parent
        this.popupElement = popup
        this.windowElement = window
    }
}
