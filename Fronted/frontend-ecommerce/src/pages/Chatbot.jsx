import { useState, useRef, useEffect } from "react";
import "../styles/Chatbot.css";

export const ChatBot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [pregunta, setPregunta] = useState("");
    const [mensajes, setMensajes] = useState([
        { remitente: "bot", texto: "SISTEMA ONLINE: Soy tu asistente de SOY ELOY GAMING. ¿Qué código o juego estás buscando?" }
    ]);
    const [cargando, setCargando] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (isOpen) {
            scrollToBottom();
        }
    }, [mensajes, isOpen]);

    const enviarPregunta = async (e, preguntaPersonalizada = null) => {
        if (e) e.preventDefault();
        
        const textoAEnviar = preguntaPersonalizada || pregunta;
        if (!textoAEnviar.trim()) return;

        const nuevoMensajeUsuario = { remitente: "user", texto: textoAEnviar };
        
        // Limitar el historial a los últimos 20 mensajes para no saturar memoria
        setMensajes((prev) => {
            const nuevoHistorial = [...prev, nuevoMensajeUsuario];
            return nuevoHistorial.slice(-20); 
        });
        
        if (!preguntaPersonalizada) setPregunta("");
        setCargando(true);

        try {
            const url = `${import.meta.env.VITE_PUBLIC_URL}/bot/preguntar`;
            
            // Timeout ajustado a 45 segundos para dar margen a la IA
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 45000);

            const res = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ pregunta: textoAEnviar }),
                signal: controller.signal
            });
            
            clearTimeout(timeoutId);

            if (!res.ok) {
                const errorData = await res.json().catch(() => null);
                throw new Error(errorData?.error || `Error HTTP: ${res.status}`);
            }

            const data = await res.json();
            
            setMensajes((prev) => {
                const nuevoHistorial = [...prev, { remitente: "bot", texto: data.respuesta || "RESPUESTA VACÍA DEL SERVIDOR CENTRAL." }];
                return nuevoHistorial.slice(-20);
            });

        } catch (error) {
            console.error("Error en Chatbot:", error);
            
            let errorMessage = "ERROR DE RED. EL SERVIDOR NO RESPONDE.";
            if (error.name === 'AbortError') {
                errorMessage = "TIEMPO DE ESPERA AGOTADO. LA IA ESTÁ TARDANDO EN PROCESAR.";
            } else if (error.message) {
                errorMessage = `ERROR DEL SISTEMA: ${error.message}`;
            }

            setMensajes((prev) => {
                const nuevoHistorial = [...prev, { 
                    remitente: "bot", 
                    texto: errorMessage,
                    isError: true,
                    preguntaOriginal: textoAEnviar 
                }];
                return nuevoHistorial.slice(-20);
            });
            
        } finally {
            setCargando(false);
            scrollToBottom();
        }
    };

    return (
        <div className="chatbot-container">
            
            {!isOpen && (
                <button 
                    className="chatbot-toggle-btn" 
                    onClick={() => setIsOpen(true)}
                    aria-label="Abrir terminal"
                >
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>
                </button>
            )}

            {isOpen && (
                <div className="chatbot-window">
                    <div className="chatbot-header">
                        <div className="bot-status">
                            <span className="status-indicator"></span>
                            <span>TERMINAL ELOY</span>
                        </div>
                        <button 
                            className="chatbot-close-btn" 
                            onClick={() => setIsOpen(false)}
                            aria-label="Cerrar terminal"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                        </button>
                    </div>

                    <div className="chatbot-messages">
                        {mensajes.map((msg, index) => (
                            <div key={index} style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                <div className={`chatbot-message ${msg.remitente} ${msg.isError ? 'error-msg' : ''}`}>
                                    {msg.texto}
                                </div>
                                {msg.isError && msg.preguntaOriginal && (
                                    <button 
                                        className="chatbot-retry-btn" 
                                        onClick={() => enviarPregunta(null, msg.preguntaOriginal)}
                                        disabled={cargando}
                                    >
                                        REINTENTAR COMANDO
                                    </button>
                                )}
                            </div>
                        ))}
                        {cargando && (
                            <div className="chatbot-typing">
                                PROCESANDO
                                <span className="chatbot-typing-dots">
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </span>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <form className="chatbot-input-area" onSubmit={(e) => enviarPregunta(e)}>
                        <input 
                            type="text"
                            className="chatbot-input"
                            value={pregunta}
                            placeholder="Comando de búsqueda..."
                            onChange={(e) => setPregunta(e.target.value)}
                            disabled={cargando}
                        />
                        <button 
                            type="submit" 
                            className="chatbot-send-btn" 
                            disabled={cargando || !pregunta.trim()}
                            aria-label="Ejecutar comando"
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: '2px' }}>
                                <line x1="22" y1="2" x2="11" y2="13"></line>
                                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                            </svg>
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
};
