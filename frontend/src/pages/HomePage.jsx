import React from 'react'
import NavBar from '../components/NavBar'
import CategorySection from '../components/CategoriesSection';

const HomePage = () => {

  return (
    <div className="min-h-screen bg-base-200 flex flex-col">
      <NavBar />

      {/* Hero Section */}
      <section className="text-center py-24 px-6">
        <h1 className="text-5xl font-bold mb-4">Lost & Found Portal</h1>

        <p className="text-lg max-w-2xl mx-auto mb-10">
          Helping UCalgary students reconnect with their belongings. 
          Search for lost items or report something you've found.
        </p>

        <div className="flex flex-col md:flex-row gap-4 justify-center">
          <a href="/search" className="btn btn-primary btn-lg">
            🔍 Search Items
          </a>
          <a href="/create" className="btn btn-secondary btn-lg">
            ➕ Report an Item
          </a>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

          {/* Card 1 */}
          <div className="card bg-base-100 shadow-xl p-6 text-center">
            <div className="text-4xl mb-3">⚡</div>
            <h3 className="text-xl font-semibold mb-2">Fast Search</h3>
            <p>Quickly browse through lost or found items with live filtering.</p>
          </div>

          {/* Card 2 */}
          <div className="card bg-base-100 shadow-xl p-6 text-center">
            <div className="text-4xl mb-3">📸</div>
            <h3 className="text-xl font-semibold mb-2">Image Uploads</h3>
            <p>Attach pictures to make it easier to identify your items.</p>
          </div>

          {/* Card 3 */}
          <div className="card bg-base-100 shadow-xl p-6 text-center">
            <div className="text-4xl mb-3">📍</div>
            <h3 className="text-xl font-semibold mb-2">Location Tags</h3>
            <p>Add where you found or lost an item to help others locate it.</p>
          </div>

        </div>
      </section>
          <CategorySection />
    </div>
  );
}

export default HomePage