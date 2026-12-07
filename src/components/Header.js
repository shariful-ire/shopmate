export default function Header({ cartCount, onCartClick }) {
  return (
    <header className="header">
      <div className="topbar">Free delivery over ৳2,500 · Demo checkout does not charge a card</div>
      <div className="container header-inner">
        <a className="brand" href="#top">
          <span className="brand-mark">S</span>
          <span className="brand-name">ShopMate</span>
        </a>
        <nav className="nav">
          <a href="#shop">Shop</a>
          <a href="#studio">How it works</a>
        </nav>
        <button type="button" className="cart-button" onClick={onCartClick} aria-label={'Open bag, ' + cartCount + ' items'}>
          Bag
          <span className="cart-badge">{cartCount}</span>
        </button>
      </div>
    </header>
  );
}
