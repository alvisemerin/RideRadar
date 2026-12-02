import { lazy, Suspense, useEffect } from "react";
import { Link, Route, Switch, useLocation } from "wouter";
import { Footer, Navbar } from "./components/Layout";
import Cities from "./pages/Cities";
import Compare from "./pages/Compare";
import Features from "./pages/Features";
import Garage from "./pages/Garage";
import Home from "./pages/Home";
import Privacy from "./pages/Privacy";

const BgObjects = lazy(() => import("./components/BgObjects"));

function ScrollToTop() {
  const [loc] = useLocation();
  useEffect(() => {
    if (!window.location.hash) window.scrollTo({ top: 0 });
    else document.querySelector(window.location.hash)?.scrollIntoView();
  }, [loc]);
  return null;
}

function NotFound() {
  return (
    <div className="bg-dusk grid min-h-[70vh] place-items-center px-6 pt-28 text-center">
      <div>
        <p className="font-display text-8xl font-extrabold text-gradient">404</p>
        <p className="mt-3 text-lg text-slate-600">Wrong turn. This road doesn't exist.</p>
        <Link href="/" className="bg-sunset mt-6 inline-block rounded-xl px-5 py-3 font-bold">Back to home</Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={null}><BgObjects /></Suspense>
      <Navbar />
      <main className="relative z-10">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/compare" component={Compare} />
          <Route path="/features" component={Features} />
          <Route path="/cities" component={Cities} />
          <Route path="/garage" component={Garage} />
          <Route path="/privacy" component={Privacy} />
          <Route component={NotFound} />
        </Switch>
      </main>
      <div className="relative z-10"><Footer /></div>
    </>
  );
}
