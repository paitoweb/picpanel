if (window.cancelAnimationFrame == null) {
    window.cancelAnimationFrame = function () { };
}
if (window.requestAnimationFrame == null) {
    window.requestAnimationFrame = function () { };
}
if (window.HTMLIFrameElement == null) {
    window.HTMLIFrameElement = class HTMLIFrameElement { };
}
