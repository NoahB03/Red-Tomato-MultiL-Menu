import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

export default function QrCode({ url }) {
  const [dataUrl, setDataUrl] = useState(null)

  useEffect(() => {
    if (!url) {
      setDataUrl(null)
      return
    }
    QRCode.toDataURL(url, { width: 220, margin: 1, color: { dark: '#23211d', light: '#ffffff' } })
      .then(setDataUrl)
      .catch(() => setDataUrl(null))
  }, [url])

  if (!dataUrl) return null

  return (
    <div className="flex justify-center my-3.5">
      <img src={dataUrl} alt="Menu QR code" className="rounded-lg" />
    </div>
  )
}
