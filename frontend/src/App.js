import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import LoginPage from "./pages/LoginPage";
import CharacterListPage from "./pages/CharacterListPage";
import CharacterSheetPage from "./pages/CharacterSheetPage";
import CreateCharacterPage from "./pages/CreateCharacterPage";
import CreateFeaturePage from "./pages/CreateFeaturePage";
import RegisterPage from "./pages/RegisterPage";

function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<PrivateRoute><CharacterListPage /></PrivateRoute>} />
          <Route path="/characters/new" element={<PrivateRoute><CreateCharacterPage /></PrivateRoute>} />
          <Route path="/characters/:id" element={<PrivateRoute><CharacterSheetPage /></PrivateRoute>} />
          <Route path="/characters/:id/features/new" element={<PrivateRoute><CreateFeaturePage /></PrivateRoute>} />
          <Route path="/register" element={<RegisterPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
