const { exec } = require('child_process')

// ytools
const ytools = window.utools || window.ztools
// ytools end

function getBrowserAppName(app) {
  if (app === 'Microsoft Edge.app') {
    return 'Microsoft Edge'
  }
  return 'Google Chrome'
}

ytools.onPluginEnter((action) => {
  console.log('onPluginEnter/action', action)
  const { code, payload } = action
  const browserApp = getBrowserAppName(payload.app)

  if (code === 'chrome-copy-url') {
    const appleScript = `
tell application "${browserApp}"
set activeURL to URL of active tab of front window
return activeURL
end tell
`
    const command = `osascript -e '${appleScript.replace(/'/g, "'\\''")}'`

    exec(command, (error, stdout, stderr) => {
      console.log('exec/get-url', error, stdout, stderr)
      if (error) {
        ytools.showNotification('获取 URL 失败')
        ytools.hideMainWindow()
        ytools.outPlugin()
        return
      }

      const url = stdout.trim()
      if (url) {
        ytools.copyText(url)
      } else {
        ytools.showNotification('无法获取页面链接')
      }

      ytools.outPlugin()
      ytools.hideMainWindow()
    })
  }
  else if (code === 'chrome-copy-title-url') {
    const appleScript = `
tell application "${browserApp}"
set activeTitle to title of active tab of front window
set activeURL to URL of active tab of front window
return activeTitle & "\n" & activeURL
end tell
`
    const command = `osascript -e '${appleScript.replace(/'/g, "'\\''")}'`

    exec(command, (error, stdout, stderr) => {
      console.log('exec/get-title-url', error, stdout, stderr)
      if (error) {
        ytools.showNotification('获取标题和链接失败')
        ytools.hideMainWindow()
        ytools.outPlugin()
        return
      }

      const result = stdout.trim()
      if (result) {
        ytools.copyText(result)
      } else {
        ytools.showNotification('无法获取页面标题和链接')
      }

      ytools.outPlugin()
      ytools.hideMainWindow()
    })
  }
})
