import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import client from "../api/client";
const STAT_TARGETS = [
  {
    group: "Ability Scores",
    options: [
      "strength",
      "dexterity",
      "constitution",
      "intelligence",
      "wisdom",
      "charisma",
    ],
  },
  { group: "Combat Stats", options: ["armor_class", "max_hp", "speed"] },
  {
    group: "Attack & Damage",
    options: [
      "attack_roll_melee",
      "attack_roll_ranged",
      "attack_roll_finesse",
      "damage_roll",
    ],
  },
];
export default function CreateFeaturePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [skills, setSkills] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [modifiers, setModifiers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    client.get("/skills/").then((res) => setSkills(res.data));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const featureRes = await client.post("/features/", {
        character: id,
        name,
        description,
      });
      const featureId = featureRes.data.id;

      for (const mod of modifiers) {
        const isSkill = mod.selection.startsWith("skill:");
        await client.post("/modifiers/", {
          feature: featureId,
          skill: isSkill ? mod.selection.replace("skill:", "") : null,
          target: isSkill ? "" : mod.selection.replace("stat:", ""),
          mod_type: mod.mod_type,
          value: mod.value,
        });
      }

      navigate(`/characters/${id}`);
    } catch {
      setError("Failed to save. Check all fields and try again.");
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          {/* Back Button */}
          <button
            onClick={() => navigate(`/characters/${id}`)}
            className="text-gray-400 hover:text-white transition"
          >
            ← Back
          </button>

          {/* Page Title */}
          <h1 className="text-3xl font-bold">Add Feature</h1>
        </div>

        {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

        {/* Fields for feature name and description */}
        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-gray-400 text-sm mb-1">
              Feature Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-gray-800 text-white px-4 py-2 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g. Sneak Attack"
            />
          </div>
          <div>
            <label className="block text-gray-400 text-sm mb-1">
              Description (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full bg-gray-800 text-white px-4 py-2 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              placeholder="Describe what this feature does..."
            />
          </div>
        </div>

        {/* Modifier input */}
        <div className="bg-gray-900 rounded-xl p-4 mb-6">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-400">
              Modifiers
            </h2>
            <button
              type="button"
              onClick={() =>
                setModifiers((m) => [
                  ...m,
                  { selection: "", mod_type: "proficiency", value: 0 },
                ])
              }
              className="text-xs bg-gray-700 hover:bg-gray-600 text-white px-3 py-1 rounded-lg transition"
            >
              + Add Modifier
            </button>
          </div>

          {modifiers.length === 0 && (
            <p className="text-gray-500 text-sm">No modifiers yet.</p>
          )}

          {modifiers.map((mod, i) => (
            <div key={i} className="flex gap-2 items-center mb-2">
              <select
                value={mod.selection}
                onChange={(e) =>
                  setModifiers((m) =>
                    m.map((x, j) =>
                      j === i ? { ...x, selection: e.target.value } : x,
                    ),
                  )
                }
                className="bg-gray-800 text-white px-3 py-2 rounded-lg flex-1 outline-none"
              >
                <option value="">— Target —</option>
                <optgroup label="Skills">
                  {skills.map((s) => (
                    <option key={s.id} value={`skill:${s.id}`}>
                      {s.name}
                    </option>
                  ))}
                </optgroup>
                {STAT_TARGETS.map((group) => (
                  <optgroup key={group.group} label={group.group}>
                    {group.options.map((opt) => (
                      <option key={opt} value={`stat:${opt}`}>
                        {opt.replace(/_/g, " ")}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>

              <select
                value={mod.mod_type}
                onChange={(e) =>
                  setModifiers((m) =>
                    m.map((x, j) =>
                      j === i ? { ...x, mod_type: e.target.value } : x,
                    ),
                  )
                }
                className="bg-gray-800 text-white px-3 py-2 rounded-lg outline-none"
              >
                <option value="proficiency">Proficiency</option>
                <option value="expertise">Expertise</option>
                <option value="bonus">Bonus</option>
              </select>

              {mod.mod_type === "bonus" && (
                <input
                  type="number"
                  value={mod.value}
                  onChange={(e) =>
                    setModifiers((m) =>
                      m.map((x, j) =>
                        j === i ? { ...x, value: Number(e.target.value) } : x,
                      ),
                    )
                  }
                  className="bg-gray-800 text-white px-3 py-2 rounded-lg w-20 outline-none"
                />
              )}

              <button
                type="button"
                onClick={() => setModifiers((m) => m.filter((_, j) => j !== i))}
                className="text-red-400 hover:text-red-300 text-sm px-2"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        <button
          onClick={handleSubmit}
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2 rounded-lg transition"
        >
          Save Feature
        </button>
      </div>
    </div>
  );
}
