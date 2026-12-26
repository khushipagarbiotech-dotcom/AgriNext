
import { Route, Routes } from "react-router-dom";
import Layout from "./layouts/Layout";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { Biotechnology, Bioinformatics, Agriculture } from "./pages/Topics";
import { ScientificTools, Databases } from "./pages/Directories";
import Research from "./pages/Research";
import Library from "./pages/Library";
import PlantScanner from "./pages/PlantScanner";
import DnaAnalyzer from "./pages/DnaAnalyzer";
import ProteinAnalysis from "./pages/ProteinAnalysis";
import OrfFinder from "./pages/OrfFinder";
import Alignment from "./pages/Alignment";
import Blast from "./pages/Blast";
import Clustal from "./pages/Clustal";
import PubMed from "./pages/PubMed";
import { About, Team, Contact, Settings, NotFound } from "./pages/Info";
import { AuthProvider } from "./auth/AuthContext";
import ProtectedRoute from "./auth/ProtectedRoute";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<Layout />}>
          {/* Public pages */}
          <Route index element={<Home />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="biotechnology" element={<Biotechnology />} />
          <Route path="bioinformatics" element={<Bioinformatics />} />
          <Route path="tools" element={<ScientificTools />} />
          <Route path="databases" element={<Databases />} />
          <Route path="agriculture" element={<Agriculture />} />
          <Route path="research" element={<Research />} />
          <Route path="about" element={<About />} />
          <Route path="team" element={<Team />} />
          <Route path="contact" element={<Contact />} />

          {/* Login required */}
          <Route element={<ProtectedRoute />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="library" element={<Library />} />
            <Route path="settings" element={<Settings />} />
            <Route path="plant-scanner" element={<PlantScanner />} />
            <Route path="dna-analyzer" element={<DnaAnalyzer />} />
            <Route path="protein-analysis" element={<ProteinAnalysis />} />
            <Route path="orf-finder" element={<OrfFinder />} />
            <Route path="alignment" element={<Alignment />} />
            <Route path="blast" element={<Blast />} />
            <Route path="clustal-omega" element={<Clustal />} />
            <Route path="pubmed" element={<PubMed />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
