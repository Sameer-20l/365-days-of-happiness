import { useState } from "react";
import {
    motion,
    AnimatePresence,
    useReducedMotion
} from "framer-motion";

import { useLocation } from "react-router-dom";

import {
    Gift,
    PartyPopper,
    Mail,
    MailWarning,
    Heart,
    ArrowRight,
    Sparkles,
    Clock
} from "lucide-react";

import confetti from "canvas-confetti";

import "../styles/welcome.css";

const TOTAL_STEPS = 3;

function Welcome() {

    const location = useLocation();
    const reducedMotion = useReducedMotion();

    const [step, setStep] = useState(0);

    const activated = Boolean(
        location.state?.activated
    );

    const celebrate = () => {

        if (reducedMotion) {
            return;
        }

        confetti({
            particleCount: 120,
            spread: 85,
            startVelocity: 35,
            origin: { y: 0.65 },
            colors: [
                "#ae7380",
                "#d5a658",
                "#f2e7df",
                "#8b9d88",
                "#ffffff"
            ],
            disableForReducedMotion: true,
            zIndex: 9999
        });
    };

    const nextStep = () => {

        if (step >= TOTAL_STEPS - 1) {
            return;
        }

        const next = step + 1;

        setStep(next);

        if (next === TOTAL_STEPS - 1) {
            celebrate();
        }
    };

    const pageVariants = {

        initial: {
            opacity: 0,
            y: reducedMotion ? 0 : 20
        },

        animate: {
            opacity: 1,
            y: 0
        },

        exit: {
            opacity: 0,
            y: reducedMotion ? 0 : -20
        }
    };

    if (!activated) {

        return (
            <main className="welcome-page">

                <section className="welcome-card">

                    <div className="welcome-icon">
                        <Mail size={48} />
                    </div>

                    <h1>Your invitation awaits.</h1>

                    <p className="welcome-description">
                        Please open your original invitation
                        link from the birthday email.
                    </p>

                    <p className="welcome-subtitle">
                        Some surprises are worth waiting for.
                    </p>

                </section>

            </main>
        );
    }

    return (

        <main className="welcome-page">

            <div className="welcome-glow welcome-glow-one" />

            <div className="welcome-glow welcome-glow-two" />

            <motion.section
                className="welcome-card"
                initial={{
                    opacity: 0,
                    scale: reducedMotion ? 1 : 0.96
                }}
                animate={{
                    opacity: 1,
                    scale: 1
                }}
                transition={{ duration: 0.5 }}
            >

                <header className="welcome-brand">

                    <Heart size={15} />

                    <span>365 Days of Happiness</span>

                </header>

                <AnimatePresence mode="wait">

                    {step === 0 && (

                        <motion.div
                            key="birthday"
                            className="welcome-stage"
                            variants={pageVariants}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            transition={{ duration: 0.35 }}
                        >

                            <motion.div
                                className="welcome-icon"
                                animate={
                                    reducedMotion
                                        ? {}
                                        : {
                                            y: [0, -8, 0],
                                            rotate: [0, -4, 4, 0]
                                        }
                                }
                                transition={{
                                    duration: 4,
                                    repeat: Infinity
                                }}
                            >
                                <Gift
                                    size={64}
                                    strokeWidth={1.3}
                                />
                            </motion.div>

                            <h1>
                                Happy Birthday,
                                <span className="welcome-highlight">
                                    {" "}Narayani.
                                </span>
                            </h1>

                            <p className="welcome-description">

                                Most birthday gifts last for a day.

                                I thought you deserved one that
                                lasts a little longer.

                            </p>

                            <p className="welcome-subtitle">

                                One birthday.
                                A whole year of little surprises.

                            </p>

                            <button
                                className="welcome-button"
                                onClick={nextStep}
                            >
                                Unwrap your surprise

                                <ArrowRight size={18} />

                            </button>

                        </motion.div>
                    )}

                    {step === 1 && (

                        <motion.div
                            key="gift-reveal"
                            className="welcome-stage"
                            variants={pageVariants}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            transition={{ duration: 0.35 }}
                        >

                            <div className="welcome-icon">
                                <Sparkles
                                    size={60}
                                    strokeWidth={1.3}
                                />
                            </div>

                            <h1>
                                A little Khushi,
                                <span className="welcome-highlight">
                                    {" "}every day.
                                </span>
                            </h1>

                            <p className="welcome-description">

                                Because someone named Khushi
                                deserves a little extra happiness
                                every day.

                            </p>

                            <div className="welcome-message">

                                Every morning, you will receive
                                something to make you smile,
                                think, laugh or simply feel
                                a little better.

                            </div>

                            <div className="welcome-feature-list">

                                <div className="welcome-feature">
                                    ☀️ A little morning motivation
                                </div>

                                <div className="welcome-feature">
                                    ☕ Questionable humour and
                                    familiar memories
                                </div>

                                <div className="welcome-feature">
                                    🪷 A little wisdom and perspective
                                </div>

                            </div>

                            <p className="welcome-subtitle">

                                No meetings. No appraisals.
                                Absolutely no HR paperwork.

                            </p>

                            <button
                                className="welcome-button"
                                onClick={nextStep}
                            >
                                Let's get started

                                <ArrowRight size={18} />

                            </button>

                        </motion.div>
                    )}

                    {step === 2 && (

                        <motion.div
                            key="journey-start"
                            className="welcome-stage"
                            variants={pageVariants}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            transition={{ duration: 0.35 }}
                        >

                            <motion.div
                                className="welcome-icon"
                                initial={{
                                    scale: reducedMotion ? 1 : 0.5
                                }}
                                animate={{ scale: 1 }}
                                transition={{
                                    type: "spring",
                                    stiffness: 170
                                }}
                            >
                                <PartyPopper
                                    size={64}
                                    strokeWidth={1.4}
                                />
                            </motion.div>

                            <h1>
                                You're all set,
                                <span className="welcome-highlight">
                                    {" "}Khushi!
                                </span>
                            </h1>

                            <p className="welcome-description">

                                Your happiness subscription
                                is officially activated.

                                No hidden charges, no performance
                                reviews and definitely no renewal fees.

                            </p>

                            <div className="welcome-delivery-card">

                                <div className="welcome-info-icon">
                                    <Clock size={25} />
                                </div>

                                <h3>Every morning at 7:30 AM IST</h3>

                                <p>

                                    A little happiness will find
                                    its way into your inbox.

                                    Unlike most people, this
                                    application intends to be punctual.

                                </p>

                            </div>

                            <div className="welcome-spam-card">

                                <div className="welcome-info-icon">
                                    <MailWarning size={25} />
                                </div>

                                <h3>A tiny HR-related heads-up!</h3>

                                <p>

                                    Keep an eye on your spam folder.

                                    Apparently, even happiness can
                                    fail the initial screening round.

                                </p>

                            </div>

                            <div className="welcome-signature">

                                <Heart size={19} />

                                <p>
                                    I hope this little corner of
                                    the internet gives you something
                                    to smile about.
                                </p>

                                <p>See you in your inbox.</p>

                                <span>— Sameer</span>

                            </div>

                        </motion.div>
                    )}

                </AnimatePresence>

                <div
                    className="welcome-step-indicator"
                    aria-label={`Step ${step + 1} of ${TOTAL_STEPS}`}
                >

                    {Array.from(
                        { length: TOTAL_STEPS },
                        (_, index) => (

                            <span
                                key={index}
                                className={
                                    index === step
                                        ? "welcome-dot active"
                                        : "welcome-dot"
                                }
                            />

                        )
                    )}

                </div>

                <footer className="welcome-footer">
                    Made especially for you.
                </footer>

            </motion.section>

        </main>
    );
}

export default Welcome;