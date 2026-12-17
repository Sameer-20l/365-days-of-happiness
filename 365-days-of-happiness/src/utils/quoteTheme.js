export const quoteThemes = {

    PERSONAL: {
        background: "#f8edef",
        surface: "#fffafa",
        accent: "#ae7380",
        muted: "#986d7b",
        border: "#ebd9df",
        label: "A little nostalgia"
    },

    HUMOUR: {
        background: "#faf1df",
        surface: "#fffdf7",
        accent: "#a67e36",
        muted: "#8f7957",
        border: "#eee0c2",
        label: "Questionable wisdom"
    },

    WIT: {
        background: "#eaf0f8",
        surface: "#f8faff",
        accent: "#647fa5",
        muted: "#738399",
        border: "#dce5f1",
        label: "A little perspective"
    },

    MOTIVATION: {
        background: "#edf2e9",
        surface: "#fcfefb",
        accent: "#70866b",
        muted: "#768673",
        border: "#dee8d9",
        label: "A gentle reminder"
    },

    SELF_LOVE: {
        background: "#f0ebf8",
        surface: "#fdfaff",
        accent: "#9078b3",
        muted: "#8a7c9e",
        border: "#e6dcef",
        label: "A moment for yourself"
    },

    GITA: {
        background: "#fff3e2",
        surface: "#fffdf7",
        accent: "#b77a3b",
        muted: "#927b60",
        border: "#f0dfc4",
        label: "A moment of wisdom"
    },

    APPRECIATION: {
        background: "#f6eae2",
        surface: "#fffcf9",
        accent: "#b47e67",
        muted: "#967b70",
        border: "#ebdbd0",
        label: "Just a little reminder"
    }

};

const greetings = [
    "A little sunshine for you.",
    "Good morning, Khushi.",
    "Here's something to smile about.",
    "Hello, coffee enthusiast.",
    "Rise and shine.",
    "A little something for you.",
    "Good morning, Narayani.",
    "Hello, sunshine.",
    "A small pause from the chaos.",
    "Ready for today's little surprise?",
    "Hello, Ms. HR.",
    "A beautiful day to begin again.",
    "Hey, Khushi.",
    "Good morning, बाळ.",
    "Something good for your day.",
    "A moment just for you.",
    "Hello there, beautiful.",
    "Today's happiness has arrived.",
    "A fresh morning, Khushi.",
    "Your daily smile delivery."
];

const closingMessages = [
    "One day at a time. One smile at a time.",
    "Go make today a good one.",
    "That's enough unsolicited wisdom for today.",
    "May your coffee be good and your worries small.",
    "Take a little kindness with you today.",
    "A little Khushi, every day.",
    "No reply required. Just a little happiness.",
    "May today surprise you in a good way.",
    "Until the next little surprise.",
    "Somewhere, someone hopes your day goes well.",
    "Don't forget to be kind to yourself.",
    "Today doesn't have to be perfect to be beautiful."
];

export function getQuotePresentation(quote) {

    const day = Number(quote.day_number) || 1;

    const category = String(
        quote.category || "APPRECIATION"
    ).toUpperCase();

    const theme =
        quoteThemes[category] ||
        quoteThemes.APPRECIATION;

    const text = [
        quote.title,
        quote.quote,
        quote.message
    ].join(" ").toLowerCase();

    let symbol = "sun";

    if (category === "GITA") {

        symbol = "flower";

    } else if (
        /coffee|americano|hazelnut|café|cafe|huboho/.test(text)
    ) {

        symbol = "coffee";

    } else if (
        /fragrance|perfume|scent/.test(text)
    ) {

        symbol = "sparkles";

    } else if (
        /spider-man|spiderman|jean grey|superhero|multiverse/.test(text)
    ) {

        symbol = "zap";

    } else if (category === "PERSONAL") {

        symbol = "heart";

    } else if (category === "SELF_LOVE") {

        symbol = "flower";

    } else if (category === "MOTIVATION") {

        symbol = "sun";

    } else if (category === "WIT") {

        symbol = "sparkles";

    }

    const layouts = [
        "classic",
        "letter",
        "editorial"
    ];

    return {

        theme,

        category,

        symbol,

        greeting:
            greetings[(day - 1) % greetings.length],

        closingMessage:
            closingMessages[
                (day - 1) % closingMessages.length
            ],

        layout:
            category === "GITA"
                ? "classic"
                : layouts[(day - 1) % layouts.length]

    };
}