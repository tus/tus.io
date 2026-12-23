import transloaditLogo from '@/assets/transloadit.png'

export type SponsorTier = 'gold' | 'silver' | 'bronze'

export interface Sponsor {
  name: string
  url: string
  logo: ImageMetadata
  tier: SponsorTier
}

/**
 * Sponsors we show with a logo on tus.io. Tiers mention that a logo may be shown
 * (https://github.com/sponsors/tus); recognition is at the project's discretion, as
 * Open Source Europe requires, so no tier promises it. Gold first, then Silver, then Bronze;
 * keep the order within a tier by sponsorship start date.
 */
export const sponsors: Sponsor[] = [
  {
    name: 'Transloadit',
    url: 'https://transloadit.com/?utm_source=tus.io&utm_medium=referral&utm_campaign=sponsor',
    logo: transloaditLogo,
    tier: 'silver',
  },
]

export const sponsorUrl = 'https://github.com/sponsors/tus'
export const collectiveUrl = 'https://opencollective.com/tus'
