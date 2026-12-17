import { useEffect, useState } from "react";


function getBirthdayTarget(birthday) {

    if (!birthday) {
        return null;
    }

    const value = String(birthday).trim();

    // PostgreSQL date values: YYYY-MM-DD.
    const target = /^\d{4}-\d{2}-\d{2}$/.test(value)

        ? new Date(
            `${value}T00:00:00+05:30`
        ).getTime()

        : new Date(value).getTime();

    return Number.isFinite(target)
        ? target
        : null;
}


function useBirthdayCountdown(birthday) {

    const target = getBirthdayTarget(birthday);

    const [now, setNow] = useState(Date.now);


    useEffect(() => {

        setNow(Date.now());

        if (target === null) {
            return;
        }

        const interval = setInterval(() => {

            setNow(Date.now());

        }, 1000);

        return () => clearInterval(interval);

    }, [target]);


    const remaining = target === null

        ? null

        : Math.max(0, target - now);


    const milliseconds = remaining ?? 0;


    const days = Math.floor(
        milliseconds / 86400000
    );

    const hours = Math.floor(
        (milliseconds / 3600000) % 24
    );

    const minutes = Math.floor(
        (milliseconds / 60000) % 60
    );

    const seconds = Math.floor(
        (milliseconds / 1000) % 60
    );


    return {

        target,

        valid: target !== null,

        remaining,

        days,

        hours,

        minutes,

        seconds,

        isBirthday:
            target !== null &&
            remaining === 0

    };
}

export default useBirthdayCountdown;