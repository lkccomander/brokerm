import ContactForm from '../components/ContactForm';
import Footer from '../components/Footer';
import Seo from '../components/Seo';
import TopNavBar from '../components/TopNavBar';
import { useSiteLanguage } from '../hooks/useSiteLanguage';

export default function PropertyInquiry() {
  const { isEnglish } = useSiteLanguage();

  return (
    <>
      <Seo
        title={isEnglish ? 'Private property consultation | Broker Mike' : 'Consulta privada de propiedades | Broker Mike'}
        description={isEnglish
          ? 'Request a private consultation about a Broker Mike property.'
          : 'Solicite una consulta privada sobre una propiedad de Broker Mike.'}
        canonicalPath={isEnglish ? '/en/properties/' : '/propiedades/'}
        language={isEnglish ? 'en' : 'es'}
      />
      <TopNavBar />
      <main data-testid="property-inquiry-page">
        <ContactForm sectionId="contacto" />
      </main>
      <Footer />
    </>
  );
}
