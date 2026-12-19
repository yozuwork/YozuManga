export async function getWorkPreview(value, signal) {
  const url = new URL(value)
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password ||
      !url.hostname.includes('.') || /(?:\.local|\.localhost|\.\d+)$/.test(url.hostname)) {
    throw new Error('請使用公開網頁連結')
  }
  url.hash = ''
  if (/\.(png|jpe?g|gif|webp|avif)$/i.test(url.pathname)) {
    return { coverUrl: url.href }
  }
  const response = await fetch('https://api.microlink.io/?url=' + encodeURIComponent(url.href), {
    signal, referrerPolicy: 'no-referrer',
  })
  if (!response.ok) throw new Error('無法取得預覽')
  const { data } = await response.json()
  const title = data?.title?.trim()
  const image = data?.image?.url
  return { title, coverUrl: /^https?:\/\//i.test(image) ? image : '' }
}
