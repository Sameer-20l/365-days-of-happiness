import { Link } from "react-router-dom";

import {
    Cake,
    ArrowRight,
    PartyPopper
} from "lucide-react";

import useBirthdayCountdown
    from "../hooks/useBirthdayCountdown";

import "../styles/birthday.css";


function BirthdayCountdown({
    birthday,
    compact = false
}) {

    const {

        valid,

        days,

        hours,

        minutes,

        seconds,

        isBirthday

    } = useBirthdayCountdown(birthday);


    if (!valid) {
        return null;
    }


    const getMessage = () => {

        if (isBirthday) {
            return "Congratulations! Another successful trip around the Sun.";
        }

        if (days === 0) {
            return "Birthday loading... maturity not guaranteed.";
        }

        if (days <= 7) {
            return "Birthday week! Financial responsibility has left the chat.";
        }

        if (days <= 30) {
            return "Almost time to make unreasonable birthday demands.";
        }

        if (days <= 100) {
            return "Start preparing your birthday wishlist.";
        }

        return "Becoming older, wiser... allegedly.";
    };


    // =====================================
    // COMPACT HOME PAGE COUNTDOWN
    // =====================================

    if (compact) {

        return (

            <Link

                to="/birthday"

                className="birthday-compact"

            >

                <div className="birthday-compact-icon">

                    {isBirthday

                        ? <PartyPopper size={25} />

                        : <Cake size={25} />

                    }

                </div>


                <div className="birthday-compact-content">

                    <h3>

                        {isBirthday

                            ? "Your special day has arrived!"

                            : days === 0

                                ? "Less than a day to go!"

                                : `${days} ${
                                    days === 1
                                        ? "day"
                                        : "days"
                                } until more cake`

                        }

                    </h3>

                    <p>

                        {isBirthday

                            ? "One last surprise awaits."

                            : getMessage()

                        }

                    </p>

                </div>


                <ArrowRight

                    size={18}

                    className="birthday-compact-arrow"

                />

            </Link>

        );
    }


    // =====================================
    // FULL COUNTDOWN
    // =====================================

    return (

        <section className="birthday-countdown-card">

            {isBirthday ? (

                <>

                    <PartyPopper

                        size={56}

                        strokeWidth={1.4}

                        className="birthday-celebration-icon"

                    />

                    <h2 className="birthday-arrived-title">

                        The wait is over.

                    </h2>

                    <p className="birthday-countdown-note">

                        {getMessage()}

                    </p>

                </>

            ) : (

                <>

                    <p className="birthday-countdown-label">

                        UNTIL YOUR NEXT BIRTHDAY

                    </p>


                    <div className="birthday-main-number">

                        {String(days).padStart(2, "0")}

                    </div>


                    <p className="birthday-days-label">

                        {days === 1
                            ? "Day to go"
                            : "Days to go"
                        }

                    </p>


                    <div className="birthday-time-grid">

                        {[
                            {
                                label: "Hours",
                                value: hours
                            },
                            {
                                label: "Minutes",
                                value: minutes
                            },
                            {
                                label: "Seconds",
                                value: seconds
                            }

                        ].map((item) => (

                            <div

                                key={item.label}

                                className="birthday-time-unit"

                            >

                                <span>

                                    {String(item.value)
                                        .padStart(2, "0")}

                                </span>

                                <p>{item.label}</p>

                            </div>

                        ))}

                    </div>


                    <p className="birthday-countdown-note">

                        {getMessage()}

                    </p>

                </>

            )}

        </section>
    );
}

export default BirthdayCountdown;