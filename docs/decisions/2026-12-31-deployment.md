# Decisions — deployment and mobile builds (2026-12-31)

Related stories: MG-016 and MG-017. The reasons are in the
[deployment study](../technical/studies/2026-12-31-deployment-options.md). Write after
"Answer:".

The study also recommends buying a domain name before the first public release. That
question is already in the advertising decisions of 2026-12-30 (question 8, pull
request #8), so it is not repeated here.

1. Which service should host the web version?
   Suggestion: Cloudflare, on its free plan.

   Answer: Firebase, with its free default address (2027-01-02). The owner will look at the
   host and the address again when ads from a provider are added (MG-030).

2. Should the web version be published by itself after each change to `main`, or only
   when you ask for it?
   Suggestion: after each change to `main`, because going back is quick.

   Answer: After each change merged into `main` (2027-01-02), with a test address for each
   pull request.

3. In which order should the versions be published?
   Suggestion: web first, then Android ($25 once), then iOS ($99 a year).

   Answer:

4. When will you open the Google Play and Apple developer accounts? Signed mobile builds
   (MG-016) need the Apple account, and both need your identity and payment.
   Suggestion: Google Play once the web version is public, and Apple only when you are
   ready to publish on iPhone.

   Answer:

5. Which identifier should the mobile apps have? It looks like a reversed domain name,
   such as `com.example.moreminigames`, and cannot be changed after publication. It is
   needed to add Capacitor (MG-016).
   Suggestion: choose the domain name first, then derive it from that.

   Answer:
