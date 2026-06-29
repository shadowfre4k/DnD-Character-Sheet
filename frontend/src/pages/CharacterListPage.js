import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import client from "../api/client";

export default function CharacterListPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [characters, setCharacters] = useState([]);

  useEffect(() => {
    client.get("/characters/").then((res) => setCharacters(res.data));
  }, []);

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">My Characters</h1>
          <div className="flex gap-3">

            {/* new character button */}
            <button
              onClick={() => navigate("/characters/new")}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
            >
              + New Character
            </button>

            {/* new character submit event handler*/}
            <button
              onClick={logout}
              className="text-sm text-gray-400 hover:text-white transition"
            >
              Log Out
            </button>
          </div>
        </div>

        {characters.length === 0 && (
          <p className="text-gray-500">No characters yet.</p>
        )}

        <div className="space-y-3">
          {characters.map((c) => (
            <div
              key={c.id}
              onClick={() => navigate(`/characters/${c.id}`)}
              className="bg-gray-900 hover:bg-gray-800 cursor-pointer p-4 rounded-xl transition"
            >
              <p className="font-semibold text-lg">{c.name}</p>
              <p className="text-gray-400 text-sm">
                Lvl {c.level} {c.race} {c.char_class}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
