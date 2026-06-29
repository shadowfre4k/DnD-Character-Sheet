import { useState } from "react";
import { useNavigate } from "react-router-dom";
import client from "../api/client";

const FIELDS = [
  { name: "name", label: "Character Name", type: "text" },
  { name: "char_class", label: "Class", type: "text" },
  { name: "race", label: "Race", type: "text" },
  { name: "alignment", label: "Alignment", type: "text" },
  { name: "background", label: "Background", type: "text" },
  { name: "level", label: "Level", type: "number" },
  { name: "strength", label: "Strength", type: "number" },
  { name: "dexterity", label: "Dexterity", type: "number" },
  { name: "constitution", label: "Constitution", type: "number" },
  { name: "intelligence", label: "Intelligence", type: "number" },
  { name: "wisdom", label: "Wisdom", type: "number" },
  { name: "charisma", label: "Charisma", type: "number" },
  { name: "max_hp", label: "Max HP", type: "number" },
  { name: "current_hp", label: "Current HP", type: "number" },
  { name: "armor_class", label: "Armor Class", type: "number" },
  { name: "speed", label: "Speed", type: "number" },
  { name: "hit_dice_total", label: "Hit Dice (e.g. 1d10)", type: "text" },
];

const DEFAULTS = {
  level: 1, strength: 10, dexterity: 10, constitution: 10,
  intelligence: 10, wisdom: 10, charisma: 10,
  max_hp: 0, current_hp: 0, armor_class: 10, speed: 30,
  hit_dice_total: "1d8",
};

export default function CreateCharacterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(DEFAULTS);
  const [error, setError] = useState("");

  function handleChange(e) {
    const { name, value, type } = e.target;
    setForm(f => ({ ...f, [name]: type === "number" ? Number(value) : value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const res = await client.post("/characters/", form);
      navigate(`/characters/${res.data.id}`);
    } catch {
      setError("Failed to create character. Check all fields and try again.");
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => navigate("/")} className="text-gray-400 hover:text-white transition">← Back</button>
          <h1 className="text-3xl font-bold">New Character</h1>
        </div>

        {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

        {/* Event Handler */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {/* Creates a field for each stat */}
            {FIELDS.map(({ name, label, type }) => (
              <div key={name}>
                <label className="block text-gray-400 text-sm mb-1">{label}</label>
                <input
                  name={name}
                  type={type}
                  value={form[name] ?? ""}
                  onChange={handleChange}
                  className="w-full bg-gray-800 text-white px-4 py-2 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            ))}
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2 rounded-lg transition"
          >
            Create Character
          </button>
        </form>
      </div>
    </div>
  );
}