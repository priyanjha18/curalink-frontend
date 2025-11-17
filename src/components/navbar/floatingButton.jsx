import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ThemeProvider } from "../providers/theme-provider";
import { ModeToggle } from "../mode-toggler";
import { LogIn } from "lucide-react";
import { useState } from "react";
import LoginModal from "../modals/loginModal";

<LogIn className="w-5 h-5" />;

export default function FloatingButtons() {
  const [open,onOpen]=useState(false)

  return (
    <>
      <motion.div
        className="fixed top-5 right-4 z-50"
        whileHover={{ rotate: 5 }}
        transition={{ type: "spring", stiffness: 200 }}
      >
        <ThemeProvider>
          <ModeToggle />
        </ThemeProvider>
      </motion.div>
      {/* 🟣 Right side - Login button */}
      <motion.div
        className="fixed top-5 left-4 z-50"
        whileHover={{ rotate: 5 }}
        transition={{ type: "spring", stiffness: 200 }}
      >
        <Button
          variant="outline"
          onClick={() => onOpen(true)}
          className=""
          size="icon"
        >
          <LogIn className="w-5 h-5" />
        </Button>
      </motion.div>
      <LoginModal open={open} onClose={onOpen}></LoginModal>

      {/* 🌙 Left side - Dark mode toggle */}
    </>
  );
}
