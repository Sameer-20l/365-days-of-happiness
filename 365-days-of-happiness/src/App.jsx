import {
    HashRouter,
    Routes,
    Route
} from "react-router-dom";

import AppLayout from "./components/layout/AppLayout";

import Activation from "./pages/Activation";
import Welcome from "./pages/Welcome";
import OpenQuote from "./pages/OpenQuote";
import QuoteDetails from "./pages/QuoteDetails";
import Home from "./pages/Home";
import QuoteArchive from "./pages/QuoteArchive";
import Birthday from "./pages/Birthday";
import Preferences from "./pages/Preferences";


function App() {

    return (

        <HashRouter>

            <Routes>

                {/* Public routes */}

                <Route
                    path="/activate"
                    element={<Activation />}
                />

                <Route
                    path="/welcome"
                    element={<Welcome />}
                />

                <Route
                    path="/open"
                    element={<OpenQuote />}
                />


                {/* Session-protected application routes */}

                <Route element={<AppLayout />}>

                    <Route
                        index
                        element={<Home />}
                    />

                    <Route
                        path="/quote/:id"
                        element={<QuoteDetails />}
                    />

                    <Route
                        path="/history"
                        element={
                            <QuoteArchive key="history" />
                        }
                    />

                    <Route
                        path="/favourites"
                        element={
                            <QuoteArchive
                                key="favourites"
                                favouritesOnly={true}
                            />
                        }
                    />

                    <Route
                        path="/birthday"
                        element={<Birthday />}
                    />

                    <Route
                        path="/preferences"
                        element={<Preferences />}
                    />

                </Route>

            </Routes>

        </HashRouter>

    );
}

export default App;