import { ProjectList } from '../components/landing/ProjectList';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">Magic Movie Lab</h1>
            </div>
          </div>
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto">
        <ProjectList />
      </main>
    </div>
  );
}