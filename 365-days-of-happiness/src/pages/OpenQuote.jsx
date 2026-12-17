import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { Sun } from "lucide-react";
import { supabase } from "../lib/supabase";

async function exchangeLink(token) {
  const { data, error } = await supabase.functions.invoke(
    "exchange-access-link",
    {
      body: { token },
    },
  );

  if (error || !data?.success) {
    throw new Error("Invalid or expired link");
  }

  // Automatically establish a Supabase session.
  // No code or password is entered by the recipient.

  const { error: authError } = await supabase.auth.verifyOtp({
    token_hash: data.tokenHash,
    type: "email",
  });

  if (authError) {
    throw authError;
  }

  return data;
}

function OpenQuote() {
  const [searchParams] = useSearchParams();

  const navigate = useNavigate();

  const token = searchParams.get("token");

  const view = searchParams.get("view");

  const requestRef = useRef(null);

  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    if (!requestRef.current || requestRef.current.token !== token) {
      requestRef.current = {
        token,
        promise: exchangeLink(token),
      };
    }

    requestRef.current.promise
      .then((data) => {
        if (view === "preferences") {
          navigate("/preferences", {
            replace: true,
          });
        } else if (data.linkType === "BIRTHDAY") {
          navigate("/birthday", {
            replace: true,
          });
        } else {
          navigate(`/quote/${data.quoteId}`, {
            replace: true,
          });
        }
      })
      .catch(() => {
        if (active) {
          setError(
            "This link is no longer available. Try opening your latest happiness email.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [token, navigate, view]);

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="text-center">
        <Sun size={64} className="mx-auto text-amber-400 mb-5" />

        <h1 className="text-3xl font-bold text-[#875365]">
          {error ? "A little hiccup!" : "Unwrapping today's happiness..."}
        </h1>

        {error && <p className="mt-4 text-gray-500">{error}</p>}
      </div>
    </main>
  );
}

export default OpenQuote;
