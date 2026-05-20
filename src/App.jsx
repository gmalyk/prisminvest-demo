import { useState } from 'react'
import TopNav from './components/TopNav'
import PortfolioDashboard from './components/demo1/PortfolioDashboard'
import DocumentAnalyzer from './components/demo2/DocumentAnalyzer'
import MeetingPrep from './components/demo3/MeetingPrep'

export default function App() {
  const [apiKey, setApiKey] = useState(import.meta.env.VITE_ANTHROPIC_API_KEY || '')
  const [activeTab, setActiveTab] = useState('portfolio')

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      <TopNav
        apiKey={apiKey}
        onApiKeyChange={setApiKey}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
      <main style={{ paddingTop: '64px' }}>
        {activeTab === 'portfolio' && <PortfolioDashboard apiKey={apiKey} />}
        {activeTab === 'analyzer' && <DocumentAnalyzer apiKey={apiKey} />}
        {activeTab === 'meeting' && <MeetingPrep apiKey={apiKey} />}
      </main>
    </div>
  )
}
