import { useState } from 'react';
import { AdminConsoleModal } from './components/AdminConsoleModal';
import { AuthModal, AuthModalTab } from './components/AuthModal';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { ProductsSection } from './components/ProductsSection';
import { ServicesSection } from './components/ServicesSection';
import { SymptomGuideSection } from './components/SymptomGuideSection';
import { WalletSection } from './components/WalletSection';
import { WorkflowSection } from './components/WorkflowSection';
import { ServiceId } from './data/tartechData';

export default function App() {
  const [selectedService, setSelectedService] = useState<ServiceId>('repair');
  const [prefilledSymptom, setPrefilledSymptom] = useState<string>('');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<AuthModalTab>('member');
  const [adminConsoleOpen, setAdminConsoleOpen] = useState(false);

  const openAuthModal = (tab: AuthModalTab = 'member') => {
    setAuthModalTab(tab);
    setAuthModalOpen(true);
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToContact = (serviceId?: ServiceId, symptomText?: string) => {
    if (serviceId) {
      setSelectedService(serviceId);
    }
    if (symptomText !== undefined) {
      setPrefilledSymptom(symptomText);
    }
    scrollToSection('contact');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#050A18] text-slate-100">
      <Navbar onOpenAuth={() => openAuthModal('member')} />
      <main className="flex-1">
        <HeroSection onSelectServiceForContact={(id) => scrollToContact(id)} />
        <ServicesSection onSelectService={(id) => scrollToContact(id)} />
        <ProductsSection
          onOpenAuth={() => openAuthModal('member')}
          onGoToTopup={() => scrollToSection('wallet')}
        />
        <WalletSection onOpenAuth={() => openAuthModal('member')} />
        <SymptomGuideSection
          onApplySymptom={(id, text) => scrollToContact(id, text)}
        />
        <WorkflowSection />
        <ContactSection
          preselectedService={selectedService}
          prefilledSymptom={prefilledSymptom}
          onOpenAuth={() => openAuthModal('member')}
        />
      </main>
      <Footer onOpenAdminLogin={() => openAuthModal('admin')} />

      <AuthModal
        open={authModalOpen}
        initialTab={authModalTab}
        onClose={() => setAuthModalOpen(false)}
        onOpenAdminConsole={() => setAdminConsoleOpen(true)}
      />

      <AdminConsoleModal
        open={adminConsoleOpen}
        onClose={() => setAdminConsoleOpen(false)}
      />
    </div>
  );
}
