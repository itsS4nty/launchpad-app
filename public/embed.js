;(function () {
  var script = document.currentScript
  var id = script.getAttribute('data-id')
  if (!id) return

  var iframe = document.createElement('iframe')
  iframe.src = 'https://app.spotly.so/embed/' + id
//   iframe.src = 'http://localhost:3000/embed/' + id
  iframe.style.cssText =
    'width:100%;border:none;min-height:420px;' +
    'border-radius:16px;display:block;'
  iframe.setAttribute('scrolling', 'no')
  iframe.setAttribute('title', 'Spotly waitlist widget')

  window.addEventListener('message', function (e) {
    if (
      e.data &&
      e.data.type === 'spotly-resize' &&
      e.data.id === id
    ) {
      iframe.style.height = e.data.height + 'px'
    }
  })

  script.parentNode.insertBefore(iframe, script)
})()
