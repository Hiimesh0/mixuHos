import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ProductOverview } from './components/ProductOverview';
import { ModuleShowcase } from './components/ModuleShowcase';
import { FeatureHighlights } from './components/FeatureHighlights';
import { OperationalBenefits } from './components/OperationalBenefits';
import { DashboardPreview } from './components/DashboardPreview';
import { FAQSection } from './components/FAQSection';
import { ContactDemoModal } from './components/ContactDemoModal';
import { Footer } from './components/Footer';

export const App: React.FC = () => {
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);

  return (
    <div className="app">
      <Navbar onOpenDemo={() => setIsDemoModalOpen(true)} />

      <main>
        <Hero onOpenDemo={() => setIsDemoModalOpen(true)} />
        <ProductOverview />
        <ModuleShowcase onOpenDemo={() => setIsDemoModalOpen(true)} />
        <FeatureHighlights />
        <OperationalBenefits />
        <DashboardPreview />
        <FAQSection />
      </main>

      <ContactDemoModal
        isOpen={isDemoModalOpen}
        onClose={() => setIsDemoModalOpen(false)}
      />

      <Footer onOpenDemo={() => setIsDemoModalOpen(true)} />
    </div>
  );
};

export default App;
