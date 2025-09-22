import { useEffect, useState } from "react";

const endpoint = "https://68c8b4a1ceef5a150f621e26.mockapi.io/api/devices";

export default function DevicesTable() {
  const [devices, setDevices] = useState([]);

  useEffect(() => {
    const fetchDevices = async () => {
      try {
        const res = await fetch(endpoint);
        const data = await res.json();
        const last10 = data
          .sort((a, b) => b.createdAt - a.createdAt)
          .slice(0, 10);
        setDevices(last10);
      } catch (err) {
        console.error("Error al obtener dispositivos:", err);
      }
    };

    fetchDevices();
    const interval = setInterval(fetchDevices, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="container mt-4">
      <h2 className="text-center">Últimos 10 Dispositivos</h2>
      <table className="table table-bordered text-center">
        <thead className="table-light">
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Tipo</th>
            <th>Ubicación</th>
            <th>Descripción</th>
          </tr>
        </thead>
        <tbody>
          {devices.map((d) => (
            <tr key={d.id}>
              <td>{d.id}</td>
              <td>{d.name}</td>
              <td>{d.type}</td>
              <td>{d.location}</td>
              <td>{d.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
