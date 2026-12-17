import { useEffect, useState, useRef } from "react";

import {
    NavLink,
    Outlet,
    Link,
    useLocation
} from "react-router-dom";

import {
    Sun,
    BookOpen,
    Heart,
    Cake,
    Settings,
    Menu,
    LoaderCircle,
    AlertCircle
} from "lucide-react";

import { supabase } from "../../lib/supabase";
import BirthdayCountdown from "../BirthdayCountdown";

import "../../styles/layout.css";


const navigation = [

    {
        name: "Home",
        path: "/",
        icon: Sun
    },

    {
        name: "Past surprises",
        path: "/history",
        icon: BookOpen
    },

    {
        name: "Favourite memories",
        path: "/favourites",
        icon: Heart
    },

    {
        name: "Birthday countdown",
        path: "/birthday",
        icon: Cake
    },

    {
        name: "Preferences",
        path: "/preferences",
        icon: Settings
    }

];


function AppLayout() {

    const location = useLocation();

    const menuRef = useRef(null);

    const [session, setSession] = useState(undefined);
    const [profile, setProfile] = useState(null);
    const [error, setError] = useState("");


    // =====================================
    // AUTHENTICATION
    // =====================================

    useEffect(() => {

        const {
            data: { subscription }
        } = supabase.auth.onAuthStateChange(
            (_event, currentSession) => {
                setSession(currentSession);
            }
        );

        return () => subscription.unsubscribe();

    }, []);


    const userId = session?.user?.id;


    // =====================================
    // LOAD USER PROFILE
    // =====================================

    useEffect(() => {

        if (!userId) {

            setProfile(null);
            setError("");

            return;
        }

        let active = true;

        setProfile(null);
        setError("");

        const loadProfile = async () => {

            const { data, error } = await supabase
                .from("profiles")
                .select("*")
                .eq("id", userId)
                .single();

            if (!active) {
                return;
            }

            if (error) {

                setError(error.message);

            } else {

                setProfile(data);

            }
        };

        loadProfile();

        return () => {
            active = false;
        };

    }, [userId]);


    // =====================================
    // CLOSE MENU AFTER NAVIGATION
    // =====================================

    useEffect(() => {

        if (menuRef.current) {
            menuRef.current.open = false;
        }

    }, [location.pathname]);


    // =====================================
    // CLOSE MENU ON OUTSIDE CLICK
    // =====================================

    useEffect(() => {

        const handleOutsideClick = (event) => {

            if (
                menuRef.current &&
                !menuRef.current.contains(event.target)
            ) {

                menuRef.current.open = false;

            }
        };

        const handleKeyDown = (event) => {

            if (
                event.key === "Escape" &&
                menuRef.current?.open
            ) {

                menuRef.current.open = false;

                menuRef.current
                    .querySelector("summary")
                    ?.focus();

            }
        };

        document.addEventListener(
            "pointerdown",
            handleOutsideClick
        );

        document.addEventListener(
            "keydown",
            handleKeyDown
        );

        return () => {

            document.removeEventListener(
                "pointerdown",
                handleOutsideClick
            );

            document.removeEventListener(
                "keydown",
                handleKeyDown
            );

        };

    }, []);


    // =====================================
    // SESSION LOADING
    // =====================================

    if (session === undefined) {

        return (

            <main className="layout-state">

                <LoaderCircle
                    size={40}
                    className="layout-spinner"
                />

                <h2>Loading happiness...</h2>

            </main>
        );
    }


    // =====================================
    // NO ACTIVE SESSION
    // =====================================

    if (!session) {

        return (

            <main className="layout-state">

                <div className="layout-state-icon">
                    <Sun size={56} strokeWidth={1.5} />
                </div>

                <h1>
                    365 Days of Happiness
                </h1>

                <p>
                    Open your latest happiness email
                    to continue.
                </p>

                <span className="layout-state-note">
                    A little Khushi, every day.
                </span>

            </main>
        );
    }


    // =====================================
    // PROFILE ERROR
    // =====================================

    if (error) {

        return (

            <main className="layout-state">

                <AlertCircle size={42} />

                <h2>A little unexpected hiccup.</h2>

                <p>{error}</p>

            </main>
        );
    }


    // =====================================
    // PROFILE LOADING
    // =====================================

    if (!profile || profile.id !== userId) {

        return (

            <main className="layout-state">

                <LoaderCircle
                    size={40}
                    className="layout-spinner"
                />

                <h2>Preparing your journey...</h2>

            </main>
        );
    }


    // =====================================
    // ACTIVATION VERIFICATION
    // =====================================

    if (!profile.is_activated) {

        return (

            <main className="layout-state">

                <Sun size={52} />

                <h2>Your surprise awaits.</h2>

                <p>
                    Please activate your original
                    birthday invitation.
                </p>

            </main>
        );
    }


    const isHomePage =
        location.pathname === "/";

    const isQuotePage =
        location.pathname.startsWith("/quote/");


    // =====================================
    // MAIN APPLICATION LAYOUT
    // =====================================

    return (

        <div className="happiness-layout">

            {/* Shared minimal header */}

            <header className="happiness-header">

                <div className="happiness-header-inner">

                    <Link
                        to="/"
                        className="happiness-brand"
                    >

                        <Sun
                            size={23}
                            strokeWidth={1.6}
                        />

                        <span>
                            365 Days of Happiness
                        </span>

                    </Link>


                    <details
                        ref={menuRef}
                        className="happiness-navigation"
                    >

                        <summary
                            className="happiness-menu-toggle"
                            aria-label="Open navigation menu"
                        >

                            <Menu size={24} />

                        </summary>


                        <nav
                            className="happiness-menu"
                            aria-label="Main navigation"
                        >

                            {navigation.map((item) => (

                                <NavLink

                                    key={item.path}

                                    to={item.path}

                                    end={item.path === "/"}

                                    onClick={() => {

                                        if (menuRef.current) {
                                            menuRef.current.open = false;
                                        }

                                    }}

                                    className={({ isActive }) =>

                                        `happiness-menu-item ${
                                            isActive
                                                ? "active"
                                                : ""
                                        }`

                                    }
                                >

                                    <item.icon
                                        size={19}
                                        strokeWidth={1.8}
                                    />

                                    <span>
                                        {item.name}
                                    </span>

                                </NavLink>

                            ))}

                        </nav>

                    </details>

                </div>

            </header>


            {/* Page content */}

            <div
                className={
                    isQuotePage
                        ? "happiness-content quote-full-width"
                        : "happiness-content"
                }
            >

                <Outlet context={{ profile, setProfile }} />

            </div>


            {/* Countdown only on home page */}

            {isHomePage && profile.journey_end_date && (

                <div className="happiness-home-countdown">

                    <BirthdayCountdown
                        birthday={profile.journey_end_date}
                        compact={true}
                    />

                </div>

            )}


            {/* Minimal footer */}

            {!isQuotePage && (

                <footer className="happiness-footer">

                    A little Khushi, every day.

                </footer>

            )}

        </div>
    );
}

export default AppLayout;