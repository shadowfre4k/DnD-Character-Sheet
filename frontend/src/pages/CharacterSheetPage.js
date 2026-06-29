import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import client from "../api/client";
import DiceRoller from "../components/DiceRoller";

function StatBox({ label, score, modifier }) {
  return (
    <div className="bg-gray-900 rounded-xl p-3 text-center">
      <p className="text-gray-400 text-xs uppercase tracking-wide">{label}</p>
      <p className="text-3xl font-bold text-white">{score}</p>
      <p className="text-indigo-400 text-sm">
        {modifier >= 0 ? `+${modifier}` : modifier}
      </p>
    </div>
  );
}

function StatRow({ label, value, proficient }) {
  return (
    <div className="flex justify-between items-center py-1 border-b border-gray-800">
      <div className="flex items-center gap-2">
        <span
          className={`w-2 h-2 rounded-full ${proficient ? "bg-indigo-400" : "bg-gray-700"}`}
        />
        <span className="text-gray-300 text-sm">{label}</span>
      </div>
      <span className="text-white text-sm font-medium">
        {value >= 0 ? `+${value}` : value}
      </span>
    </div>
  );
}

export default function CharacterSheetPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [char, setChar] = useState(null);

  useEffect(() => {
    client.get(`/characters/${id}/`).then((res) => setChar(res.data));
  }, [id]);

  if (!char)
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center text-white">
        Loading...
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/")}
            className="text-gray-400 hover:text-white transition"
          >
            ← Back
          </button>
          <div>
            <h1 className="text-3xl font-bold">{char.name}</h1>
            <p className="text-gray-400">
              Lvl {char.level} {char.race} {char.char_class} · {char.background}{" "}
              · {char.alignment}
            </p>
          </div>
        </div>

        {/* Ability Scores */}
        <div className="grid grid-cols-6 gap-3">
          <StatBox
            label="STR"
            score={char.strength}
            modifier={char.str_modifier}
          />
          <StatBox
            label="DEX"
            score={char.dexterity}
            modifier={char.dex_modifier}
          />
          <StatBox
            label="CON"
            score={char.constitution}
            modifier={char.con_modifier}
          />
          <StatBox
            label="INT"
            score={char.intelligence}
            modifier={char.int_modifier}
          />
          <StatBox
            label="WIS"
            score={char.wisdom}
            modifier={char.wis_modifier}
          />
          <StatBox
            label="CHA"
            score={char.charisma}
            modifier={char.cha_modifier}
          />
        </div>

        {/* Combat Stats */}
        <div className="grid grid-cols-5 gap-3">
          {[
            ["AC", char.armor_class],
            ["HP", `${char.current_hp} / ${char.max_hp}`],
            ["Speed", `${char.speed} ft`],
            [
              "Initiative",
              char.initiative >= 0 ? `+${char.initiative}` : char.initiative,
            ],
            ["Prof Bonus", `+${char.proficiency_bonus}`],
          ].map(([label, value]) => (
            <div key={label} className="bg-gray-900 rounded-xl p-3 text-center">
              <p className="text-gray-400 text-xs uppercase tracking-wide">
                {label}
              </p>
              <p className="text-2xl font-bold">{value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-6">
          {/* Saving Throws */}
          <div className="bg-gray-900 rounded-xl p-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-400 mb-2">
              Saving Throws
            </h2>
            <StatRow
              label="Strength"
              value={char.str_save}
              proficient={char.str_save_proficient}
            />
            <StatRow
              label="Dexterity"
              value={char.dex_save}
              proficient={char.dex_save_proficient}
            />
            <StatRow
              label="Constitution"
              value={char.con_save}
              proficient={char.con_save_proficient}
            />
            <StatRow
              label="Intelligence"
              value={char.int_save}
              proficient={char.int_save_proficient}
            />
            <StatRow
              label="Wisdom"
              value={char.wis_save}
              proficient={char.wis_save_proficient}
            />
            <StatRow
              label="Charisma"
              value={char.cha_save}
              proficient={char.cha_save_proficient}
            />
          </div>

          {/* Skills */}
          <div className="bg-gray-900 rounded-xl p-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-400 mb-2">
              Skills
            </h2>
            {[
              { ability: "STR", skills: [["Athletics", char.athletics]] },
              {
                ability: "DEX",
                skills: [
                  ["Acrobatics", char.acrobatics],
                  ["Sleight of Hand", char.sleight_of_hand],
                  ["Stealth", char.stealth],
                ],
              },
              {
                ability: "INT",
                skills: [
                  ["Arcana", char.arcana],
                  ["History", char.history],
                  ["Investigation", char.investigation],
                  ["Nature", char.nature],
                  ["Religion", char.religion],
                ],
              },
              {
                ability: "WIS",
                skills: [
                  ["Animal Handling", char.animal_handling],
                  ["Insight", char.insight],
                  ["Medicine", char.medicine],
                  ["Perception", char.perception],
                  ["Survival", char.survival],
                ],
              },
              {
                ability: "CHA",
                skills: [
                  ["Deception", char.deception],
                  ["Intimidation", char.intimidation],
                  ["Performance", char.performance],
                  ["Persuasion", char.persuasion],
                ],
              },
            ].map(({ ability, skills }) => (
              <div key={ability} className="mb-3">
                <p className="text-xs text-indigo-400 font-semibold uppercase mb-1">
                  {ability}
                </p>
                {skills.map(([label, value]) => (
                  <StatRow
                    key={label}
                    label={label}
                    value={value}
                    proficient={false}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Features */}
        <div className="bg-gray-900 rounded-xl p-4">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-400">
              Features & Abilities
            </h2>
            <button
              onClick={() => navigate(`/characters/${id}/features/new`)}
              className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1 rounded-lg transition"
            >
              + Add
            </button>
          </div>
          <div className="space-y-2">
            {char.features.map((f) => (
              <div key={f.id} className="border-b border-gray-800 pb-2">
                <p className="font-medium">{f.name}</p>
                {f.description && (
                  <p className="text-gray-400 text-sm">{f.description}</p>
                )}
              </div>
            ))}
            {char.features.length === 0 && (
              <p className="text-gray-500 text-sm">No features yet.</p>
            )}
          </div>
        </div>
        {/* Equipment */}
        <div className="bg-gray-900 rounded-xl p-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-400 mb-3">
            Equipment
          </h2>
          <div className="space-y-2">
            {char.equipment.map((e) => (
              <div
                key={e.id}
                className="flex justify-between items-center border-b border-gray-800 pb-2"
              >
                <div>
                  <p className="font-medium">{e.name}</p>
                  {e.damage_dice && (
                    <p className="text-gray-400 text-sm">
                      {e.damage_dice} {e.damage_type}
                    </p>
                  )}
                </div>
                <div className="text-right text-sm text-gray-400">
                  {e.equipped && (
                    <span className="text-green-400 mr-2">Equipped</span>
                  )}
                  {e.attuned && (
                    <span className="text-indigo-400">Attuned</span>
                  )}
                </div>
              </div>
            ))}
            {char.equipment.length === 0 && (
              <p className="text-gray-500 text-sm">No equipment yet.</p>
            )}
          </div>
        </div>
        <DiceRoller />
      </div>
    </div>
  );
}
