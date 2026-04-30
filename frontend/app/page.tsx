import ThreeBackground from '@/components/ThreeBackground'
import Dashboard from '@/components/Dashboard'

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-x-hidden">
      <ThreeBackground />
      <div className="relative z-10 pt-10">
        <Dashboard />
      </div>
    </main>
  )
}
