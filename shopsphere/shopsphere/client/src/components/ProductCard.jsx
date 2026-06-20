import { Link } from 'react-router-dom';

export default function ProductCard({ product }) {
  const outOfStock = product.stock === 0;

  return (
    <Link to={`/products/${product._id}`} className="product-card">
      <div className="product-card-image">
        <img src={product.image} alt={product.name} loading="lazy" />
        {outOfStock && <span className="badge badge-out">Out of stock</span>}
      </div>
      <div className="product-card-body">
        <p className="product-card-category">{product.category}</p>
        <h3 className="product-card-name">{product.name}</h3>
        <p className="product-card-price">${product.price.toFixed(2)}</p>
      </div>
    </Link>
  );
}
