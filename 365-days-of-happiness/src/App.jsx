import { motion } from "framer-motion";
import { Sun } from "lucide-react";

function App() {
    return (
        <main className="min-h-screen flex items-center justify-center p-6 bg-[#fff7f2]">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="text-center max-w-lg"
            >
                <Sun
                    size={72}
                    className="mx-auto mb-6 text-amber-400"
                />

                <h1 className="text-4xl md:text-6xl font-bold text-[#875365]">
                    365 Days of Happiness
                </h1>

                <p className="mt-6 text-lg text-[#967178]">
                    Because one birthday wish just didn't
                    seem enough.
                </p>
            </motion.div>
        </main>
    );
}

export default App;