import { useEffect } from 'react';
import FrostedHero from '../components/frosted/FrostedHero';
import FrostedFeatures from '../components/frosted/FrostedFeatures';
import FrostedFooter from '../components/frosted/FrostedFooter';

const ExperimentalLanding = () => {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'FuncLexa | Aero-Glass Experimental UI';
    return () => { document.title = previousTitle; };
  }, []);

  return (
    <main className="aero-page selection:bg-electric-cyan/30 selection:text-white">
      <FrostedHero />
      <FrostedFeatures />
      <FrostedFooter />
    </main>
  );
};

export default ExperimentalLanding;
