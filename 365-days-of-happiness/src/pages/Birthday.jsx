import { useEffect, useState } from "react";

import { useOutletContext } from "react-router-dom";

import {
    Cake,
    Gift,
    PartyPopper,
    LockKeyhole,
    LoaderCircle
} from "lucide-react";

import {
    motion,
    useReducedMotion
} from "framer-motion";

import { supabase } from "../lib/supabase";

import BirthdayCountdown
    from "../components/BirthdayCountdown";

import useBirthdayCountdown
    from "../hooks/useBirthdayCountdown";

import "../styles/birthday.css";


function Birthday() {

    const { profile } = useOutletContext();

    const reducedMotion = useReducedMotion();

    const birthday = profile.journey_end_date;


    const {

        valid,

        isBirthday

    } = useBirthdayCountdown(birthday);


    const [message, setMessage] = useState(null);

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");


    // =====================================
    // LOAD FINAL BIRTHDAY MESSAGE
    // =====================================

    useEffect(() => {

        if (!isBirthday) {

            setMessage(null);
            setLoading(false);
            setError("");

            return;
        }

        let active = true;

        const loadMessage = async () => {

            setLoading(true);
            setError("");

            try {

                const { data, error } = await supabase
                    .from("birthday_messages")
                    .select("*")
                    .maybeSingle();

                if (error) {
                    throw error;
                }

                if (active) {
                    setMessage(data);
                }

            } catch (error) {

                if (active) {
                    setError(error.message);
                }

            } finally {

                if (active) {
                    setLoading(false);
                }

            }
        };

        loadMessage();

        return () => {
            active = false;
        };

    }, [isBirthday]);


    return (

        <motion.main

            className="birthday-page"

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
                duration: 0.6
            }}

        >

            <section className="birthday-heading">

                <motion.div

                    className="birthday-heading-icon"

                    animate={
                        reducedMotion
                            ? {}
                            : {
                                y: [0, -6, 0]
                            }
                    }

                    transition={{
                        duration: 4,
                        repeat: Infinity
                    }}

                >

                    {isBirthday ? (

                        <PartyPopper

                            size={54}

                            strokeWidth={1.4}

                        />

                    ) : (

                        <Cake

                            size={54}

                            strokeWidth={1.4}

                        />

                    )}

                </motion.div>


                <h1>

                    {isBirthday

                        ? "Happy Birthday, Narayani."

                        : "Another trip around the sun."

                    }

                </h1>


                <p>

                    {isBirthday

                        ? "A whole year of little moments, " +
                          "and here we are again."

                        : "Good things take time. " +
                          "Birthday cake is definitely one of them."

                    }

                </p>

            </section>


            {valid ? (

                <BirthdayCountdown

                    birthday={birthday}

                />

            ) : (

                <div className="birthday-surprise-card">

                    <p>
                        Your birthday countdown
                        is currently unavailable.
                    </p>

                </div>

            )}


            {/* Future birthday surprise */}

            {!isBirthday && valid && (

                <section className="birthday-surprise-card">

                    <Gift

                        size={34}

                        strokeWidth={1.5}

                        className="birthday-gift-icon"

                    />


                    <h2>

                        One last surprise awaits.

                    </h2>


                    <p>

                        Some things are worth waiting
                        an entire year for.

                    </p>


                    <div className="birthday-surprise-locked">

                        <LockKeyhole size={14} />

                        <span>
                            Opens on your next birthday
                        </span>

                    </div>

                </section>

            )}


            {/* Loading birthday message */}

            {isBirthday && loading && (

                <div className="birthday-surprise-card">

                    <LoaderCircle

                        size={30}

                        className="birthday-spinner"

                    />

                    <p>
                        Unwrapping your final surprise...
                    </p>

                </div>

            )}


            {/* Error */}

            {isBirthday && !loading && error && (

                <div

                    className="birthday-surprise-card"

                    role="alert"

                >

                    <p>
                        Your special message is temporarily
                        unavailable. Please try again later.
                    </p>

                </div>

            )}


            {/* Final birthday message */}

            {isBirthday &&
                !loading &&
                !error &&
                message && (

                    <motion.article

                        className="birthday-final-message"

                        initial={{
                            opacity: 0,
                            y: reducedMotion ? 0 : 18
                        }}

                        animate={{
                            opacity: 1,
                            y: 0
                        }}

                    >

                        <Gift

                            size={42}

                            strokeWidth={1.4}

                        />


                        <h2>

                            {message.title}

                        </h2>


                        <div className="birthday-letter">

                            {message.message}

                        </div>

                    </motion.article>

                )}


            {/* Birthday arrived but no final message available */}

            {isBirthday &&
                !loading &&
                !error &&
                !message && (

                    <section className="birthday-surprise-card">

                        <h2>Here's to another beautiful year.</h2>

                        <p>

                            May the next chapter bring you
                            happiness, good coffee and
                            everything you're working towards.

                        </p>

                    </section>

                )}

        </motion.main>
    );
}

export default Birthday;