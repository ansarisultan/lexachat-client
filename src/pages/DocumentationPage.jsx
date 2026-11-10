import React from 'react';
import PremiumNavbar from '../components/premium/PremiumNavbar';
import PremiumDocumentation from '../components/premium/PremiumDocumentation';
import PremiumFooter from '../components/premium/PremiumFooter';

const DocumentationPage = () => {
  return (
    <div className="premium-page min-h-screen font-sans selection:bg-cobalt-600/20 selection:text-cobalt-700 overflow-hidden bg-[#FAF9F6]">
      <PremiumNavbar />
      <main className="pt-8">
        <PremiumDocumentation />
      </main>
      <PremiumFooter />
    </div>
  );
};

export default DocumentationPage;

