import { Departments } from '../../components/public/Departments'
import { FeatureOverview } from '../../components/public/FeatureOverview'
import { LandingHero } from '../../components/public/LandingHero'
import { SecurityOverview } from '../../components/public/SecurityOverview'
import { SigningSteps } from '../../components/public/SigningSteps'

export function LandingPage() {
  return (
    <>
      <LandingHero />
      <SigningSteps />
      <FeatureOverview />
      <Departments />
      <SecurityOverview />
    </>
  )
}
