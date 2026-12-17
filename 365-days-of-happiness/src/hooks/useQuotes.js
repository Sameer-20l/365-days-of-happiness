import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

function useQuotes() {

    const [quotes, setQuotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        let active = true;

        const loadQuotes = async () => {

            try {

                const { data, error } = await supabase
                    .from("quotes")
                    .select(`
                        *,
                        quote_activity (
                            is_read,
                            is_favourite,
                            read_at
                        )
                    `)
                    .order("day_number", {
                        ascending: false
                    });

                if (error) throw error;

                if (!active) return;

                const formattedQuotes = data.map((quote) => ({

                    ...quote,

                    is_read:
                        quote.quote_activity?.[0]?.is_read
                        || false,

                    is_favourite:
                        quote.quote_activity?.[0]?.is_favourite
                        || false,

                    read_at:
                        quote.quote_activity?.[0]?.read_at
                        || null

                }));

                setQuotes(formattedQuotes);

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

        loadQuotes();

        return () => {
            active = false;
        };

    }, []);

    return {
        quotes,
        loading,
        error
    };
}

export default useQuotes;