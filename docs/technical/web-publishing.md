# Publishing the web version

The web version is hosted on Firebase Hosting, on the free Spark plan. The choice is
recorded in the [decisions](../decisions/2026-12-31-deployment.md).

## How it works

The `Publish web` job of the [workflow](../../.github/workflows/checks.yml) runs after the
lint, type check, tests and build have passed. It publishes the files of that build.

| Event | Result |
| --- | --- |
| Pull request from this repository | A test address, posted on the pull request and removed after 7 days |
| Push to `main` | The public site, `https://<project ID>.web.app` |
| Pull request from a fork | Nothing: forks cannot read the key |

Until the variable `FIREBASE_PROJECT_ID` exists in the GitHub settings, the job is skipped.

[`firebase.json`](../../firebase.json) describes the site. Files in `assets/` have a name
that changes with their content, so browsers keep them for a year. `index.html` is checked
at each visit, so players get a new version at once.

## Setup, once, by the owner

1. In the [Firebase console](https://console.firebase.google.com/), create a project.
   **Choose the project ID with care, before confirming:** it sets the address of the site
   and can never be changed. Google Analytics is not needed. Stay on the free Spark plan.
2. Open **Hosting** and choose **Get started**. Skip the commands it shows.
3. For sign-in (MG-006), open **Authentication**, then **Sign-in method**, and enable
   **Google**. The support email asked for is visible to players.
4. In the [Google Cloud console](https://console.cloud.google.com/iam-admin/serviceaccounts),
   select the same project and create a service account named `github-deploy` with only these
   roles: **Firebase Hosting Admin** and **API Keys Viewer**.
5. In that account, open **Keys** and add a key of type JSON. A file is downloaded.
6. In the GitHub repository, open **Settings**, **Secrets and variables**, **Actions**:
   - on the **Secrets** tab, add `FIREBASE_SERVICE_ACCOUNT` with the whole content of the file;
   - on the **Variables** tab, add `FIREBASE_PROJECT_ID` with the project ID.
7. Delete the downloaded file. Never put it in the repository, a chat or an issue.

The Firebase action's guide also suggests the role Firebase Authentication Admin, which lets
test addresses use sign-in. It also gives access to player accounts, so it is left out. The
command only shows a warning without it. Decide again when MG-006 starts.

## Going back to an earlier version

In the Firebase console, open **Hosting**, find the version in the release history and
choose **Roll back**. Then undo the change in Git too, or the next merge publishes it again.

## Limits

- The free plan sends about 10 GB a month; the price page gives it as 360 MB a day. Test
  addresses count too. Past the limit, Firebase allows a short time and then
  **disables the site until the next month**, unless the project moves to the paid plan
  ([quotas](https://firebase.google.com/docs/hosting/usage-quotas-pricing),
  [prices](https://firebase.google.com/pricing), read on 2027-01-02).
- A first visit that starts the game downloads about 0.48 MB, so the free plan covers about
  21,000 of them a month, or 700 a day. Later visits download almost nothing until a new version.
- The site also answers at `https://<project ID>.firebaseapp.com`. Only share the `.web.app`
  address: browsers keep scores and settings separately for each address.
- For the same reason, changing the address later makes players lose what is saved on
  their device, unless a transfer is built first.

## Updating the tools

The action and `firebase-tools` are pinned to exact versions in the workflow, because they
receive the key. Update them on purpose, in a pull request.
