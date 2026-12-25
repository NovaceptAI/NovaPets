import { STYLES } from '../data/portraits';
import './ProductArt.css';

// A drawing of the item with a pet portrait placed on it, or a real photo when there is one.
function ProductArt({ item }) {
  if (item.photo) {
    return <img className="product-art" src={item.photo} alt={`${item.name} with a pet portrait printed on it`} width="400" height="400" loading="lazy" />;
  }

  const style = STYLES.find((entry) => entry.id === item.style);
  const { left, top, width, round } = item.print;

  return (
    <div className="product-art" role="img" aria-label={`Drawing of a ${item.name.toLowerCase()} with a pet portrait on it`}>
      <img src={`/images/goods/${item.art}.svg`} alt="" width="400" height="400" loading="lazy" />
      <img
        className={round ? 'product-print product-print-round' : 'product-print'}
        src={style.sample || style.image}
        alt=""
        loading="lazy"
        style={{ left: `${left}%`, top: `${top}%`, width: `${width}%` }}
      />
    </div>
  );
}

export default ProductArt;
