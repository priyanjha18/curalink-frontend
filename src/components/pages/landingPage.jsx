import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial } from "@react-three/drei";
import * as THREE from "three";
import { useMemo, useRef,useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { User, Microscope } from "lucide-react"; // Icons
import MultiStepModal from "../modals/patientModal";
import ResearchModal from "../modals/ResearcherModal";

// 🌌 Background particle animation
function BackgroundStars() {
  const ref = useRef();
  const particles = useMemo(() => {
    const positions = [];
    for (let i = 0; i < 3000; i++) {
      positions.push((Math.random() - 0.5) * 15);
      positions.push((Math.random() - 0.5) * 15);
      positions.push((Math.random() - 0.5) * 15);
    }
    return new Float32Array(positions);
  }, []);

  useFrame((_, delta) => {
    ref.current.rotation.y += delta * 0.05;
  });

  return (
    <group rotation={[0, 0, Math.PI / 4]}>
      <Points ref={ref} positions={particles}>
        <PointMaterial size={0.02} color="#4f46e5" transparent />
      </Points>
    </group>
  );
}

// 🧠 Main Landing Page
export default function LandingPage() {
  const [isOpen,setIsOpen]=useState(false)
  
  const [isModalOpen, setIsModalOpen] = useState(false);

  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-gradient-to-b from-indigo-50 via-white to-indigo-100 dark:from-black dark:via-neutral-950 dark:to-indigo-950 text-foreground">
      {/* 🌌 Background */}
      <div className="absolute inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 6], fov: 75 }}>
          <ambientLight intensity={0.4} />
          <BackgroundStars />
        </Canvas>
      </div>

      {/* 🌐 Main Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen text-center px-6 sm:px-12 space-y-10">
        {/* Header */}
        <div className="max-w-4xl mt-10 sm:mt-20"> {/* ⬅️ Added spacing for small screens */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight text-gray-900 dark:text-gray-100">
            Connecting{" "}
            <span className="text-indigo-600 dark:text-indigo-400">Experts</span>,{" "}
            Patients, Researchers, Trials &{" "}
            <span className="text-indigo-600 dark:text-indigo-400">AI</span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-gray-700 dark:text-gray-300 leading-relaxed">
            <span className="text-indigo-600 dark:text-indigo-400">Curalink</span>{" "} connects users with patients, experts, clinical trials, and
            AI-powered insights — empowering collaboration, accelerating research,
            and improving healthcare outcomes with trust and transparency.
          </p>
        </div>

        {/* Cards Section */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-5xl w-full px-6">
          {/* Patient Card */}
          <motion.div
            whileHover={{ scale: 1.05, y: -6 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 220, damping: 14 }}
            className="relative bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-indigo-200 dark:border-indigo-800 rounded-3xl shadow-lg p-8 flex flex-col items-center text-center hover:shadow-[0_0_30px_rgba(79,70,229,0.2)] transition-all duration-300"
          >
            <User className="w-10 h-10 text-indigo-600 dark:text-indigo-400 mb-4" />
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">
              For Patients
            </h2>
            <p className="mt-3 text-gray-600 dark:text-gray-400">
              Connect directly with trusted experts and participate in clinical
              trials designed to make a difference.
            </p>
            <Button
              onClick={() => setIsOpen(true)}
              className="mt-6 bg-gradient-to-b from-indigo-500 via-indigo-600 to-indigo-700 hover:from-indigo-600 hover:to-indigo-800 text-white px-8 py-4 rounded-xl text-lg shadow-[0_4px_15px_rgba(79,70,229,0.4)]"
            >
              Enter as Patient
            </Button>
          </motion.div>

          {/* Researcher Card */}
          <motion.div
            whileHover={{ scale: 1.05, y: -6 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 220, damping: 14 }}
            className="relative bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-indigo-200 dark:border-indigo-800 rounded-3xl shadow-lg p-8 flex flex-col items-center text-center hover:shadow-[0_0_30px_rgba(79,70,229,0.2)] transition-all duration-300"
          >
            <Microscope className="w-10 h-10 text-indigo-600 dark:text-indigo-400 mb-4" />
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">
              For Researchers
            </h2>
            <p className="mt-3 text-gray-600 dark:text-gray-400">
              Collaborate with global experts, access AI-powered analytics, and
              accelerate breakthrough discoveries in healthcare.
            </p>
            <Button
              onClick={() => setIsModalOpen(true)}
              className="mt-6 bg-transparent border border-indigo-500 text-indigo-600 dark:text-indigo-300 dark:border-indigo-300 hover:bg-indigo-600/10 backdrop-blur-lg px-8 py-4 rounded-xl text-lg shadow-[0_0_15px_rgba(79,70,229,0.2)]"
            >
              Enter as Researcher
            </Button>
          </motion.div>
        </div>

        {/* ⚡ Footer */}
        <footer className="mt-20 text-gray-600 dark:text-gray-400 text-sm pb-8">
          <p>
            © 2025 <span className="font-semibold text-indigo-600 dark:text-indigo-400">Curalink</span> — Empowering Research. Connecting Care.
          </p>
        </footer>
        <MultiStepModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
      <ResearchModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      </div>
    </div>
  );
}
