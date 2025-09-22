import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

const SmartTab = () => {
  // Datos iniciales de productos
  const initialProducts = [
    { name: "Yogurt", expiry: getRandomDays() },
    { name: "Lechuga", expiry: getRandomDays() },
    { name: "Huevos", expiry: getRandomDays() },
  ];

  const [products, setProducts] = useState(initialProducts);

  // Función para generar días aleatorios (1-7)
  function getRandomDays() {
    return Math.floor(Math.random() * 7) + 1;
  }

  // Actualizar caducidad aleatoria
  const updateExpiry = () => {
    const updated = products.map(p => ({ ...p, expiry: getRandomDays() }));
    setProducts(updated);
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div className="card p-3 shadow-sm">
        <h5>Alertas inteligentes</h5>
        <ul>
          {products.map((p, i) => (
            <li key={i}>
              {p.name}: {p.expiry} día{p.expiry > 1 ? "s" : ""} restante{p.expiry > 1 ? "s" : ""}
            </li>
          ))}
        </ul>
        <button className="btn btn-sm btn-primary mt-2" onClick={updateExpiry}>
          Actualizar caducidad
        </button>
      </div>
    </div>
  );
};

export default SmartTab;
