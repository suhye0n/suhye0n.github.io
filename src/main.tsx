import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App from '@/App'
import { loadSite } from '@/data/site'
import { printConsoleGreeting } from '@/lib/console'
import '@/styles/index.css'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('#root 엘리먼트를 찾을 수 없습니다.')
}

printConsoleGreeting()

// 홈 화면 설치(PWA)용 서비스 워커. 개발 서버에서는 등록하지 않는다(옛 사본이 남아 헷갈린다).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js')
  })
}

// 관리 앱에서 저장한 최신 내용을 먼저 받는다(최대 2.5초). 실패하면 묶여 있는 예비본으로 그린다.
void loadSite().finally(() => {
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
