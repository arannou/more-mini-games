# Study: ad providers, setup, costs and revenue

**Date:** 2026-12-30. **Related story:** [MG-012](../../specifications/features/backlog/MG-012-show-advertising-banner.md).
Not legal advice.

## Conclusion

**Start with a self-made "house" banner on every target. Add Google ads later, only when traffic makes them worth it.**

| Target | At launch | Later | When to switch |
| --- | --- | --- | --- |
| Web | House banner | Google AdSense, one normal display ad, child treatment on for everyone | Own domain live, privacy policy published, about 1,000 daily players |
| Android | House banner | Google AdMob through `@capacitor-community/admob`, same child settings | App published, same traffic level, and AdMob's Families status confirmed |
| iOS | House banner | AdMob only if the app is not made mainly for children; otherwise keep the house banner | Last, after Android has shown real figures |

Why:

- A banner earns very little: about **$4 a month at 100 daily players and $43 at 1,000** in our middle case. This is a rough guess, not a forecast.
- Children play, so personalised ads must be off. That lowers revenue and adds legal duties.
- Claude can build the house banner alone, with no account, tracking, consent screen or fee.
- No ad provider can be set up by Claude alone. The owner must open the account. After that, Claude can do most of the work.

## Question and scope

Which ad provider suits a free mini-game collection that children can use, how much of the setup can Claude do, and what does it cost and earn?
The banner sits at the bottom of the main page and of each game's detail page, never during a game. Full-screen and rewarded video ads are out of scope.

## How the evidence was checked

Everything was checked on **2026-12-30**. This session's network blocked Google's help and developer sites and the FTC site, so evidence has two levels:

- **[O]** = page, or official package, opened and read.
- **[S]** = only a search extract of that page was seen. **Open it before relying on it.**
- **[S, blog]** = same, and a low-quality source (vendor or marketing blog).

## Candidates

| Candidate | Targets | Fit | Verdict |
| --- | --- | --- | --- |
| House banner (own image and link) | All | No third party. Can promote our own games | **Use first** |
| Google AdSense display ads | Web | Normal banner, has a child setting | **Use later on web** |
| Google H5 Games Ads | Web | Beta by application; for full-screen and rewarded ads ([S][h5]) | Drop: wrong format |
| Google AdMob | Android, iOS | Banner, consent and child settings in a maintained Capacitor plugin ([O][plugin]) | **Use later in apps** |
| SuperAwesome (AwesomeAds) | Web, apps | Made for children: human-reviewed, contextual ads ([S][sa]). It chooses its publishers at its own discretion. Its pages disagree on web support ([S][sadocs]) | Backup if the site is clearly for children |
| Kidoz | Mainly apps | Contextual ads for children ([S][kidoz]). No Capacitor plugin found on npm, so we would write native code | Backup for an iOS Kids app |
| CrazyGames, Poki, GameDistribution | Web | They host the game on their site with their ads. CrazyGames allows only its own ad SDK ([S][crazy]); Poki prefers web exclusivity ([S][poki]) | Drop for the banner. Possible later as a way to find players |
| AppLixir | Web | Rewarded video; asks for 5,000 daily users ([S][applixir]) | Drop: wrong format, too big |
| EthicalAds | Web | Privacy-friendly, but for developer sites with 50,000 page views a month ([S][ethical]) | Drop: wrong audience |

Showing AdSense inside the mobile app is also a poor route. Google asks for extra "WebView API for Ads" work ([S][webview]). AdMob is the simpler choice there.

## Children: what changes

### Child-directed or mixed audience?

- **Child-directed:** children are the main audience. Treat every player as a child.
- **Mixed audience:** the service appeals to children, but they are not the main audience. In US law this is still a *sub-group of child-directed services*, not an escape from the rules. Players not identified as under 13 may be treated as adults ([S][cfr]). In practice, this means asking age in a neutral way first.
- **General audience:** not aimed at children at all. "Children can play" plus simple, colourful games makes this hard to claim.

The owner's answer fits "mixed audience" best. **We suggest treating everyone as a child for ads.** It needs no age question and stores no birth date. The price is lower revenue from adults.

### Rules by source

| Rule | What it means here |
| --- | --- |
| **COPPA (US, under 13)** | The amended rule took effect on 2025-06-23. Most duties had to be met by **2026-04-22**, so they apply now ([S][fr]). Sharing a child's data with third parties needs separate parental consent unless it is integral to the service ([S][finnegan]). Contextual ads and frequency capping fall under "internal operations", which has an exception ([S][cfr]). |
| **GDPR (EU)** | Where consent is the legal basis, a child can consent alone from 16, or from a lower national age, never below 13 ([S][gdpr]). Younger children need a parent. |
| **ePrivacy (EU)** | Reading or storing data on the device is covered, not only cookies ([S][edpb]). Google says even non-personalised ads need consent for cookies or device IDs. "Limited ads" avoid them ([S][modes]). |
| **Google consent platform** | Personalised ads in the EEA, UK and Switzerland need a Google-certified consent platform. Without one, only non-personalised or limited ads may be available ([S][cmp]). |
| **Google Play Families** | Applies as soon as a children's age group is selected. Ads shown to children, or to players of unknown age, must be non-personalised, come from a self-certified ads SDK, and not send the advertising ID ([S][families], [S][famads]). |
| **Apple Kids Category** | Apps "should not include" third-party ads or analytics. Contextual ads are allowed "in limited cases" with human review of ad creatives ([O][apple]). |
| **Apple, outside that category** | Apps "intended primarily for kids" face the same limit (5.1.4). Metadata may not suggest the main audience is children (2.3.8). Apps with ads must let users report bad ads (2.5.18) ([O][apple]). |

Developers report that Apple rejected AdMob in Kids Category apps ([S, forum][appleforum]). Treat AdMob and the Kids Category as incompatible.

### Google's child setting

Google is replacing its two older child tags with one **"tag for age treatment"**. The child value turns off personalised ads and remarketing ([S][tfat], [S][tfatweb]).
On the web, it is an attribute in the ad code. The current Capacitor plugin (9.1.2) **still offers only the two older tags**: we searched its published code ([O][npm]). They should give the same protection, but check for an update before release.

**Suggested settings:** child treatment on for everyone, ad rating "General", no advertising ID on Android, no tracking prompt on iOS. In the EEA, UK and Switzerland, keep the house banner until the consent question is settled.

## Setup: who does what

### Claude alone, in the repo

- The banner space, with a house banner and a fallback when no ad loads. It is removed when a game starts.
- Ad adapters for web and apps, tests, and an on/off setting per platform.
- `ads.txt` and `app-ads.txt` files, once the owner gives the publisher ID.
- Consent and child settings in code, and a draft privacy policy for the owner to review.
- AdMob test banners: Google's demo ad units need no account ([S][testads]).

Two layout rules matter. The AdMob banner is drawn *over* the web page and can hide content, so the page must leave room ([O][plugin]). Google recommends at least 150 pixels between AdSense ads and a game ([S][px]).

### With a connector, API or permission

| Tool | What it can do | Limit |
| --- | --- | --- |
| AdMob API | Read apps, ad units and earnings | Creating apps and ad units is "limited access": Google must approve the account ([O][admobapi]) |
| AdSense Management API | Read earnings, sites and ad units | Creating ad units is for "a restricted set of projects" ([O][adsenseapi]) |
| `admob-workflows-mcp` | AdMob connector plus a setup skill. Without create access, it gives the owner the manual steps ([O][mcp1]) | Unofficial, version 0.1.0, one month old |
| `admob-mcp-server` | Read-only AdMob reports ([O][mcp2]) | Unofficial |
| "Google AdSense by GEOAIPilot" (Claude plugin directory, seen 2026-12-30) | Read-only AdSense earnings and issues | Community plugin, not from Google |

We found **no official Google connector** for AdMob or AdSense. All of these need the owner's Google sign-in. None can open an account. They are useful for reports later, not for the first setup.

### Only the owner

1. Open the AdSense or AdMob account, prove identity, and give tax and payment details.
2. Accept the provider's terms and the store terms.
3. Buy a domain and submit the site for AdSense review. AdSense lists sites as domains ([S][sites]), so a free hosting address will probably not do. We found no official statement on `web.app`.
4. Create the ad units in the console (a few clicks) and give Claude the IDs. They are not secret.
5. Declare the audience in Google Play and App Store Connect.
6. Approve the privacy policy, ideally after legal advice.

## Costs

| Item | Cost | Source |
| --- | --- | --- |
| House banner | $0 | Own work |
| AdSense or AdMob account | No fee found; not confirmed on an official page | Unverified |
| Google's consent tool | No fee found; not confirmed on an official page | Unverified |
| `.com` domain | About $9 to $11 a year at a low-cost seller; sources disagree | [S, blog][domain] |
| Google Play account | $25 once. New personal accounts also need a test with 12 people for 14 days | [S][playfee], [S][playtest] |
| Apple Developer Program | $99 a year | [O][applefee] |
| AdSense revenue share | Publisher keeps about 68% overall | [S][share] |
| AdMob revenue share | Not found | Unverified |
| Minimum payout | AdMob help uses $100 as its example ([S][admobpay]); AdSense $100 or €70 ([S, blog][adsensepay]) | Below this, the balance rolls over |

Store fees and the domain are needed to publish anyway, so ads do not cause them. Hosting is for the [deployment study story](../../specifications/features/backlog/MG-017-study-deployment-options.md), which must check that the chosen plan allows ads.

## Revenue

### Published banner prices

"eCPM" is the revenue for 1,000 ads shown. All of these come from companies that sell ad services.

| Source | Banner eCPM |
| --- | --- |
| [Playwire][playwire] [S, blog] | $0.50 to $1.50 in the US, UK, Canada, Australia, Germany, France and Japan |
| [Playio, 2026][playio] [S, blog] | US: $0.99 on iOS, $1.18 on Android |
| [MonetizeMore][mm] [S, blog] | $0.50 to $2.50 on iOS, $0.25 to $1.25 on Android |

For the loss without personalised ads, Google measured **52% less revenue** on average for 500 large publishers in 2019 ([S][g52]). Another study found about 35% less, and 66% less in Europe ([S][bu]). Neither measured children's games. We found no reliable web banner figure for small game sites.

### Worked example

Assumptions, all ours: 3 ads shown per player per day (main page, game page, main page again), 30 days, and eCPM already net of the provider's share.

- **Cautious, $0.10:** worldwide players, many empty ad slots. A guess with no source.
- **Middle, $0.48:** $1.00 (rich countries) minus Google's 52%.
- **High, $1.00:** adults with personalised ads in rich countries. **Not allowed for children**; shown only for comparison.

| Daily players | Ads per month | Cautious | Middle | High |
| --- | --- | --- | --- | --- |
| 100 | 9,000 | $0.90 | $4.32 | $9 |
| 1,000 | 90,000 | $9 | $43 | $90 |
| 10,000 | 900,000 | $90 | $432 | $900 |

**How sure is this?** Not very. The real result could easily be several times lower or higher. Country, ad blockers, consent refusals and empty slots all matter. Only our own data will tell.

### When does it cover fixed costs?

| Yearly fixed costs | Daily players needed: middle case | Cautious case |
| --- | --- | --- |
| Domain only ($11) | about 20 | about 100 |
| Domain + Apple ($110) | about 210 | about 1,020 |
| First year with Google Play too ($135) | about 260 | about 1,250 |

Reaching a **$100 payout** takes about 23 months at 100 daily players, or 2 to 3 months at 1,000 (middle case). In the cautious case, 1,000 players need about 11 months. This is why we suggest waiting for about 1,000.

## Limitations

- Most Google, FTC and EU pages were seen only as search extracts ([S]). To check them fully, allow `support.google.com`, `developers.google.com` and `www.ftc.gov` in the session's network settings.
- **Google's current list of certified Families SDKs was not confirmed.** The extract we saw did not show AdMob, Kidoz or SuperAwesome, and may be old. This blocks the Android ad release.
- Not found: SuperAwesome's and Kidoz's payment terms and traffic minimums.
- The legal position depends on where the owner and the players are. We did not study UK or US state laws.
- Sign-in and high scores (Firebase) also collect data from children. The same laws may apply, whatever is decided about ads. This study does not cover that.

## Follow-ups

1. Update MG-012 with the house banner as its first version, then build it. No provider is needed.
2. Count players in a privacy-friendly way, to know when the 1,000 level is reached.
3. Write a story for the privacy policy and children's data, including sign-in.
4. Before adding any provider, open every [S] page used for that decision.

## Decisions for the owner

The eight questions are in [the advertising decisions](../../decisions/2026-12-30-advertising.md).

[h5]: https://developers.google.com/ad-placement/docs/beta
[plugin]: https://github.com/capacitor-community/admob
[npm]: https://www.npmjs.com/package/@capacitor-community/admob
[sa]: https://www.superawesome.com/superawesome-ad-standards
[sadocs]: https://sdks.superawesome.com/docs/introduction
[kidoz]: https://www.privo.com/kidoz
[crazy]: https://docs.crazygames.com/requirements/intro/
[poki]: https://sdk.poki.com/deals
[applixir]: https://www.applixir.com/faq/
[ethical]: https://www.ethicalads.io/publishers/faq/
[webview]: https://support.google.com/adsense/answer/48182
[cfr]: https://www.law.cornell.edu/cfr/text/16/312.2
[fr]: https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule
[finnegan]: https://www.finnegan.com/en/insights/articles/coppas-amended-rule-is-now-in-full-effect-what-operators-need-to-know.html
[gdpr]: https://www.legislation.gov.uk/eur/2016/679/article/8/adopted/data.html
[edpb]: https://www.edpb.europa.eu/system/files/2024-10/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_en_0.pdf
[modes]: https://developers.google.com/admob/android/privacy/ad-serving-modes
[cmp]: https://support.google.com/adsense/answer/13554116
[families]: https://support.google.com/googleplay/android-developer/answer/9893335
[famads]: https://support.google.com/googleplay/android-developer/answer/9900633
[apple]: https://developer.apple.com/app-store/review/guidelines/
[appleforum]: https://developer.apple.com/forums/thread/741173
[tfat]: https://support.google.com/admob/answer/6219315
[tfatweb]: https://support.google.com/adsense/answer/9009582
[testads]: https://developers.google.com/admob/android/test-ads
[px]: https://support.google.com/adsense/answer/1346295
[admobapi]: https://www.npmjs.com/package/@googleapis/admob
[adsenseapi]: https://www.npmjs.com/package/@googleapis/adsense
[mcp1]: https://www.npmjs.com/package/admob-workflows-mcp
[mcp2]: https://www.npmjs.com/package/admob-mcp-server
[sites]: https://support.google.com/adsense/answer/12170421
[domain]: https://leanopstech.com/blog/domain-renewal-price-comparison/
[playfee]: https://support.google.com/googleplay/android-developer/answer/6112435
[playtest]: https://support.google.com/googleplay/android-developer/answer/14151465
[applefee]: https://developer.apple.com/programs/whats-included/
[share]: https://blog.google/products/adsense/evolving-how-publishers-monetize-with-adsense/
[admobpay]: https://support.google.com/admob/answer/2772208
[adsensepay]: https://wpadvancedads.com/adsense-payment/
[playwire]: https://www.playwire.com/blog/admob-ecpm-benchmarks-what-publishers-should-expect
[playio]: https://blog.playio.co/mobile-game-ecpm-benchmarks-2026
[mm]: https://www.monetizemore.com/blog/how-much-ad-revenue-can-apps-generate/
[g52]: https://services.google.com/fh/files/misc/disabling_third-party_cookies_publisher_revenue.pdf
[bu]: https://www.bu.edu/articles/2026/should-you-accept-internet-cookies/
