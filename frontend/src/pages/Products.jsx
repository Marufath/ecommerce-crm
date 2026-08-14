import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Products() {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/products/categories').then((res) => setCategories(res.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = { search, category, sort, page, limit: 8 };
    api
      .get('/products', { params })
      .then((res) => {
        setProducts(res.data.products);
        setTotalPages(res.data.totalPages || 1);
      })
      .finally(() => setLoading(false));
  }, [search, category, sort, page]);

  async function handleAdd(productId) {
    if (!user) {
      setMessage('Please log in to add items to your cart.');
      return;
    }
    await addToCart(productId, 1);
    setMessage('Added to cart!');
    setTimeout(() => setMessage(''), 1500);
  }

  return (
    <div className="page">
      <h1>Shop our products</h1>

      <div className="filters">
        <input
          placeholder="Search products..."
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
        />
        <select
          value={category}
          onChange={(e) => {
            setPage(1);
            setCategory(e.target.value);
          }}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="">Sort: newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="name_asc">Name: A-Z</option>
        </select>
      </div>

      {message && <div className="alert-success">{message}</div>}

      {loading ? (
        <p>Loading products...</p>
      ) : products.length === 0 ? (
        <p>No products match your search.</p>
      ) : (
        <div className="product-grid">
          {products.map((p, idx) => (
            <div key={p.id} className="product-card product-card-animate" style={{ '--i': idx }}>
              <Link to={`/products/${p.id}`}>
                <img src={p.image_url} alt={p.name} />
                <h3>{p.name}</h3>
              </Link>
              <p className="price">${Number(p.price).toFixed(2)}</p>
              <p className={p.stock > 0 ? 'in-stock' : 'out-stock'}>
                {p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}
              </p>
              <button className="btn-primary-sm" disabled={p.stock === 0} onClick={() => handleAdd(p.id)}>
                Add to cart
              </button>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Prev
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </button>
        </div>
      )}
    </div>
  );
}