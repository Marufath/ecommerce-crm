import React, { useEffect, useState } from 'react';
import api from '../../api/axios';

const EMPTY_FORM = { name: '', description: '', price: '', stock: '', category: '', image_url: '' };

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  function load() {
    setLoading(true);
    api
      .get('/products', { params: { limit: 100 } })
      .then((res) => setProducts(res.data.products))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value });
  }

  function startEdit(p) {
    setEditingId(p.id);
    setForm({
      name: p.name,
      description: p.description || '',
      price: p.price,
      stock: p.stock,
      category: p.category,
      image_url: p.image_url || '',
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      const payload = { ...form, price: Number(form.price), stock: Number(form.stock) };
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
      } else {
        await api.post('/products', payload);
      }
      cancelEdit();
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save product.');
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this product? This cannot be undone.')) return;
    try {
      await api.delete(`/products/${id}`);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete product.');
    }
  }

  return (
    <div>
      <h1>Inventory Control</h1>

      <div className="panel">
        <h3>{editingId ? `Editing product #${editingId}` : 'Add a new product'}</h3>
        {error && <div className="alert-error">{error}</div>}
        <form className="inventory-form" onSubmit={handleSubmit}>
          <input placeholder="Name" required value={form.name} onChange={update('name')} />
          <input placeholder="Category" required value={form.category} onChange={update('category')} />
          <input
            placeholder="Price"
            type="number"
            step="0.01"
            min="0"
            required
            value={form.price}
            onChange={update('price')}
          />
          <input
            placeholder="Stock"
            type="number"
            min="0"
            required
            value={form.stock}
            onChange={update('stock')}
          />
          <input placeholder="Image URL" value={form.image_url} onChange={update('image_url')} />
          <textarea placeholder="Description" value={form.description} onChange={update('description')} />
          <div className="form-actions">
            <button className="btn-primary" type="submit">
              {editingId ? 'Save changes' : 'Add product'}
            </button>
            {editingId && (
              <button type="button" className="btn-link" onClick={cancelEdit}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="panel">
        <h3>Catalog ({products.length})</h3>
        {loading ? (
          <p>Loading...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.category}</td>
                  <td>${Number(p.price).toFixed(2)}</td>
                  <td className={p.stock <= 10 ? 'low-stock' : ''}>{p.stock}</td>
                  <td>
                    <button className="btn-link" onClick={() => startEdit(p)}>
                      Edit
                    </button>{' '}
                    <button className="btn-link danger" onClick={() => handleDelete(p.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
