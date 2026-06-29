import { useEffect, useState } from 'react'
import axios from 'axios'
import './App.css'

const initialForm = {
  name: '',
  description: '',
  price: '',
  stock: 1,
}

function App() {
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(initialForm)
  const [image, setImage] = useState(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const fetchProducts = async () => {
    try {
      const response = await axios.get('/api/products/')
      setProducts(response.data)
    } catch (error) {
      console.error(error)
      setMessage('Unable to load products right now.')
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')

    const payload = new FormData()
    payload.append('name', form.name)
    payload.append('description', form.description)
    payload.append('price', form.price)
    payload.append('stock', form.stock)
    if (image) {
      payload.append('image', image)
    }

    try {
      await axios.post('/api/products/', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setForm(initialForm)
      setImage(null)
      setMessage('Product saved successfully!')
      await fetchProducts()
    } catch (error) {
      console.error(error)
      setMessage('Please fill in every required field and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app-shell">
      <header className="hero-card">
        <div>
          <p className="eyebrow">Modern storefront</p>
          <h1>Build your online shop with image-ready products.</h1>
          <p className="hero-copy">
            Upload products from this form and keep product images in the Django media folder.
          </p>
        </div>
      </header>

      <section className="content-grid">
        <form className="panel" onSubmit={handleSubmit}>
          <h2>Add a product</h2>
          <label>
            Name
            <input name="name" value={form.name} onChange={handleChange} required />
          </label>
          <label>
            Description
            <textarea name="description" value={form.description} onChange={handleChange} rows="4" required />
          </label>
          <label>
            Price
            <input name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} required />
          </label>
          <label>
            Stock
            <input name="stock" type="number" min="0" value={form.stock} onChange={handleChange} required />
          </label>
          <label>
            Image
            <input type="file" accept="image/*" onChange={(event) => setImage(event.target.files[0])} />
          </label>
          <button type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save product'}
          </button>
          {message ? <p className="message">{message}</p> : null}
        </form>

        <section className="panel products-panel">
          <div className="panel-header">
            <h2>Featured products</h2>
            <span>{products.length} listed</span>
          </div>
          <div className="product-list">
            {products.map((product) => (
              <article key={product.id} className="product-card">
                <img
                  src={product.image || 'https://via.placeholder.com/600x400?text=No+Image'}
                  alt={product.name}
                />
                <div className="product-card-body">
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                  <div className="product-meta">
                    <strong>${Number(product.price).toFixed(2)}</strong>
                    <span>Stock: {product.stock}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </section>
    </div>
  )
}

export default App
