export const getISTDate = () => {

    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const getPart = (type) =>
        parts.find((part) => part.type === type).value;

    return `${getPart("year")}-${getPart("month")}-${getPart("day")}`;
};


export const differenceInDays = (start, end) => {

    return Math.round(
        (Date.parse(end) - Date.parse(start))
        / 86400000
    );
};


export const getJourneyProgress = (profile) => {

    const totalDays = Math.max(
        0,
        differenceInDays(
            profile.journey_start_date,
            profile.journey_end_date
        ) - 1
    );

    const currentDay = Math.max(
        0,
        Math.min(
            totalDays,
            differenceInDays(
                profile.journey_start_date,
                getISTDate()
            )
        )
    );

    return {
        currentDay,
        totalDays,
        percentage: totalDays
            ? Math.round(currentDay / totalDays * 100)
            : 0
    };
};