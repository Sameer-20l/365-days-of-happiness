import { useEffect, useRef, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
    Sun,
    Sparkles,
    Heart,
    AlertCircle
} from "lucide-react";

import { supabase } from "../lib/supabase";
import "../styles/welcome.css";

function Activation() {

    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const token = searchParams.get("token");
    const reduceMotion = useReducedMotion();

    const [error, setError] = useState("");

    const requestRef = useRef(null);

    useEffect(() => {

        let active = true;

        setError("");

        const activateJourney = async () => {

            try {

                if (!token) {
                    throw new Error(
                        "Invalid invitation link."
                    );
                }

                // Avoid duplicate requests during React StrictMode.
                if (requestRef.current?.token !== token) {

                    requestRef.current = {
                        token,
                        promise: supabase.functions.invoke(
                            "activate-invitation",
                            {
                                body: { token }
                            }
                        )
                    };
                }

                const { data, error } =
                    await requestRef.current.promise;

                if (error || !data?.success) {
                    throw new Error(
                        "This invitation is invalid, expired, or temporarily unavailable."
                    );
                }

                if (active) {
                    navigate("/welcome", {
                        replace: true,
                        state: {
                            activated: true
                        }
                    });
                }

            } catch (err) {

                if (active) {
                    setError(
                        err.message ||
                        "Something went wrong. Please try again."
                    );
                }
            }
        };

        activateJourney();

        return () => {
            active = false;
        };

    }, [token, navigate]);

    return (

        <main className="activation-page">

            <div className="activation-decoration decoration-one" />
            <div className="activation-decoration decoration-two" />

            <motion.section
                className="activation-card"
                initial={
                    reduceMotion
                        ? false
                        : { opacity: 0, y: 24 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                aria-live="polite"
            >

                <div className="activation-brand">
                    <Heart size={16} />

                    <span>365 Days of Happiness</span>
                </div>

                {error ? (

                    <>
                        <div className="activation-error-icon">
                            <AlertCircle size={48} />
                        </div>

                        <h1>Oops! A little hiccup.</h1>

                        <p className="activation-description">
                            {error}
                        </p>

                        <p className="activation-caption">
                            Even happiness occasionally encounters
                            a technical issue.
                        </p>

                        <button
                            className="activation-button"
                            onClick={() => window.location.reload()}
                        >
                            Try again
                        </button>
                    </>

                ) : (

                    <>
                        <div className="activation-sun-wrapper">

                            <motion.div
                                className="activation-sun"
                                animate={
                                    reduceMotion
                                        ? {}
                                        : { rotate: 360 }
                                }
                                transition={{
                                    duration: 14,
                                    repeat: Infinity,
                                    ease: "linear"
                                }}
                            >
                                <Sun
                                    size={76}
                                    strokeWidth={1.5}
                                />
                            </motion.div>

                            <motion.div
                                className="activation-sparkle sparkle-left"
                                animate={
                                    reduceMotion
                                        ? {}
                                        : {
                                            y: [0, -10, 0],
                                            opacity: [0.5, 1, 0.5]
                                        }
                                }
                                transition={{
                                    duration: 3,
                                    repeat: Infinity
                                }}
                            >
                                <Sparkles size={24} />
                            </motion.div>

                            <motion.div
                                className="activation-sparkle sparkle-right"
                                animate={
                                    reduceMotion
                                        ? {}
                                        : {
                                            y: [0, 10, 0],
                                            opacity: [1, 0.5, 1]
                                        }
                                }
                                transition={{
                                    duration: 3.5,
                                    repeat: Infinity
                                }}
                            >
                                <Sparkles size={20} />
                            </motion.div>

                        </div>

                        <h1>
                            A little sunshine for you, Narayani.
                        </h1>

                        <p className="activation-description">
                            Currently gathering 365 days of
                            happiness, a few questionable jokes
                            and an unreasonable amount of coffee.
                        </p>

                        <div
                            className="activation-progress"
                            role="progressbar"
                            aria-label="Activating your happiness journey"
                        >
                            <div className="activation-progress-bar" />
                        </div>

                        <p className="activation-caption">
                            Preparing your happiness journey...
                        </p>
                    </>

                )}

                <footer className="activation-footer">
                    A little Khushi, every day.
                </footer>

            </motion.section>

        </main>
    );
}

export default Activation;