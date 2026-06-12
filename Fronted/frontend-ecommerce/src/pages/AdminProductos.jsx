import { useState, useEffect } from "react";
import "../styles/Admin.css"; // Shared Admin CSS

export const AdminProductos = () => {
    const [productos, setProductos] = useState([]);
    const [categorias, setCategoria] = useState([]);
    const [mensaje, setMensaje] = useState({ text: "", type: "" });
    const [isLoading, setIsLoading] = useState(true);

    const [form, setForm] = useState({
        categoria_id : "",
        nombre: "",
        descripcion: "",
        precio: "",
        stock: ""
    });
    
    const [editandoId, setEditandoId] = useState(null);

    useEffect(() => {
        listarProductos();
        obtenerCategorias();
    }, []);

    const listarProductos = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`${import.meta.env.VITE_PUBLIC_URL}/productos`);
            const data = await response.json();
            setProductos(data.productos);
        } catch (error) {
            console.error("Error fetching productos:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const obtenerCategorias = async () => {
        try {
            const res = await fetch(`${import.meta.env.VITE_PUBLIC_URL}/categorias/obtenerCategorias`);
            const data = await res.json();
            if (res.ok) {
                setCategoria(data.categorias);
            }
        } catch (error) {
            console.log("Error en el servidor", error);
        }
    };

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMensaje({ text: "", type: "" });

        const metodo = editandoId ? "PUT" : "POST";
        const url = editandoId
            ? `${import.meta.env.VITE_PUBLIC_URL}/productos/${editandoId}`
            : `${import.meta.env.VITE_PUBLIC_URL}/productos/`;
        
        const token = localStorage.getItem("token");

        try {
            const res = await fetch(url, {
                method: metodo,
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(form)
            });
            const data = await res.json();

            if (res.ok) {
                setMensaje({ text: `Producto ${editandoId ? 'actualizado' : 'registrado'} en la base de datos.`, type: "success" });
                setForm({ categoria_id: "", nombre: "", descripcion: "", precio: "", stock: "" });
                setEditandoId(null);
                listarProductos();
            } else {
                setMensaje({ text: data.error || "Error de validación", type: "error" });
            }
        } catch (error) {
            setMensaje({ text: "Error de conexión con el servidor.", type: "error" });
        }
    };

    const handleEditar = (prod) => {
        setEditandoId(prod.id);
        const CategoriaEncontrada = categorias.find(c => c.nombre === prod.categoria);

        setForm({
            categoria_id: CategoriaEncontrada ? CategoriaEncontrada.id : "",
            nombre: prod.nombre,
            descripcion: prod.descripcion,
            precio: prod.precio,
            stock: prod.stock
        });
        window.scrollTo(0, 0); // Scroll top for editing
    };

    const handleEliminar = async (id) => {
        if(!window.confirm("¿CONFIRMAR ELIMINACIÓN DE PRODUCTO? ESTA ACCIÓN ES IRREVERSIBLE.")) return;

        try {
             const res = await fetch(`${import.meta.env.VITE_PUBLIC_URL}/productos/${id}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${localStorage.getItem("token")}`
                }
             });
            
             if(res.ok){
                setMensaje({ text: "Producto eliminado del sistema.", type: "success" });
                listarProductos();
             } else {
                const data = await res.json();
                setMensaje({ text: data.error || "Error al eliminar", type: "error" });
             }
        } catch(error) {
            setMensaje({ text: "Error de conexión.", type: "error" });
        }
    };

    return (
        <div className="admin-container">
            <header className="admin-header">
                <h1 className="admin-title">CONTROL DE <span className="text-gradient-primary">INVENTARIO</span></h1>
                <p>Gestión avanzada de juegos y códigos digitales.</p>
            </header>

            {mensaje.text && (
                <div className={`admin-alert glass-panel ${mensaje.type}`}>
                    {mensaje.text}
                </div>
            )}

            <div className="admin-layout">
                {/* Form Section */}
                <div className="admin-form-section glass-panel">
                    <h3>{editandoId ? "MODIFICAR REGISTRO" : "NUEVO INGRESO"}</h3>
                    <form onSubmit={handleSubmit} className="cyber-form">
                        <div className="input-group">
                            <label>CATEGORÍA / PLATAFORMA</label>
                            <select className="cyber-select" name="categoria_id" value={form.categoria_id} onChange={handleChange} required>
                                <option value="">--- Seleccionar ---</option>
                                {categorias.map (cat => (
                                    <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                                ))}
                            </select>
                        </div>

                        <div className="input-group">
                            <label>NOMBRE DEL PRODUCTO</label>
                            <div className="input-field">
                                <input type="text" name="nombre" value={form.nombre} onChange={handleChange} required placeholder="Ej: Cyberpunk 2077"/>
                                <div className="field-focus"></div>
                            </div>
                        </div>

                        <div className="input-group">
                            <label>DESCRIPCIÓN</label>
                            <textarea 
                                className="cyber-textarea" 
                                name="descripcion" 
                                value={form.descripcion} 
                                onChange={handleChange} 
                                required 
                                placeholder="Detalles del juego o código..."
                                rows="3"
                            ></textarea>
                        </div>

                        <div className="form-row-2">
                            <div className="input-group">
                                <label>PRECIO (USD)</label>
                                <div className="input-field">
                                    <input type="number" name="precio" step="0.01" value={form.precio} onChange={handleChange} required placeholder="0.00"/>
                                    <div className="field-focus"></div>
                                </div>
                            </div>
                            <div className="input-group">
                                <label>STOCK DISPONIBLE</label>
                                <div className="input-field">
                                    <input type="number" name="stock" value={form.stock} onChange={handleChange} required placeholder="0"/>
                                    <div className="field-focus"></div>
                                </div>
                            </div>
                        </div>

                        <div className="form-actions">
                            <button type="submit" className="btn-gaming-primary">
                                <span className="btn-text">{editandoId ? "ACTUALIZAR DATOS" : "REGISTRAR PRODUCTO"}</span>
                                <div className="btn-glow"></div>
                            </button>
                            {editandoId && (
                                <button type="button" className="btn-gaming-secondary" onClick={() => {
                                    setEditandoId(null);
                                    setForm({ categoria_id: "", nombre: "", descripcion: "", precio: "", stock: "" });
                                }}>
                                    CANCELAR
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                {/* Data Table Section */}
                <div className="admin-data-section glass-panel">
                    <h3>REGISTROS EN BASE DE DATOS ({productos.length})</h3>
                    
                    {isLoading ? (
                        <div className="cyber-spinner" style={{margin: "40px auto"}}></div>
                    ) : (
                        <div className="table-responsive">
                            <table className="cyber-table">
                                <thead>
                                    <tr>
                                        <th>PRODUCTO</th>
                                        <th>CATEGORÍA</th>
                                        <th>PRECIO</th>
                                        <th>STOCK</th>
                                        <th>ACCIONES</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {productos.map((prod) => (
                                        <tr key={prod.id}>
                                            <td className="fw-bold">{prod.nombre}</td>
                                            <td><span className="cat-badge">{prod.categoria}</span></td>
                                            <td className="price-cell">${parseFloat(prod.precio).toFixed(2)}</td>
                                            <td>
                                                <span className={`stock-badge ${prod.stock == 0 ? 'out' : ''}`}>
                                                    {prod.stock}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="action-buttons">
                                                    <button className="btn-icon edit" onClick={() => handleEditar(prod)} title="Editar">
                                                        ✎
                                                    </button>
                                                    <button className="btn-icon delete" onClick={() => handleEliminar(prod.id)} title="Eliminar">
                                                        ✕
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
