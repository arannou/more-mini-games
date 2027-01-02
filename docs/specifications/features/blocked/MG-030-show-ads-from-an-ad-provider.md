# MG-030 — Show ads from an ad provider

**Status:** Blocked
**Priority:** TBD

## User story

As the owner of the collection,
I want the banner to show ads from an ad provider,
so that the collection can earn money.

## Context

The banner first promotes our own games (MG-012). The owner wants to be able to move to
an ad provider later, at a time they choose. The study suggests Google AdSense for the
web and Google AdMob for the mobile apps.

Sources: [advertising decisions](../../../decisions/2026-12-30-advertising.md) and
[ad provider study](../../../technical/studies/2026-12-30-ad-providers.md)

## Acceptance criteria

- [ ] Given provider ads are turned on for a platform, when the main page or a game's
  detail page is shown, then the banner shows an ad from the provider.
- [ ] Given provider ads are turned off for a platform, then the banner promotes our own
  games and the provider is not contacted.
- [ ] Given the provider has no ad or cannot be reached, then the banner promotes our own
  games.
- [ ] Given any player, then the ad request uses the provider's child setting and asks
  for no personalised ads.
- [ ] Given two players in different countries, then ads appear in the same places and
  follow the same rules.
- [ ] Given the law requires consent where the player is, then the provider stores or
  reads nothing on the device before that consent is given.
- [ ] Given a mini-game is running, then no ad is shown.

## Constraints

- Treat every player as a child for ads: no advertising ID on Android and no tracking
  prompt on iOS.
- The iOS app is not placed in Apple's Kids Category.
- Publish a privacy policy approved by the owner before turning provider ads on.
- Check the study's unverified sources before choosing the provider, including whether
  its Android software is accepted for children by Google Play.

## Out of scope

- The banner for our own games (MG-012).
- Full-screen and rewarded video ads.

## Blocker

Postponed by the owner, who will add ads when they want. To continue, the owner must ask
for it, open the account with the ad provider and answer the
[follow-up questions](../../../decisions/2027-01-02-advertising-follow-up.md).

## Open questions

- Which provider and which platform come first? The study suggests Google, web first.
- Does AdSense accept a site on the default Firebase domain? The study found that it will
  probably not, but no official statement confirms it. If it does not, web ads need a
  purchased domain.
- Depends on MG-012.
