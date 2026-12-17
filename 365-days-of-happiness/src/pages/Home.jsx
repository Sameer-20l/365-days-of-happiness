import {
    Link,
    useOutletContext
} from "react-router-dom";

import {
    Sun,
    Mail,
    MailOpen,
    ArrowRight,
    CheckCircle,
    Clock,
    LoaderCircle,
    AlertCircle
} from "lucide-react";

import {
    motion,
    useReducedMotion
} from "framer-motion";

import useQuotes from "../hooks/useQuotes";

import {
    getJourneyProgress
} from "../utils/dateUtils";

import {
    getQuotePresentation
} from "../utils/quoteTheme";

import "../styles/home.css";


const dailyIntroductions = [

    "Whatever today brings, here's a little something good to begin with.",

    "Let's make a little room for happiness today.",

    "Before the world gets busy, take a moment for yourself.",

    "One morning, one little surprise, and hopefully one smile.",

    "A fresh day, a fresh thought, and probably some coffee.",

    "Your morning deserves something better than unnecessary overthinking.",

    "Somewhere between work and coffee, don't forget to smile.",

    "Not every morning needs a grand plan. Sometimes a little happiness is enough.",

    "Here's to a day that's a little kinder than yesterday.",

    "Take a moment. The rest of the world can wait."

];


const surpriseMessages = [

    "Could be wisdom. Could be nonsense. Only one way to find out.",

    "A little something has been prepared especially for you.",

    "Today's surprise passed the initial HR screening round.",

    "No spoilers. That would ruin all the fun.",

    "Your daily delivery of happiness has arrived.",

    "Possibly meaningful. Possibly ridiculous. Definitely intended to make you smile."

];


function Home() {

    const { profile } = useOutletContext();

    const reducedMotion = useReducedMotion();

    const {
        quotes,
        loading,
        error
    } = useQuotes();

    const {
        currentDay,
        totalDays
    } = getJourneyProgress(profile);


    // Only select today's eligible quote.
    const todayQuote = quotes.find(
        (quote) =>
            quote.day_number === currentDay
    );


    // =====================================
    // DAILY PERSONALISATION
    // =====================================

    const day = Math.max(
        1,
        Number(currentDay) || 1
    );

    const greeting =
        currentDay === 0

            ? "Hello, Khushi."

            : getQuotePresentation({
                day_number: day
            }).greeting;


    const introduction =
        dailyIntroductions[
            (day - 1) %
            dailyIntroductions.length
        ];


    const surpriseMessage =
        surpriseMessages[
            (day - 1) %
            surpriseMessages.length
        ];


    return (

        <motion.main

            className="happiness-home"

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

            {/* Personalised greeting */}

            <section className="home-greeting">

                <motion.div

                    className="home-sun"

                    animate={
                        reducedMotion
                            ? {}
                            : {
                                y: [0, -6, 0]
                            }
                    }

                    transition={{
                        duration: 4,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}

                >

                    <Sun
                        size={52}
                        strokeWidth={1.4}
                    />

                </motion.div>


                <h1>
                    {greeting}
                </h1>


                <p>
                    {introduction}
                </p>

            </section>


            {/* Daily surprise card */}

            <section className="home-surprise-card">

                {currentDay > 0 && (

                    <p className="home-day-label">

                        DAY {
                            String(currentDay)
                                .padStart(3, "0")
                        } OF {totalDays}

                    </p>

                )}


                {/* Loading */}

                {loading ? (

                    <div className="home-surprise-state">

                        <LoaderCircle
                            size={36}
                            className="home-spinner"
                        />

                        <h2>
                            Preparing your surprise...
                        </h2>

                        <p>
                            Happiness takes a little preparation.
                        </p>

                    </div>

                ) : error ? (

                    /* Error */

                    <div className="home-surprise-state">

                        <AlertCircle size={38} />

                        <h2>
                            A little unexpected hiccup.
                        </h2>

                        <p>
                            Today's happiness is temporarily
                            unavailable. Please try again later.
                        </p>

                    </div>

                ) : todayQuote ? (

                    /* Today's quote is available */

                    <>

                        <motion.div

                            className="home-envelope"

                            animate={
                                reducedMotion
                                    ? {}
                                    : {
                                        rotate: [0, -4, 4, 0]
                                    }
                            }

                            transition={{
                                duration: 5,
                                repeat: Infinity,
                                ease: "easeInOut"
                            }}

                        >

                            {todayQuote.is_read ? (

                                <MailOpen
                                    size={42}
                                    strokeWidth={1.4}
                                />

                            ) : (

                                <Mail
                                    size={42}
                                    strokeWidth={1.4}
                                />

                            )}

                        </motion.div>


                        <h2>

                            {todayQuote.is_read

                                ? "A little happiness worth revisiting."

                                : "You've got a little happiness waiting."
                            }

                        </h2>


                        <p className="home-surprise-description">

                            {todayQuote.is_read

                                ? "Good things deserve a second reading."

                                : surpriseMessage
                            }

                        </p>


                        {todayQuote.is_read && (

                            <div className="home-read-status">

                                <CheckCircle size={16} />

                                <span>
                                    Today's happiness received
                                </span>

                            </div>

                        )}


                        <Link

                            to={`/quote/${todayQuote.id}`}

                            className="home-surprise-button"

                        >

                            <span>

                                {todayQuote.is_read

                                    ? "Revisit today's surprise"

                                    : "Open today's surprise"
                                }

                            </span>

                            <ArrowRight size={19} />

                        </Link>

                    </>

                ) : currentDay === 0 ? (

                    /* Journey activated, awaiting first quote */

                    <>

                        <div className="home-envelope">

                            <Clock
                                size={42}
                                strokeWidth={1.4}
                            />

                        </div>


                        <h2>
                            Good things are worth waiting for.
                        </h2>


                        <p className="home-surprise-description">

                            Your first little surprise will arrive
                            tomorrow morning at 7:30 AM IST.

                        </p>


                        <p className="home-waiting-note">

                            Until then, enjoy being the birthday girl.

                        </p>

                    </>

                ) : (

                    /* No eligible quote today */

                    <>

                        <div className="home-envelope">

                            <Sun
                                size={42}
                                strokeWidth={1.4}
                            />

                        </div>


                        <h2>
                            No new surprise just yet.
                        </h2>


                        <p className="home-surprise-description">

                            While you wait, there's always a
                            little happiness in yesterday's memories.

                        </p>


                        <Link

                            to="/history"

                            className="home-surprise-button"

                        >

                            <span>Revisit past surprises</span>

                            <ArrowRight size={19} />

                        </Link>

                    </>

                )}

            </section>

        </motion.main>
    );
}

export default Home;
