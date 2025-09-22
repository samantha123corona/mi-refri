import React, { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";

// URL correcta de MockAPI
const MOCKAPI_BASE = "https://68c8b4a1ceef5a150f621e26.mockapi.io/devices";

const App = () => {
  const [devices, setDevices] = useState([]);
  const [activeTab, setActiveTab] = useState("admin");
  const [smartData, setSmartData] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [newProduct, setNewProduct] = useState("");
  const [newQuantity, setNewQuantity] = useState(1);
  const [customProducts, setCustomProducts] = useState([]);
  const [removeQuantities, setRemoveQuantities] = useState({}); 

  // --- NUEVO: Estado del refrigerador ---
  const [fridgeOn, setFridgeOn] = useState(false);
  const [fridgeTemp, setFridgeTemp] = useState(4);

  const sampleProducts = [
    "Leche", "Huevos", "Queso", "Yogur", "Mantequilla", "Jamón", "Pollo",
    "Carne de res", "Pescado", "Manzanas", "Plátanos", "Naranjas", "Uvas",
    "Tomates", "Lechuga", "Zanahorias", "Pepinos", "Pimientos", "Cebollas",
    "Ajo", "Pan", "Tortillas", "Jugo", "Sopa", "Arroz", "Frijoles",
    "Chocolate", "Galletas", "Cereal", "Aceite de oliva"
  ];

  // Inicialización de MockAPI y datos locales
  useEffect(() => {
    fetch(MOCKAPI_BASE)
      .then(res => res.json())
      .then(data => {
        setDevices(data);
        setInventory(prevInventory => {
          const merged = [...prevInventory];
          data.forEach(item => {
            if (!merged.find(p => p.id === item.id)) {
              merged.push({
                id: item.id,
                name: item.name,
                quantity: item.quantity || 1,
                type: item.type,
                location: item.location,
                description: item.description
              });
            }
          });
          return merged;
        });
      })
      .catch(() => {
        setDevices([
          { id: 1, name: "Leche entera", type: "lácteo", location: "Refrigerador", description: "Botella de 1L" },
          { id: 2, name: "Huevos", type: "proteína", location: "Refrigerador", description: "Docena de huevos" },
          { id: 3, name: "Jamón de pavo", type: "embutido", location: "Refrigerador", description: "Paquete 250g" },
          { id: 4, name: "Queso manchego", type: "lácteo", location: "Refrigerador", description: "Rebanadas 200g" },
          { id: 5, name: "Yogurt natural", type: "lácteo", location: "Refrigerador", description: "Vaso 125g" },
          { id: 6, name: "Mantequilla", type: "lácteo", location: "Refrigerador", description: "Barra 90g" },
          { id: 7, name: "Carne molida", type: "proteína", location: "Congelador", description: "Paquete 500g" },
          { id: 8, name: "Pechuga de pollo", type: "proteína", location: "Congelador", description: "Filetes congelados" },
          { id: 9, name: "Pescado tilapia", type: "proteína", location: "Congelador", description: "Filetes 1kg" },
          { id: 10, name: "Helado de vainilla", type: "postre", location: "Congelador", description: "1L" }
        ]);
      });

    const initialData = sampleProducts.map((name, i) => ({
      id: i + 1,
      name,
      type: "Alimento",
      location: "Refri",
      description: "Producto del refri",
      expiry: Date.now() + (Math.floor(Math.random() * 7) + 1) * 24 * 60 * 60 * 1000
    }));
    setSmartData(initialData);

    const initialInventory = sampleProducts.map((name, i) => ({
      id: i + 1,
      name,
      quantity: Math.floor(Math.random() * 8) + 3
    }));
    setInventory(prev => {
      const merged = [...initialInventory, ...prev];
      const unique = merged.filter((v, i, a) => a.findIndex(t => t.id === v.id) === i);
      return unique;
    });
  }, []);

  const updateMockAPIQuantity = async (item) => {
    try {
      await fetch(`${MOCKAPI_BASE}/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });
    } catch (error) {
      console.error("Error actualizando MockAPI:", error);
    }
  };

  const useRandomProduct = () => {
    setInventory(prev => {
      const updated = [...prev];
      const randomIndex = Math.floor(Math.random() * updated.length);
      if (updated[randomIndex].quantity > 0) {
        updated[randomIndex].quantity -= 1;
        updateMockAPIQuantity({ ...updated[randomIndex] });
      }
      return updated;
    });
  };

  const addProduct = async () => {
    if (!newProduct.trim() || newQuantity <= 0) return;

    const newItem = {
      id: Date.now(),
      name: newProduct.trim(),
      quantity: newQuantity,
      type: "Desconocido",
      location: "Despensa",
      description: "Producto agregado manualmente"
    };

    setInventory(prev => [...prev, newItem]);
    setCustomProducts(prev => [...prev, newItem]);
    setNewProduct("");
    setNewQuantity(1);

    setSmartData(prev => {
      if (!prev.find(p => p.id === newItem.id)) {
        return [...prev, { ...newItem, expiry: Date.now() + 7*24*60*60*1000 }];
      }
      return prev;
    });

    try {
      await fetch(MOCKAPI_BASE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newItem),
      });
    } catch (error) {
      console.error("Error agregando a MockAPI:", error);
    }
  };

  const removeQuantity = async (item, qty) => {
    if (qty <= 0) return;

    setInventory(prev => {
      const updated = prev.map(p => p.id === item.id ? { ...p, quantity: Math.max(p.quantity - qty, 0) } : p);
      return updated;
    });

    try {
      await fetch(`${MOCKAPI_BASE}/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...item, quantity: Math.max(item.quantity - qty, 0) }),
      });
    } catch (error) {
      console.error("Error eliminando cantidad en MockAPI:", error);
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setSmartData(prev => prev.map(item => ({ ...item })));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const decreaseRandomly = () => {
    setSmartData(prev =>
      prev.map(item => {
        if (item.expiry <= Date.now()) return item;
        const choice = Math.random();
        let reduceMs;
        if (choice < 0.5) {
          reduceMs = (Math.floor(Math.random() * 12) + 1) * 60 * 60 * 1000;
        } else {
          reduceMs = (Math.floor(Math.random() * 2) + 1) * 24 * 60 * 60 * 1000;
        }
        return { ...item, expiry: item.expiry - reduceMs };
      })
    );
  };

  const formatRemaining = (expiry) => {
    const diff = expiry - Date.now();
    if (diff <= 0) return "El producto caducó hoy";

    const days = Math.floor(diff / (24 * 60 * 60 * 1000));
    const hours = Math.floor((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
    const minutes = Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000));
    const seconds = Math.floor((diff % (60 * 1000)) / 1000);

    return `${days}d ${hours}h ${minutes}m ${seconds}s`;
  };

  useEffect(() => {
    setSmartData(prev => {
      const updated = [...prev];
      inventory.forEach(item => {
        if (!updated.find(p => p.id === item.id)) {
          updated.push({
            ...item,
            expiry: Date.now() + 7*24*60*60*1000
          });
        }
      });
      return updated;
    });
  }, [inventory]);

  // --- NUEVO: Generar PDF de lista de compras ---
  const generateShoppingListPDF = () => {
    const lowStockItems = inventory.filter(item => item.quantity <= 2);

    if (lowStockItems.length === 0) {
      alert("No hay productos bajos en stock.");
      return;
    }

    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Lista de Compras", 14, 20);

    doc.setFontSize(12);
    let y = 30;
    lowStockItems.forEach(item => {
      doc.text(`- ${item.name}`, 14, y);
      y += 10;
    });

    doc.save("lista_de_compras.pdf");
  };

  const renderTabs = () => (
    <ul className="nav nav-tabs mb-3">
      <li className="nav-item">
        <button className={`nav-link ${activeTab === "admin" ? "active" : ""}`} onClick={() => setActiveTab("admin")}>Admin</button>
      </li>
      <li className="nav-item">
        <button className={`nav-link ${activeTab === "control" ? "active" : ""}`} onClick={() => setActiveTab("control")}>Control</button>
      </li>
      <li className="nav-item">
        <button className={`nav-link ${activeTab === "monitor" ? "active" : ""}`} onClick={() => setActiveTab("monitor")}>Monitor</button>
      </li>
      <li className="nav-item">
        <button className={`nav-link ${activeTab === "smart" ? "active" : ""}`} onClick={() => setActiveTab("smart")}>Smart</button>
      </li>
    </ul>
  );

  const renderAdmin = () => (
    <div>
      <h3>Admin de Dispositivos</h3>
      <p>Lista de dispositivos conectados:</p>
      <ul>
        {devices.map(d => (
          <li key={d.id}>{d.name} ({d.type}) - {d.location}</li>
        ))}
      </ul>

      <div className="mb-3 mt-4">
        <h5>Agregar producto a la despensa</h5>
        <div className="d-flex gap-2 mb-2">
          <input
            type="text"
            className="form-control"
            placeholder="Nombre del producto"
            value={newProduct}
            onChange={(e) => setNewProduct(e.target.value)}
          />
          <input
            type="number"
            className="form-control"
            placeholder="Cantidad"
            min={1}
            value={newQuantity}
            onChange={(e) => setNewQuantity(Number(e.target.value))}
          />
          <button className="btn btn-success" onClick={addProduct}>Agregar</button>
        </div>
      </div>

      {customProducts.length > 0 && (
        <ul className="list-group mb-3">
          {customProducts.map(p => (
            <li key={p.id} className="list-group-item d-flex justify-content-between align-items-center">
              <div>
                {p.name} (Actual: {inventory.find(i => i.id === p.id)?.quantity || 0})
              </div>
              <div className="d-flex gap-2">
                <input
                  type="number"
                  className="form-control form-control-sm"
                  min={1}
                  style={{ width: "70px" }}
                  value={removeQuantities[p.id] || 1}
                  onChange={(e) =>
                    setRemoveQuantities(prev => ({
                      ...prev,
                      [p.id]: Number(e.target.value)
                    }))
                  }
                />
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => removeQuantity(p, removeQuantities[p.id] || 1)}
                >
                  Eliminar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* --- NUEVO: Botón para descargar PDF de lista de compras --- */}
      <button className="btn btn-info mb-3" onClick={generateShoppingListPDF}>
        Descargar lista de compras
      </button>

      <h3 className="mt-4">Inventario del Refri</h3>
      <button className="btn btn-warning mb-3" onClick={useRandomProduct}>
        Actualizar despensa
      </button>

      <table className="table table-striped">
        <thead>
          <tr>
            <th>Producto</th>
            <th>Cantidad</th>
            <th>Modificar cantidad</th>
            <th>Estado</th>
            <th>Eliminar producto</th>
          </tr>
        </thead>
        <tbody>
          {inventory.map(item => (
            <tr key={item.id}>
              <td>{item.name}</td>
              <td>{item.quantity}</td>
              <td>
                <input
                  type="number"
                  min={0}
                  className="form-control form-control-sm"
                  style={{ width: "70px" }}
                  value={item.quantity}
                  onChange={async (e) => {
                    const newQty = Number(e.target.value);
                    setInventory(prev => prev.map(p => p.id === item.id ? { ...p, quantity: newQty } : p));
                    updateMockAPIQuantity({ ...item, quantity: newQty });

                    setSmartData(prev => {
                      if (!prev.find(p => p.id === item.id)) {
                        return [...prev, { ...item, quantity: newQty, expiry: Date.now() + 7*24*60*60*1000 }];
                      }
                      return prev;
                    });
                  }}
                />
              </td>
              <td>
                {item.quantity === 0 ? (
                  <span className="text-danger">Comprar más</span>
                ) : item.quantity <= 2 ? (
                  <span className="text-warning">Quedan pocos</span>
                ) : (
                  <span className="text-success">Suficiente</span>
                )}
              </td>
              <td>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={async () => {
                    setInventory(prev => prev.filter(p => p.id !== item.id));
                    setCustomProducts(prev => prev.filter(p => p.id !== item.id));
                    setSmartData(prev => prev.filter(p => p.id !== item.id));
                    try {
                      await fetch(`${MOCKAPI_BASE}/${item.id}`, { method: "DELETE" });
                    } catch (error) {
                      console.error("Error eliminando producto en MockAPI:", error);
                    }
                  }}
                >
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderControl = () => (
    <div>
      <h3>Control de Dispositivos</h3>

      <div className="mb-3">
        <strong>Refrigerador</strong>
        <div className="d-flex align-items-center gap-2 mt-2">
          <button
            className="btn btn-success"
            onClick={() => setFridgeOn(true)}
          >
            Encender
          </button>
          <button
            className="btn btn-danger"
            onClick={() => setFridgeOn(false)}
          >
            Apagar
          </button>
        </div>
        <div className="mt-2 d-flex align-items-center gap-2">
          <img
            src={fridgeOn 
                  ? "https://pics.clipartpng.com/Yellow_Light_Bulb_PNG_Clip_Art-2108.png"
                  : "https://www.freeiconspng.com/uploads/lamp-png-0.png"
            }
            alt={fridgeOn ? "Foco encendido" : "Foco apagado"}
            style={{ width: "40px", height: "40px" }}
          />
      
          <label>Temperatura (°C):</label>
          <input
            type="number"
            className="form-control"
            style={{ width: "70px" }}
            value={fridgeTemp}
            onChange={(e) => {
              const newTemp = Number(e.target.value);
              setFridgeTemp(newTemp);
              if (newTemp > 5) {
                alert("⚠️ Advertencia: los productos pueden caducar pronto debido a la temperatura");
              }
            }}
          />
        </div>
      </div>

      {devices
        .filter(d => d.location !== "Despensa")
        .map(d => (
          <div key={d.id} className="mb-2">
            <strong>{d.name}</strong>{" "}
            <button className="btn btn-sm btn-primary ms-2"
              onClick={() => alert(`Encendiendo/apagando ${d.name} (simulado)`)}>Encender/Apagar</button>
          </div>
        ))
      }
    </div>
  );

// --- MONITOR: historial de estados ---
const [history, setHistory] = useState([]);
const [fridgeDoorOpen, setFridgeDoorOpen] = useState(false); // simulación de puerta

useEffect(() => {
  const updateHistory = () => {
    const newEntry = devices.map(d => ({
      id: d.id,
      name: d.name,
      // Estado ahora depende de fridgeOn y temperatura
      status:
        fridgeOn
          ? fridgeTemp <= 5
            ? "Normal"
            : "Alta Temp"
          : "Apagado",
      door: fridgeDoorOpen ? "Abierta" : "Cerrada",
      timestamp: new Date().toLocaleTimeString()
    }));
    setHistory(prev => [...prev, ...newEntry].slice(-10));
  };

  updateHistory(); // actualizar de inmediato
  const interval = setInterval(updateHistory, 2000); // cada 2 segundos

  return () => clearInterval(interval);
}, [devices, fridgeOn, fridgeTemp, fridgeDoorOpen]);

// --- Render del monitor ---
const renderMonitor = () => {
  return (
    <div>
      <h3>Monitor del Refri Inteligente</h3>
      <p>Monitoreo en tiempo real de dispositivos:</p>

      <div className="d-flex gap-3 mb-3">
        {devices.map(d => {
          // Estado gráfico según temperatura y encendido
          const isNormal = fridgeOn && fridgeTemp <= 5;
          return (
            <div key={d.id} className="p-2 border rounded text-center" style={{ minWidth: "120px" }}>
              <strong>{d.name}</strong>
              <div
                style={{
                  marginTop: "5px",
                  width: "20px",
                  height: "20px",
                  borderRadius: "50%",
                  backgroundColor: isNormal ? "green" : fridgeOn ? "orange" : "red",
                  margin: "auto"
                }}
              ></div>
              <small>
                {fridgeOn
                  ? fridgeTemp <= 5
                    ? "Normal"
                    : "Alta Temp"
                  : "Apagado"}
              </small>
            </div>
          );
        })}
      </div>

      {/* Simulación de puerta */}
      <div className="mb-3">
        <strong>Puerta del refri:</strong>{" "}
        <button
          className={`btn btn-sm ${fridgeDoorOpen ? "btn-danger" : "btn-success"} ms-2`}
          onClick={() => setFridgeDoorOpen(prev => !prev)}
        >
          {fridgeDoorOpen ? "Abierta" : "Cerrada"}
        </button>
      </div>

      <h5>Últimos 10 eventos</h5>
      <table className="table table-striped">
        <thead>
          <tr>
            <th>Dispositivo</th>
            <th>Estado</th>
            <th>Puerta</th>
            <th>Hora</th>
          </tr>
        </thead>
        <tbody>
          {history.map((h, i) => (
            <tr key={i}>
              <td>{h.name}</td>
              <td>
                <span
                  className={
                    h.status === "Normal"
                      ? "text-success"
                      : h.status === "Alta Temp"
                      ? "text-warning"
                      : "text-danger"
                  }
                >
                  {h.status}
                </span>
              </td>
              <td>{h.door}</td>
              <td>{h.timestamp}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};


  const renderSmart = () => {
    const mostConsumed = inventory.length
      ? inventory.reduce((a, b) => (a.quantity < b.quantity ? a : b))
      : null;
    const leastConsumed = inventory.length
      ? inventory.reduce((a, b) => (a.quantity > b.quantity ? a : b))
      : null;
    const manualCount = customProducts.length;
    const expiredCount = smartData.filter(item => item.expiry <= Date.now()).length;

    return (
      <div>
        <h3>Predicción de Consumo y Caducidad</h3>
        <button className="btn btn-danger mb-3" onClick={decreaseRandomly}>
          Actualizar los días de caducidad
        </button>
        <table className="table table-striped">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Tiempo Restante</th>
            </tr>
          </thead>
          <tbody>
            {smartData.map(item => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{formatRemaining(item.expiry)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4">
          <h4>Análisis de Hábitos</h4>
          <ul className="list-group">
            <li className="list-group-item">
              🥛 Producto más consumido:{" "}
              {mostConsumed ? mostConsumed.name : "No disponible"}
            </li>
            <li className="list-group-item">
              🍎 Producto menos consumido:{" "}
              {leastConsumed ? leastConsumed.name : "No disponible"}
            </li>
            <li className="list-group-item">
              ➕ Productos agregados manualmente: {manualCount}
            </li>
            <li className="list-group-item">
              ⚠️ Productos que ya caducaron: {expiredCount}
            </li>
          </ul>
        </div>
      </div>
    );
  };

  return (
    <div className="container mt-4">
      <h1>Refri Inteligente</h1>
      {renderTabs()}
      {activeTab === "admin" && renderAdmin()}
      {activeTab === "control" && renderControl()}
      {activeTab === "monitor" && renderMonitor()}
      {activeTab === "smart" && renderSmart()}
    </div>
  );
};

export default App;
