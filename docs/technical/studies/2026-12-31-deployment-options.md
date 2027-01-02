# Study: where and how to deploy the app

**Date:** 2026-12-31. **Related story:** [MG-017](../../specifications/features/done/MG-017-study-deployment-options.md).

> **Update of 2027-01-02:** the owner chose **Firebase Hosting** for the web version, with its
> free default address. See the [decisions](../../decisions/2026-12-31-deployment.md) and
> [how publishing works](../web-publishing.md). The comparison below is unchanged.

## Conclusion

| Target | Recommendation | Cost |
| --- | --- | --- |
| Web, including desktop browsers | Cloudflare, free plan (its "Workers static assets" service) | $0, plus about $11 a year for a domain name |
| Android | Google Play | $25 once |
| iOS | Apple App Store, with TestFlight for tests | $99 a year |

**Total: about $135 the first year, then $110 a year.** The web alone costs about $11 a year.

Publish the web version first: it is almost free, reaches phones too, and is the only target where a bad version can be undone for everyone in minutes.

**Buy the domain before the first public release.** Browsers keep saved data per web address. If the app moves from a free address to its own domain, players lose the settings and scores saved on their device. With our own domain, we can change host without that loss.

## Question and scope

Which platform suits each target at the lowest cost, deploys from GitHub, and lets us go back to an earlier version?
No account was created and nothing was deployed.

## How the evidence was checked

Everything was checked on **2026-12-31**. This session's network blocked most of the providers' sites, so evidence has levels:

- **[O]** = official page opened and read.
- **[S]** = official page seen only through a search summary. **Open it before relying on it.**
- **[S, other]** = same, but a blog, forum or tool page, not the provider's own statement.
- **[M]** = measured on this repository.

## How much traffic we need

A first visit that starts the game downloads about **0.48 MB** in 7 files (compressed code plus one picture) [M]. Later visits need less when the browser has kept the files.

So 1,000 players a day, each downloading everything every day, use about **14 GB a month**. This is a worst case for the current app; more games will add to it.

## Web

### Comparison

| | GitHub Pages | Firebase Hosting | Cloudflare | Netlify |
| --- | --- | --- | --- | --- |
| Yearly cost | $0 | $0; beyond the free tier, $0.15 per GB sent ([S, other][fbblog]) | $0 | $0 on the free plan |
| Free traffic per month | 100 GB, soft limit ([S][ghlimits]) | 10 GB ([S][fbquota]). Firebase's price page says 360 MB a day ([S][fbprice]) | Requests for static files are free and unlimited ([S][cfbill]) | 300 credits; 1 GB costs 20 and a release costs 15 ([S][ntcredits], [S][ntplans]) |
| First visits that allows | About 210,000 | About 21,000 | No limit found | About 15,000, with 10 releases a month |
| Other limits | Site of 1 GB ([S][ghlimits]) | 10 GB of storage ([S][fbquota]) | 20,000 files, 25 MiB each ([S][cfbill]) | Unused credits are lost each month |
| When the limit is reached | The site may stop being served ([S][ghlimits]) | The site is disabled until next month, or we pay ([S][fbquota]) | Not applicable to static files | All sites are paused until next month ([S][ntcredits]) |
| Ads (MG-012) | **Unclear.** Not for sites mainly about commerce ([S][ghlimits]). Users disagree about ads ([S, other][ghads]) | No rule found | Users report no commercial restriction in the terms ([S, other][cfads]). Nothing found about ads | Commercial use allowed ([S][ntfree]). Nothing found about ads |
| Deploys from GitHub | Built in | Official action ([S][fbgh]) | Official action ([S][cfgh]) | Command-line tool ([S][ntcli]) |
| Test address for each pull request | Not checked | Yes ([S][fbgh]) | Yes with Cloudflare Pages ([S][cfprev]); to check for Workers | Yes ([S][ntplans]) |
| Going back | Undo the change in Git and deploy again. No button found | "Roll back" button ([S][fbroll]) | One command, up to 100 versions back ([S][cfroll]) | "Publish deploy" button, for 30 days on the free plan ([S][ntfree]) |

### Why Cloudflare

- It is the only one with no traffic limit for our kind of site, so success cannot switch the site off or create a bill.
- Going back to an earlier version is quick and does not need a new build.
- No commercial restriction was reported, which matters for ads.

**Second choice: GitHub Pages.** It needs no new account and has ample traffic. The unclear position on ads and the lack of a quick way back put it second. Firebase Hosting and Netlify can go offline at the traffic of about 1,000 daily players in the worst case.

Using Firebase for sign-in (MG-006) should not require its hosting too, but check this when that story starts.

### Cloudflare Pages or Workers?

Cloudflare has two services for static sites. Cloudflare Pages is the older one named in the story: its files have the same size limit ([S][cfpages]) and it also has rollbacks. Blogs report that Cloudflare now directs new projects to Workers static assets ([S, other][cfblog]), and Cloudflare publishes a guide for moving from Pages to Workers ([S][cfmove]). We suggest starting there to avoid that move. Our site is a plain folder of files, so either works.

## Android

| Option | Cost | For | Against |
| --- | --- | --- | --- |
| **Google Play** | $25 once ([S][playfee]) | Where players look; automatic updates | A new personal account must first test with 12 people for 14 days in a row ([S][playtest]) |
| File to download from GitHub | $0 or $25 | No store review | Android is adding developer checks: since 2026-09-30 in a few countries, worldwide in 2027. A free account covers only a small number of devices; full distribution costs $25 ([S][adv]) |
| Web version only | $0 | Already exists | Not in the store |

- **From GitHub:** Google has an interface for uploading versions automatically. The very first one must be uploaded by hand ([S, other][playfirst]).
- **Going back:** a release can be halted, and new players then get the previous version. Players who already updated keep the bad one ([S][playhalt]). The fix is a new version.

## iOS

| Option | Cost | For | Against |
| --- | --- | --- | --- |
| **App Store and TestFlight** | $99 a year ([O][applefee]) | The normal way to publish on iPhone | Every version is reviewed |
| Free Apple account | $0 | Tests on up to 3 of our own devices | Expires after 7 days; cannot publish ([O][applefree]) |
| Web version only | $0 | Already exists | Not in the store |

- **From GitHub:** builds can be uploaded with Apple's command-line tools or its API ([O][appleup]). GitHub documents signing on its macOS machines ([S][ghsign]). These machines are free for public repositories such as this one ([S][ghact]).
- **Going back:** impossible. Apple says to submit a new version ([O][appleback]). Releasing in phases limits the damage, and can be paused for 30 days in total ([O][applephase]).

If the $99 is not paid, publishing on iOS is not possible; the web version still works on iPhone.

## Yearly cost

| Item | First year | Following years |
| --- | --- | --- |
| Web hosting | $0 | $0 |
| Domain, `.com` | about $11 | about $11 |
| Google Play | $25 | $0 |
| Apple Developer Program | $99 | $99 |
| Builds on GitHub | $0 | $0 |
| **Total** | **about $135** | **about $110** |

The domain price is an estimate from the ad provider study of 2026-12-30 (pull request #8), based on blogs. Prices are in US dollars, before tax.

## Accounts and secrets

Only the owner can open the accounts. Secrets go in GitHub's encrypted secrets, never in the repository.

| Target | Account | Secrets |
| --- | --- | --- |
| Web | Cloudflare, domain seller | Cloudflare API token and account ID |
| Android | Google Play Console | Signing key file, its passwords and alias; key of a Google service account allowed to publish |
| iOS | Apple Developer Program | Signing certificate and its password, provisioning profile, App Store Connect API key |

The mobile lists come from general practice and GitHub's signing guide. Confirm them when each target is set up.

## Limitations

- Most limits and prices were seen only as search summaries ([S]). Before opening an account, open the page for that provider. To let Claude check them, allow `docs.github.com`, `firebase.google.com`, `developers.cloudflare.com`, `www.netlify.com`, `docs.netlify.com` and `support.google.com` in the session's network settings.
- **No official statement about ads was found for any host.** Read Cloudflare's terms before adding ads.
- Google's pages disagree on the size of the free Android account: 20 or 50 devices.
- Loading speed was not compared.

## Follow-ups

1. Answer the [deployment decisions](../../decisions/2026-12-31-deployment.md).
2. Then write one story for publishing the web version. It can reuse the web build that GitHub now makes.
3. Add Capacitor, then the Android and iOS builds (MG-016).

[ghlimits]: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
[ghads]: https://github.com/orgs/community/discussions/22016
[ghsign]: https://docs.github.com/en/actions/how-tos/deploy/deploy-to-third-party-platforms/sign-xcode-applications
[ghact]: https://docs.github.com/en/billing/concepts/product-billing/github-actions
[fbquota]: https://firebase.google.com/docs/hosting/usage-quotas-pricing
[fbprice]: https://firebase.google.com/pricing
[fbblog]: https://tray.ai/blog/firebase-pricing/
[fbgh]: https://firebase.google.com/docs/hosting/github-integration
[fbroll]: https://firebase.google.com/docs/hosting/manage-hosting-resources
[cfbill]: https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
[cfpages]: https://developers.cloudflare.com/pages/platform/limits/
[cfprev]: https://developers.cloudflare.com/pages/configuration/preview-deployments/
[cfgh]: https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/
[cfroll]: https://developers.cloudflare.com/changelog/post/2025-09-11-increased-version-rollback-limit/
[cfmove]: https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/
[cfblog]: https://mecanik.dev/en/posts/cloudflare-pages-vs-workers-which-to-use-in-2026/
[cfads]: https://community.cloudflare.com/t/is-commercial-website-hosting-permitted-on-cloudflare-workers-free/976685
[ntcredits]: https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/how-credits-work/
[ntplans]: https://www.netlify.com/pricing/
[ntfree]: https://www.netlify.com/knowledge-base/how-to-deploy-a-site-to-netlify/
[ntcli]: https://cli.netlify.com/commands/deploy/
[playfee]: https://support.google.com/googleplay/android-developer/answer/6112435
[playtest]: https://support.google.com/googleplay/android-developer/answer/14151465
[playhalt]: https://support.google.com/googleplay/android-developer/answer/16285429
[playfirst]: https://github.com/Triple-T/gradle-play-publisher
[adv]: https://developer.android.com/developer-verification
[applefee]: https://developer.apple.com/programs/whats-included/
[applefree]: https://developer.apple.com/support/compare-memberships/
[appleup]: https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds/
[appleback]: https://developer.apple.com/help/app-store-connect/update-your-app/create-a-new-version/
[applephase]: https://developer.apple.com/help/app-store-connect/update-your-app/release-a-version-update-in-phases/
