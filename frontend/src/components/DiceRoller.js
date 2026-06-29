import { useState } from "react";

const DICE = [4, 6, 8, 10, 12, 20, 100];

export default function DiceRoller() {
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);

//   function to roll dice
  function roll(sides) {
    const value = Math.floor(Math.random() * sides) + 1; 
    setResult({ sides, value });
    setHistory(h => [`d${sides}: ${value}`, ...h].slice(0, 5));
  }

  return (
    <div className="bg-gray-900 rounded-xl p-4">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-400 mb-3">Dice Roller</h2>

      <div className="flex gap-2 flex-wrap mb-4">
        {/* maps out DICE variable for sides */}
        {DICE.map(sides => (
          <button
            key={sides}
            onClick={() => roll(sides)}
            className="bg-gray-800 hover:bg-indigo-600 text-white text-sm font-semibold px-3 py-2 rounded-lg transition"
          >
            d{sides}
          </button>
        ))}
      </div>

      {result && (
        <div className="text-center mb-3">
          <p className="text-gray-400 text-xs">d{result.sides}</p>
          <p className="text-5xl font-bold text-indigo-400">{result.value}</p>
        </div>
      )}
        {/* shows results of die */}
      {history.length > 0 && (
        <div className="text-gray-500 text-xs space-y-1">
          {history.map((entry, i) => (
            <p key={i}>{entry}</p>
          ))}
        </div>
      )}
    </div>
  );
}
