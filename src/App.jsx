import './App.css'
import Navbar from './componates/Navbar'
import Hero from './componates/Hero'
import About from './componates/About'
import Services from './componates/Services'
import Classes from './componates/Classes'
import Trainers from './componates/Trainers'
import Pricing from './componates/Pricing'
import Testimonials from './componates/Testimonials'
import BMICalculator from './componates/BMICalculator'
import FAQ from './componates/FAQ'
import Contact from './componates/Contact'
import Footer from './componates/Footer'
import ScrollToTop from './componates/ScrollToTop'
import WhatsAppButton from './componates/WhatsAppButton'

function App() {
  return (
    <div className="app">
      <Navbar />
      <Hero />
      <About />
      <Services />
      <Classes />
      <Trainers />
      <Pricing />
      <Testimonials />
      <BMICalculator />
      <FAQ />
      <Contact />
      <Footer />
      <ScrollToTop />
      <WhatsAppButton />
    </div>
  )
}

export default App
