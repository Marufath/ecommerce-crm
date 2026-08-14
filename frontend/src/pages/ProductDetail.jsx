import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get(`/products/${id}`).then((res) => setProduct(res.data));
  }, [id]);

  if (!product) return <div className="page">Loading...</div>;

  async function handleAdd() {
    if (!user) {
      navigate('/login');
      return;
    }
    await addToCart(product.id, quantity);
    setMessage('Added to cart!');
    setTimeout(() => setMessage(''), 1500);
  }

  return (
    <div className="page product-detail">
      <img src={product.image_url} alt={product.name} className="detail-image detail-image-animate" />
      <div className="detail-info detail-info-animate">
        <h1>{product.name}</h1>
        <p className="category-tag">{product.category}</p>
        <p className="price-large">${Number(product.price).toFixed(2)}</p>
        <p>{product.description}</p>
        <p className={product.stock > 0 ? 'in-stock' : 'out-stock'}>
          {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
        </p>

        {message && <div className="alert-success">{message}</div>}

        {product.stock > 0 && (
          <div className="add-to-cart-row">
            <input
              type="number"
              min={1}
              max={product.stock}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Math.min(product.stock, Number(e.target.value))))}
            />
            <button className="btn-primary" onClick={handleAdd}>
              Add to cart
            </button>
          </div>
        )}
      </div>
    </div>
  );
}