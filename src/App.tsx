import { Routes, Route, Link } from 'react-router-dom'
import { ProductList } from './features/products/ProductList'
import { ProductDetails } from './features/products/ProductDetails'
import './styles/components.css'

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <nav className="app-nav">
        </nav>
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<ProductList />} />
          <Route path="/products/:id" element={<ProductDetails />} />
        </Routes>
      </main>
    </div>
  )
}
