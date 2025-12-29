import { useEffect, useState } from "react";
import "./App.css";

const defaultPlants = [
  { id: 1, name: "Rose 🌹", waterLevel: 40, stage: 1 },
  { id: 2, name: "Tulsi 🌿", waterLevel: 60, stage: 2 },
  { id: 3, name: "Sunflower 🌻", waterLevel: 30, stage: 1 }
];

export default function App() {
  const [plants, setPlants] = useState(() => {
    const saved = localStorage.getItem("plants");
    return saved ? JSON.parse(saved) : defaultPlants;
  });

  const [newPlant, setNewPlant] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [darkMode, setDarkMode] = useState(() =>
    JSON.parse(localStorage.getItem("darkMode")) || false
  );
  const [xp, setXp] = useState(() => Number(localStorage.getItem("xp")) || 0);
  const [showReminder, setShowReminder] = useState(false);
  const [badge, setBadge] = useState(null);

  // persist data
  useEffect(() => {
    localStorage.setItem("plants", JSON.stringify(plants));
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
    localStorage.setItem("xp", xp);
  }, [plants, darkMode, xp]);

  // reminder (demo 15s)
  useEffect(() => {
    const timer = setInterval(() => setShowReminder(true), 15000);
    return () => clearInterval(timer);
  }, []);

  // badge system
  {xp >= 100 ? (
  <p className="badge">Achievement: 🏆 Green Hero</p>
) : xp >= 50 ? (
  <p className="badge">Achievement: 🌟 Plant Lover</p>
) : null}


  const waterPlant = (id) => {
    setXp((x) => x + 5);
    setPlants((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              waterLevel: Math.min(p.waterLevel + 10, 100),
              stage: p.waterLevel + 10 >= 80 ? 3 : p.stage
            }
          : p
      )
    );
  };

  const timePass = (id) => {
    setPlants((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, waterLevel: Math.max(p.waterLevel - 5, 0) }
          : p
      )
    );
  };

  const addPlant = () => {
    if (!newPlant.trim()) return;
    setPlants((p) => [
      ...p,
      { id: Date.now(), name: newPlant + " 🌱", waterLevel: 50, stage: 1 }
    ]);
    setNewPlant("");
  };

  const deletePlant = (id) => {
    setPlants((p) => p.filter((x) => x.id !== id));
  };

  const status = (l) => (l <= 20 ? "Thirsty 💧" : l <= 70 ? "Healthy 🌱" : "Overwatered 😵");
  const stageEmoji = (s) => (s === 1 ? "🌱" : s === 2 ? "🌿" : "🌳");

  return (
    <div className={`app ${darkMode ? "dark" : ""}`}>
      <div className="top-bar">
        <span>⭐ XP: {xp}</span>
        <button onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? "☀ Light" : "🌙 Dark"}
        </button>
      </div>

      <h1>🌱 Virtual Plant Watering App</h1>
      <p className="subtitle">Grow plants • Gain XP • Save Earth 🌍</p>
      {badge && <p className="badge">Achievement: {badge}</p>}

      <div className="controls">
        <input
          value={newPlant}
          onChange={(e) => setNewPlant(e.target.value)}
          placeholder="Add new plant"
        />
        <button onClick={addPlant}>➕ Add</button>
        <select onChange={(e) => setFilter(e.target.value)}>
          <option value="ALL">All</option>
          <option value="THIRSTY">Thirsty</option>
          <option value="HEALTHY">Healthy</option>
        </select>
      </div>

      {showReminder && (
        <div className="reminder">
          ⏰ Time to water your plants!
          <button onClick={() => setShowReminder(false)}>✖</button>
        </div>
      )}

      <div className="grid">
        {plants
          .filter((p) =>
            filter === "ALL"
              ? true
              : filter === "THIRSTY"
              ? p.waterLevel <= 20
              : p.waterLevel > 20 && p.waterLevel <= 70
          )
          .map((plant) => (
            <div className="card" key={plant.id}>
              <h3>{plant.name} {stageEmoji(plant.stage)}</h3>

              <div className="water-box">
                <div className="water" style={{ height: `${plant.waterLevel}%` }} />
              </div>

              <p>{status(plant.waterLevel)}</p>
              <p>💧 {plant.waterLevel}%</p>

              <button onClick={() => waterPlant(plant.id)}>Water</button>
              <button className="danger" onClick={() => timePass(plant.id)}>Time Pass</button>
              <button className="danger" onClick={() => deletePlant(plant.id)}>🗑 Delete</button>
            </div>
          ))}
      </div>
    </div>
  );
}
