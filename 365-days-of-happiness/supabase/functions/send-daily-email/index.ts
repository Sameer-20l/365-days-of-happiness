import { createClient } from "npm:@supabase/supabase-js@2";
import nodemailer from "npm:nodemailer@7";
import { timingSafeEqual } from "node:crypto";


const getISTDate = () => {

    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const getPart = (type: string) =>
        parts.find((part) => part.type === type)!.value;

    return `${getPart("year")}-${getPart("month")}-${getPart("day")}`;
};


const differenceInDays = (
    start: string,
    end: string
) => {

    return Math.round(
        (Date.parse(end) - Date.parse(start))
        / 86400000
    );
};


const escapeHtml = (value: string) =>
    String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");


const generateAccessToken = async () => {

    const randomBytes = crypto.getRandomValues(
        new Uint8Array(32)
    );

    const token = Array.from(randomBytes)
        .map((byte) =>
            byte.toString(16).padStart(2, "0")
        )
        .join("");

    const hashBuffer = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(token)
    );

    const tokenHash = Array.from(
        new Uint8Array(hashBuffer)
    )
        .map((byte) =>
            byte.toString(16).padStart(2, "0")
        )
        .join("");

    return { token, tokenHash };
};


Deno.serve(async (req) => {

    if (req.method !== "POST") {
        return Response.json(
            { success: false },
            { status: 405 }
        );
    }


    // Authenticate scheduler request.

    const expectedSecret = Deno.env.get("CRON_SECRET");
    const receivedSecret = req.headers.get("x-cron-secret");

    const encoder = new TextEncoder();

    const expectedBytes = encoder.encode(
        expectedSecret || ""
    );

    const receivedBytes = encoder.encode(
        receivedSecret || ""
    );

    if (
        !expectedSecret ||
        !receivedSecret ||
        expectedBytes.length !== receivedBytes.length ||
        !timingSafeEqual(expectedBytes, receivedBytes)
    ) {
        return Response.json(
            {
                success: false,
                message: "Unauthorized"
            },
            { status: 401 }
        );
    }


    const supabase = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
        {
            auth: {
                persistSession: false,
                autoRefreshToken: false
            }
        }
    );


    let logId: number | null = null;
    let attempts = 0;
    let smtpStarted = false;


    try {

        const recipientEmail =
            Deno.env.get("DAILY_RECIPIENT_EMAIL");

        const smtpUser = Deno.env.get("SMTP_USER");
        const smtpPass = Deno.env.get("SMTP_PASS");
        const baseUrl = Deno.env.get("APP_BASE_URL");

        if (
            !recipientEmail ||
            !smtpUser ||
            !smtpPass ||
            !baseUrl
        ) {
            throw new Error("Email configuration missing");
        }


        // Fetch activated recipient.

        const { data: profile, error: profileError } =
            await supabase
                .from("profiles")
                .select("*")
                .eq("email", recipientEmail)
                .maybeSingle();

        if (profileError) throw profileError;

        if (
            !profile ||
            !profile.is_activated ||
            !profile.email_enabled
        ) {
            return Response.json({
                success: true,
                skipped: true,
                message: "Journey inactive or emails disabled"
            });
        }


        const today = getISTDate();


        // Resolve stale processing attempts conservatively.

        const { error: staleError } = await supabase
            .from("email_logs")
            .update({
                status: "UNKNOWN",
                error_message: "Previous execution timed out",
                updated_at: new Date().toISOString()
            })
            .eq("user_id", profile.id)
            .eq("status", "PROCESSING")
            .lt(
                "updated_at",
                new Date(Date.now() - 600000).toISOString()
            );

        if (staleError) throw staleError;


        // Activation day is Day 0.

        if (today <= profile.journey_start_date) {
            return Response.json({
                success: true,
                skipped: true,
                message: "First email scheduled for tomorrow"
            });
        }


        if (today > profile.journey_end_date) {
            return Response.json({
                success: true,
                skipped: true,
                message: "Journey completed"
            });
        }


        const dayNumber = differenceInDays(
            profile.journey_start_date,
            today
        );

        const isBirthday =
            today === profile.journey_end_date;

        const emailType = isBirthday
            ? "BIRTHDAY"
            : "DAILY";

        let quoteId: number | null = null;
        let subject = "";
        let preview = "";


        // Fetch today's content.

        if (isBirthday) {

            const { data, error } = await supabase
                .from("birthday_messages")
                .select("*")
                .eq("user_id", profile.id)
                .single();

            if (error || !data) {
                throw new Error("Birthday message missing");
            }

            subject = data.email_subject;

            preview =
                "Your year of happiness has reached a very special day!";

        } else {

            const { data: quote, error } = await supabase
                .from("quotes")
                .select("*")
                .eq("day_number", dayNumber)
                .single();

            if (error || !quote) {
                throw new Error(
                    `Quote not found for day ${dayNumber}`
                );
            }

            quoteId = quote.id;

            subject = quote.email_subject;

            preview = quote.email_preview ||
                "Today's little piece of wisdom awaits you.";
        }


        // Atomically reserve email delivery.

        const { data: claim, error: claimError } =
            await supabase.rpc(
                "claim_daily_email",
                {
                    p_user_id: profile.id,
                    p_quote_id: quoteId,
                    p_email_type: emailType,
                    p_scheduled_date: today
                }
            );

        if (claimError) throw claimError;

        if (!claim?.length) {
            return Response.json({
                success: true,
                skipped: true,
                message: "Email already processed or not eligible for retry"
            });
        }

        logId = claim[0].log_id;
        attempts = claim[0].attempt_number;


        // Generate secure access link.

        const { token, tokenHash } =
            await generateAccessToken();

        const { error: accessError } = await supabase
            .from("access_links")
            .insert({
                user_id: profile.id,
                quote_id: quoteId,
                link_type: isBirthday
                    ? "BIRTHDAY"
                    : "QUOTE",

                token_hash: tokenHash,

                expires_at: new Date(
                    Date.now() + 30 * 86400000
                ).toISOString()
            });

        if (accessError) throw accessError;


        const normalizedUrl =
            baseUrl.replace(/\/+$/, "");

        const quoteUrl =
            `${normalizedUrl}/#/open?token=${token}`;

        const preferencesUrl =
            `${quoteUrl}&view=preferences`;


        // Configure Gmail SMTP.

        const transporter = nodemailer.createTransport({

            host: Deno.env.get("SMTP_HOST")
                || "smtp.gmail.com",

            port: Number(
                Deno.env.get("SMTP_PORT") || 465
            ),

            secure: true,

            auth: {
                user: smtpUser,
                pass: smtpPass
            },

            connectionTimeout: 15000,
            greetingTimeout: 15000,
            socketTimeout: 20000
        });


        // Recheck email preference before sending.

        const { data: currentProfile, error: checkError } =
            await supabase
                .from("profiles")
                .select("email_enabled")
                .eq("id", profile.id)
                .single();

        if (checkError) throw checkError;

        if (!currentProfile.email_enabled) {

            const { error } = await supabase
                .from("email_logs")
                .update({
                    status: "FAILED",
                    error_message: "Recipient stopped emails",
                    next_retry_at: null,
                    updated_at: new Date().toISOString()
                })
                .eq("id", logId);

            if (error) throw error;

            return Response.json({
                success: true,
                skipped: true
            });
        }


        // Send personalized email.

        smtpStarted = true;

        const info = await transporter.sendMail({

            from: `"365 Days of Happiness" <${smtpUser}>`,

            to: recipientEmail,

            subject: subject.replace(/[\r\n]/g, " "),

            text: `
Good morning, ${profile.name}!

${preview}

Open your happiness delivery:
${quoteUrl}

Have a wonderful day!
Sameer

Email preferences:
${preferencesUrl}
            `.trim(),

            html: `
<div style="
    background:#faf3eb;
    padding:30px 15px;
    font-family:Arial,sans-serif;
    color:#503b3b;
">
    <div style="
        max-width:550px;
        margin:auto;
        background:white;
        padding:30px;
        border-radius:20px;
        text-align:center;
    ">

        <div style="font-size:50px;">☀️</div>

        <h2 style="color:#875365;">
            365 Days of Happiness
        </h2>

        <p style="color:#936c62;">
            ${isBirthday
                ? "A very special day!"
                : `DAY ${dayNumber}`}
        </p>

        <h3>
            Good morning, ${escapeHtml(profile.name)}!
        </h3>

        <p style="line-height:1.7;">
            ${escapeHtml(preview)}
        </p>

        <a
            href="${escapeHtml(quoteUrl)}"
            style="
                display:inline-block;
                background:#a35e70;
                color:white;
                padding:15px 25px;
                border-radius:12px;
                text-decoration:none;
                margin:20px 0;
                font-weight:bold;
            "
        >
            ${isBirthday
                ? "Open your birthday surprise"
                : "Unlock today's smile ♡"}
        </a>

        <p>Have a wonderful day!</p>

        <p style="color:#875365;">— Sameer</p>

        <hr style="
            border:none;
            border-top:1px solid #eee;
            margin-top:30px;
        ">

        <a
            href="${escapeHtml(preferencesUrl)}"
            style="font-size:12px;color:#999;"
        >
            Manage email preferences
        </a>

    </div>
</div>
            `
        });

        if (!info.accepted.length) {
            throw new Error("SMTP acceptance uncertain");
        }


        // Record successful SMTP acceptance.

        const { error: updateError } = await supabase
            .from("email_logs")
            .update({
                status: "SENT",
                message_id: info.messageId,
                sent_at: new Date().toISOString(),
                next_retry_at: null,
                updated_at: new Date().toISOString()
            })
            .eq("id", logId);

        if (updateError) throw updateError;


        return Response.json({
            success: true,
            message: "Email accepted by Gmail",
            dayNumber,
            emailType,
            messageId: info.messageId
        });


    } catch (error) {

        const smtpError = error as {
            message?: string;
            responseCode?: number;
        };

        const errorMessage =
            smtpError.message || "Unknown error";

        const responseCode = smtpError.responseCode;

        const definiteFailure =
            !smtpStarted || Boolean(responseCode);

        const retryable =
            !smtpStarted ||
            (
                responseCode !== undefined &&
                responseCode >= 400 &&
                responseCode < 500
            );

        if (logId !== null) {

            const { error: logError } = await supabase
                .from("email_logs")
                .update({

                    status: definiteFailure
                        ? "FAILED"
                        : "UNKNOWN",

                    error_message: errorMessage,

                    next_retry_at:
                        definiteFailure &&
                        retryable &&
                        attempts < 3

                        ? new Date(
                            Date.now() + 15 * 60000
                        ).toISOString()

                        : null,

                    updated_at: new Date().toISOString()

                })
                .eq("id", logId);

            if (logError) {
                console.error("Email log update failed");
            }
        }

        console.error("Daily email processing failed");

        return Response.json(
            {
                success: false,
                message: "Email processing failed"
            },
            { status: 500 }
        );
    }
});