import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import {
    Heart,
    Sun,
    Check,
    Coffee,
    Sparkles,
    Flower2,
    Zap,
    LoaderCircle
} from "lucide-react";

import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

import { supabase } from "../lib/supabase";

import { getQuotePresentation } from "../utils/quoteTheme";

import "../styles/quote.css";

const quoteIcons = {
  sun: Sun,
  coffee: Coffee,
  sparkles: Sparkles,
  flower: Flower2,
  heart: Heart,
  zap: Zap,
};

function QuoteDetails() {
  const { id } = useParams();

  const reducedMotion = useReducedMotion();

  const [quote, setQuote] = useState(null);
  const [isRead, setIsRead] = useState(false);
  const [isFavourite, setIsFavourite] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // =====================================
  // LOAD QUOTE AND ACTIVITY
  // =====================================

  useEffect(() => {
    let active = true;

    const loadQuote = async () => {
      setLoading(true);
      setError("");
      setQuote(null);

      try {
        const { data, error } = await supabase
          .from("quotes")
          .select("*")
          .eq("id", id)
          .single();

        if (error) {
          throw error;
        }

        const { data: activity, error: activityError } = await supabase
          .from("quote_activity")
          .select("*")
          .eq("quote_id", id)
          .maybeSingle();

        if (activityError) {
          throw activityError;
        }

        if (active) {
          setQuote(data);

          setIsRead(activity?.is_read || false);

          setIsFavourite(activity?.is_favourite || false);
        }
      } catch (error) {
        if (active) {
          setError(
            "This quote is currently unavailable. " +
              "Open your latest daily email.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadQuote();

    return () => {
      active = false;
    };
  }, [id]);

  // =====================================
  // MARK AS READ
  // =====================================

  const markAsRead = async () => {
    if (!quote || isRead || saving) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      const { error } = await supabase.rpc("mark_quote_as_read", {
        p_quote_id: quote.id,
      });

      if (error) {
        throw error;
      }

      setIsRead(true);
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // TOGGLE FAVOURITE
  // =====================================

  const toggleFavourite = async () => {
    if (!quote || saving) {
      return;
    }

    setSaving(true);
    setError("");

    const nextFavourite = !isFavourite;

    try {
      const { error } = await supabase.rpc("set_quote_favourite", {
        p_quote_id: quote.id,
        p_is_favourite: nextFavourite,
      });

      if (error) {
        throw error;
      }

      setIsFavourite(nextFavourite);
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // LOADING STATE
  // =====================================

  if (loading) {
    return (
      <div className="quote-state">
        <LoaderCircle size={38} className="quote-loader" />

        <h2>A little happiness is on its way.</h2>

        <p>Loading your daily surprise...</p>
      </div>
    );
  }

  // =====================================
  // ERROR STATE
  // =====================================

  if (!quote) {
    return (
      <div className="quote-state">
        <Sun size={42} />

        <h2>A little cloud in the sunshine.</h2>

        <p>{error || "Quote unavailable"}</p>
      </div>
    );
  }

  // =====================================
  // DYNAMIC PRESENTATION
  // =====================================

  const presentation = getQuotePresentation(quote);

  const { theme, greeting, layout, symbol, category, closingMessage } =
    presentation;

  const QuoteIcon = quoteIcons[symbol] || Sun;

  const themeVariables = {
    "--quote-background": theme.background,

    "--quote-surface": theme.surface,

    "--quote-accent": theme.accent,

    "--quote-muted": theme.muted,

    "--quote-border": theme.border,
  };

  const initialAnimation = reducedMotion
    ? false
    : layout === "letter"
      ? {
          opacity: 0,
          y: 20,
          rotate: -1,
        }
      : layout === "editorial"
        ? {
            opacity: 0,
            x: -15,
          }
        : {
            opacity: 0,
            scale: 0.97,
          };

  // =====================================
  // MAIN UI
  // =====================================

  return (
    <main className="daily-quote-page" style={themeVariables}>
      <div className="quote-glow quote-glow-one" />

      <div className="quote-glow quote-glow-two" />

      <motion.div
        key={quote.id}
        className="daily-quote-container"
        initial={initialAnimation}
        animate={{
          opacity: 1,
          x: 0,
          y: 0,
          rotate: 0,
          scale: 1,
        }}
        transition={{
          duration: 0.6,
          ease: "easeOut",
        }}
      >
        {/* Minimal Header */}


        {/* Personalised Greeting */}

        <section className="quote-greeting">
          <p className="quote-day-number">
            DAY {String(quote.day_number).padStart(3, "0")} OF 365
          </p>

          <h1>{greeting}</h1>
        </section>

        {/* Dynamic Quote Card */}

        <article
          className={`
                        daily-quote-card
                        quote-layout-${layout}
                    `}
        >
          <div className="quote-card-header">
            <span className="quote-category-label">{theme.label}</span>

            <motion.button
              type="button"
              className="quote-favourite-button"
              onClick={toggleFavourite}
              disabled={saving}
              aria-label={
                isFavourite ? "Remove from favourites" : "Add to favourites"
              }
              aria-pressed={isFavourite}
              whileTap={reducedMotion ? {} : { scale: 0.85 }}
            >
              <Heart size={24} fill={isFavourite ? "currentColor" : "none"} />
            </motion.button>
          </div>

          <motion.div
            className="quote-symbol"
            animate={reducedMotion ? {} : { y: [0, -5, 0] }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <QuoteIcon size={42} strokeWidth={1.4} />
          </motion.div>

          <h2 className="quote-title">{quote.title}</h2>

          <p className="quote-main-text">
            {category === "GITA" ? quote.quote : `“${quote.quote}”`}
          </p>

          {category === "GITA" && (
            <p className="quote-attribution">
              An English paraphrase of Shri Krishna's teaching.
            </p>
          )}

          <div className="quote-divider">
            <span />

            <Heart size={11} />

            <span />
          </div>

          <p className="quote-message">{quote.message}</p>

          <motion.button
            type="button"
            className={`
                            quote-read-button
                            ${isRead ? "quote-read-complete" : ""}
                        `}
            onClick={markAsRead}
            disabled={isRead || saving}
            whileTap={reducedMotion || isRead ? {} : { scale: 0.98 }}
          >
            {isRead && <Check size={18} />}

            {isRead ? "Happiness received" : quote.button_text}
          </motion.button>

          <AnimatePresence>
            {isRead && (
              <motion.div
                className="quote-read-confirmation"
                role="status"
                initial={{
                  opacity: 0,
                  y: reducedMotion ? 0 : 8,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
              >
                {quote.read_confirmation}
              </motion.div>
            )}
          </AnimatePresence>

          {error && (
            <p className="quote-error-message" role="alert">
              {error}
            </p>
          )}
        </article>

        {/* Personalised Closing */}

        <AnimatePresence>
          {isRead && (
            <motion.footer
              className="quote-closing"
              initial={{
                opacity: 0,
                y: reducedMotion ? 0 : 10,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.5,
              }}
            >
              <p>{closingMessage}</p>

              <span>— A little Khushi, every day.</span>
            </motion.footer>
          )}
        </AnimatePresence>
      </motion.div>
    </main>
  );
}

export default QuoteDetails;
