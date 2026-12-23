import { Hero } from './Hero'
import { Closing, Faq, HowItWorks, LandingFooter, LandingHeader, Points, Price } from './sections'

import { FridgeSurface } from '@/components/fridge/FridgeSurface'

import './landing.css'

/**
 * The public page a visitor sees before signing up (docs/design/screens/landing.md): an
 * example board to try at the top, then how it works, the points, the price and the
 * questions, in the order the doubts come up.
 */
export function LandingPage() {
  return (
    <FridgeSurface className="fr-landing">
      <LandingHeader />
      <main>
        <Hero />
        <HowItWorks />
        <Points />
        <Price />
        <Faq />
        <Closing />
      </main>
      <LandingFooter />
    </FridgeSurface>
  )
}
