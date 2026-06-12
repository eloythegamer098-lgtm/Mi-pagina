import { Link, useNavigate } from "react-router-dom";
import { useContext, useState, useEffect } from "react";
import { ContextCart } from "../services/ContextCart.jsx";
import "../styles/Products.css";

export const Productos = () => {
    const [buscar, setBuscar] = useState("");
    const [productos, setProductos] = useState([]);
    const [categoriaActiva, setCategoriaActiva] = useState("TODOS");
    const [isLoading, setIsLoading] = useState(true);
    const {agregarAlCarrito} = useContext(ContextCart);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProductos = async () => {
            try {
                const response = await fetch(`${import.meta.env.VITE_PUBLIC_URL}/productos`);
                const data = await response.json();
                setProductos(data.productos);
                setIsLoading(false);
            } catch (error) {
                console.error("Error fetching productos:", error);
                setIsLoading(false);
            }
        };
        fetchProductos();
    }, []);

    // Get unique categories
    const categorias = ["TODOS", ...new Set(productos.map(p => p.categoria))];

    const productosFiltrados = productos.filter((prod) => {
        const matchBusqueda = prod.nombre.toLowerCase().includes(buscar.toLowerCase());
        const matchCategoria = categoriaActiva === "TODOS" || prod.categoria === categoriaActiva;
        return matchBusqueda && matchCategoria;
    });

    return (
        <div className="store-container">
            <header className="store-header">
                <div className="header-content">
                    <h1 className="store-title">CATÁLOGO <span className="text-gradient-primary">DIGITAL</span></h1>
                    <p className="store-subtitle">Explora nuestra colección de juegos, pases y tarjetas de regalo.</p>
                </div>
                
                <div className="search-bar glass-panel">
                    <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="11" cy="11" r="8"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                    <input
                        type="text"
                        placeholder="Buscar juegos, tarjetas, códigos..."
                        value={buscar}
                        onChange={(e) => setBuscar(e.target.value)}
                        className="search-input"
                    />
                    <div className="search-glow"></div>
                </div>
            </header>

            <div className="store-layout">
                {/* Sidebar Categories */}
                <aside className="store-sidebar">
                    <div className="glass-panel filters-panel">
                        <h3>PLATAFORMAS</h3>
                        <div className="category-list">
                            {categorias.map(cat => (
                                <button 
                                    key={cat}
                                    className={`category-btn ${categoriaActiva === cat ? 'active' : ''}`}
                                    onClick={() => setCategoriaActiva(cat)}
                                >
                                    <span className="cat-name">{cat}</span>
                                    {categoriaActiva === cat && <span className="cat-indicator"></span>}
                                </button>
                            ))}
                        </div>
                    </div>
                </aside>

                {/* Products Grid */}
                <main className="products-main">
                    {isLoading ? (
                        <div className="loading-state">
                            <div className="cyber-spinner"></div>
                            <p>Sincronizando inventario...</p>
                        </div>
                    ) : productosFiltrados.length === 0 ? (
                        <div className="empty-state glass-panel">
                            <div className="empty-icon">!</div>
                            <h3>NO SE ENCONTRARON DATOS</h3>
                            <p>No hay productos que coincidan con tu búsqueda.</p>
                        </div>
                    ) : (
                        <div className="gaming-grid">
                            {productosFiltrados.map((prod) => (
                                <div key={prod.id} className="gaming-card glass-panel">
                                    <div className="card-image-box">
                                        <div className="platform-tag">{prod.categoria}</div>
                                        <div className="abstract-cover">
                                            <div className="cover-icon">🎮</div>
                                        </div>
                                        <button
                                            className={`quick-add-btn ${prod.stock === 0 ? 'disabled' : ''}`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if(prod.stock > 0) agregarAlCarrito(prod);
                                            }}
                                            disabled={prod.stock === 0}
                                        >
                                            {prod.stock === 0 ? 'AGOTADO' : 'AGREGAR AL CARRITO'}
                                        </button>
                                    </div>
                                    
                                    <div className="card-info">
                                        <h3 className="prod-title" title={prod.nombre}>{prod.nombre}</h3>
                                        <div className="prod-meta">
                                            <span className="prod-price">${parseFloat(prod.precio).toFixed(2)}</span>
                                            <span className={`prod-stock ${prod.stock === 0 ? 'out' : ''}`}>
                                                {prod.stock === 0 ? 'Sin stock' : `Stock: ${prod.stock}`}
                                            </span>
                                        </div>
                                        <Link to={`/productos/${prod.id}`} className="details-link">
                                            Ver Detalles »
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};
