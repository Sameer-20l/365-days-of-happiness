import { useState } from "react";

import { useOutletContext } from "react-router-dom";

import {
    Settings,
    Mail,
    Clock,
    CheckCircle,
    Heart,
    LoaderCircle
} from "lucide-react";

import {
    motion,
    useReducedMotion
} from "framer-motion";

import { supabase } from "../lib/supabase";

import "../styles/preferences.css";


function Preferences() {

    const {
        profile,
        setProfile
    } = useOutletContext();

    const reducedMotion = useReducedMotion();

    const enabled = Boolean(
        profile.email_enabled
    );

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");


    // =====================================
    // STOP DAILY EMAILS
    // =====================================

    const stopEmails = async () => {

        if (!enabled || loading) {
            return;
        }

        setLoading(true);
        setError("");

        try {

            const { error } = await supabase.rpc(
                "stop_daily_emails"
            );

            if (error) {
                throw error;
            }


            // Update the shared profile only after
            // Supabase confirms success.

            setProfile((previous) => {

                if (
                    !previous ||
                    previous.id !== profile.id
                ) {
                    return previous;
                }

                return {
                    ...previous,
                    email_enabled: false
                };

            });

        } catch (error) {

            setError(
                "We couldn't update your email preferences. " +
                "Please try again."
            );

        } finally {

            setLoading(false);

        }
    };


    return (

        <motion.main

            className="preferences-page"

            initial={
                reducedMotion
                    ? false
                    : {
                        opacity: 0,
                        y: 16
                    }
            }

            animate={{
                opacity: 1,
                y: 0
            }}

            transition={{
                duration: 0.5
            }}

        >

            {/* Page heading */}

            <section className="preferences-heading">

                <div className="preferences-heading-icon">

                    <Settings

                        size={38}

                        strokeWidth={1.4}

                    />

                </div>


                <h1>
                    Your happiness, your way.
                </h1>


                <p>

                    A gift should always feel like a gift,
                    never an obligation.

                </p>

            </section>


            {/* Email preferences */}

            <section className="preferences-card">

                <div className="preferences-card-header">

                    <div className="preferences-card-title">

                        <Mail

                            size={23}

                            strokeWidth={1.6}

                        />

                        <h2>
                            Daily happiness delivery
                        </h2>

                    </div>


                    <span

                        className={
                            `preferences-status ${
                                enabled
                                    ? "active"
                                    : "stopped"
                            }`
                        }

                    >

                        {enabled ? "Active" : "Stopped"}

                    </span>

                </div>


                <div className="preferences-delivery-time">

                    <div>

                        <Clock size={18} />

                        <span>Delivery time</span>

                    </div>

                    <strong>
                        7:30 AM IST
                    </strong>

                </div>


                {enabled ? (

                    <>

                        <p className="preferences-description">

                            You can stop receiving your daily
                            emails whenever you wish.

                            Your past surprises and favourite
                            memories will still be available.

                        </p>


                        <button

                            type="button"

                            className="preferences-stop-button"

                            onClick={stopEmails}

                            disabled={loading}

                        >

                            {loading && (

                                <LoaderCircle

                                    size={18}

                                    className="preferences-spinner"

                                />

                            )}

                            {loading

                                ? "Updating your preferences..."

                                : "Stop receiving daily emails"

                            }

                        </button>

                    </>

                ) : (

                    <motion.div

                        className="preferences-confirmation"

                        role="status"

                        initial={{
                            opacity: 0
                        }}

                        animate={{
                            opacity: 1
                        }}

                    >

                        <CheckCircle size={24} />


                        <div>

                            <h3>

                                Daily emails have been stopped.

                            </h3>


                            <p>

                                Your collection of little memories
                                is still here whenever you'd like
                                to revisit it.

                            </p>

                        </div>

                    </motion.div>

                )}


                {error && (

                    <p

                        className="preferences-error"

                        role="alert"

                    >

                        {error}

                    </p>

                )}

            </section>


            {/* Closing note */}

            <div className="preferences-closing">

                <Heart

                    size={20}

                    strokeWidth={1.5}

                />

                <p>

                    Your happiness matters more
                    than your subscription.

                </p>

            </div>

        </motion.main>
    );
}

export default Preferences;