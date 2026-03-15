;(function () {
  const script = document.currentScript
  if (!script) return

  const id = script.getAttribute('data-id')
  if (!id) return

  const iframe = document.createElement('iframe')
  iframe.src = `https://app.spotly.so/embed/${id}`
  iframe.style.cssText =
    'width:100%;border:none;min-height:420px;' +
    'border-radius:16px;display:block;'
  iframe.setAttribute('scrolling', 'no')
  iframe.setAttribute('title', 'Spotly waitlist widget')

  window.addEventListener('message', (event) => {
    if (event.data?.type === 'spotly-resize' && event.data?.id === id) {
      iframe.style.height = `${event.data.height}px`
    }
  })

  script.parentNode?.insertBefore(iframe, script)
})()
