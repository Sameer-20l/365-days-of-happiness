import { useState } from "react";
import { Link } from "react-router-dom";

import {
    Heart,
    BookOpen,
    ArrowRight,
    Mail,
    CheckCircle,
    LoaderCircle,
    AlertCircle
} from "lucide-react";

import {
    motion,
    useReducedMotion
} from "framer-motion";

import useQuotes from "../hooks/useQuotes";

import {
    getQuotePresentation
} from "../utils/quoteTheme";

import "../styles/archive.css";


const PAGE_SIZE = 12;


function QuoteArchive({ favouritesOnly = false }) {

    const { quotes, loading, error } = useQuotes();

    const reducedMotion = useReducedMotion();

    const [filter, setFilter] = useState("all");

    const [visibleCount, setVisibleCount] =
        useState(PAGE_SIZE);


    // =====================================
    // FILTER AND SORT QUOTES
    // =====================================

    const filteredQuotes = quotes

        .filter((quote) => {

            if (
                favouritesOnly &&
                !quote.is_favourite
            ) {
                return false;
            }

            if (filter === "read") {
                return quote.is_read;
            }

            if (filter === "unread") {
                return !quote.is_read;
            }

            return true;

        })

        .sort(
            (a, b) =>
                b.day_number - a.day_number
        );


    const visibleQuotes =
        filteredQuotes.slice(0, visibleCount);


    const changeFilter = (value) => {

        setFilter(value);

        setVisibleCount(PAGE_SIZE);

    };


    return (

        <motion.main

            className="happiness-archive"

            initial={
                reducedMotion
                    ? false
                    : {
                        opacity: 0,
                        y: 14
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

            {/* Archive heading */}

            <section className="archive-heading">

                <div className="archive-heading-icon">

                    {favouritesOnly ? (

                        <Heart
                            size={36}
                            strokeWidth={1.4}
                        />

                    ) : (

                        <BookOpen
                            size={36}
                            strokeWidth={1.4}
                        />

                    )}

                </div>


                <h1>

                    {favouritesOnly

                        ? "Close to your heart."

                        : "Little moments, kept."

                    }

                </h1>


                <p>

                    {favouritesOnly

                        ? "A little collection of things " +
                          "that stayed with you."

                        : "A collection of things that once " +
                          "made your day a little brighter."

                    }

                </p>

            </section>


            {/* Read and unread filters */}

            {!favouritesOnly && (

                <div

                    className="archive-filters"

                    role="group"

                    aria-label="Filter past surprises"

                >

                    {[
                        {
                            value: "all",
                            label: "All"
                        },
                        {
                            value: "read",
                            label: "Read"
                        },
                        {
                            value: "unread",
                            label: "Unread"
                        }

                    ].map((item) => (

                        <button

                            key={item.value}

                            type="button"

                            onClick={() =>
                                changeFilter(item.value)
                            }

                            aria-pressed={
                                filter === item.value
                            }

                            className={
                                `archive-filter ${
                                    filter === item.value
                                        ? "active"
                                        : ""
                                }`
                            }

                        >

                            {item.label}

                        </button>

                    ))}

                </div>

            )}


            {/* Loading state */}

            {loading && (

                <div className="archive-state">

                    <LoaderCircle

                        size={34}

                        className="archive-spinner"

                    />

                    <p>
                        Gathering your little moments...
                    </p>

                </div>

            )}


            {/* Error state */}

            {!loading && error && (

                <div
                    className="archive-state"
                    role="alert"
                >

                    <AlertCircle size={36} />

                    <h2>
                        A little hiccup.
                    </h2>

                    <p>
                        Your collection is temporarily
                        unavailable. Please try again later.
                    </p>

                </div>

            )}


            {/* Empty state */}

            {!loading &&
                !error &&
                !filteredQuotes.length && (

                <div className="archive-state">

                    {favouritesOnly ? (

                        <Heart size={44} strokeWidth={1.3} />

                    ) : (

                        <Mail size={44} strokeWidth={1.3} />

                    )}


                    <h2>

                        {favouritesOnly

                            ? "Nothing saved just yet."

                            : "Nothing to revisit just yet."

                        }

                    </h2>


                    <p>

                        {favouritesOnly

                            ? "The little things worth keeping " +
                              "will find their way here."

                            : "More happiness is on its way. " +
                              "Good memories take time."

                        }

                    </p>

                </div>

            )}


            {/* Journal cards */}

            {!loading && !error && (

                <div className="archive-grid">

                    {visibleQuotes.map((quote, index) => {

                        const {
                            theme
                        } = getQuotePresentation(quote);


                        // Unread quotes use a neutral theme
                        // to avoid revealing their category.

                        const cardTheme = quote.is_read

                            ? theme

                            : {
                                background: "#ffffff",
                                accent: "#ae7380",
                                muted: "#80665d",
                                border: "#e9ded7"
                            };


                        const cardVariables = {

                            "--archive-card-background":
                                cardTheme.background,

                            "--archive-card-accent":
                                cardTheme.accent,

                            "--archive-card-muted":
                                cardTheme.muted,

                            "--archive-card-border":
                                cardTheme.border

                        };


                        return (

                            <motion.div

                                key={quote.id}

                                className="archive-entry"

                                initial={
                                    reducedMotion
                                        ? false
                                        : {
                                            opacity: 0,
                                            y: 12
                                        }
                                }

                                animate={{
                                    opacity: 1,
                                    y: 0
                                }}

                                transition={{
                                    duration: 0.35,
                                    delay: Math.min(
                                        index * 0.025,
                                        0.2
                                    )
                                }}

                            >

                                <Link

                                    to={`/quote/${quote.id}`}

                                    className="archive-card"

                                    style={cardVariables}

                                >

                                    <div className="archive-card-header">

                                        <span className="archive-day">

                                            DAY {
                                                String(
                                                    quote.day_number
                                                ).padStart(3, "0")
                                            }

                                        </span>


                                        <div className="archive-card-icons">

                                            {quote.is_favourite && (

                                                <Heart

                                                    size={17}

                                                    fill="currentColor"

                                                    aria-label="Favourite"

                                                />

                                            )}


                                            {quote.is_read ? (

                                                <CheckCircle

                                                    size={18}

                                                    aria-label="Read"

                                                />

                                            ) : (

                                                <Mail

                                                    size={18}

                                                    aria-label="Unread"

                                                />

                                            )}

                                        </div>

                                    </div>


                                    <h2>

                                        {quote.is_read

                                            ? quote.title

                                            : "An unopened little surprise."

                                        }

                                    </h2>


                                    <p className="archive-card-text">

                                        {quote.is_read

                                            ? quote.quote

                                            : "Something good is waiting " +
                                              "to be discovered."

                                        }

                                    </p>


                                    <div className="archive-card-footer">

                                        <span>

                                            {quote.is_read

                                                ? "Revisit this moment"

                                                : "Unwrap the surprise"

                                            }

                                        </span>


                                        <ArrowRight size={17} />

                                    </div>

                                </Link>

                            </motion.div>

                        );

                    })}

                </div>

            )}


            {/* Show additional past quotes */}

            {!loading &&
                !error &&
                visibleCount < filteredQuotes.length && (

                <div className="archive-load-more">

                    <button

                        type="button"

                        onClick={() =>

                            setVisibleCount(
                                (current) =>
                                    current + PAGE_SIZE
                            )

                        }

                    >

                        Discover more little moments

                    </button>

                    <span>

                        Showing {visibleQuotes.length} of{" "}
                        {filteredQuotes.length} moments

                    </span>

                </div>

            )}

        </motion.main>
    );
}

export default QuoteArchive;