import type { Route } from "./+types/_layout.privacy";
import { rootOrigin, seoMeta } from "~/lib/seo";

// Privacy note. Plain text on purpose (no distortion), so it stays easy to read.
// Keep it in sync with what the site actually does: when adding a cookie,
// browser storage or a third-party service, update this page and LAST_UPDATED.
//
// TODO before launch: replace CONTACT_EMAIL with a real address.
const CONTACT_EMAIL = "fangchunjiaxinxin@gmail.com";
const LAST_UPDATED = "31 December 2026";

export function meta({ matches, location }: Route.MetaArgs) {
  return seoMeta({
    title: "Chunjia Fang (Privacy)",
    description:
      "How Chunjia Fang's portfolio site handles cookies, browser storage and the services it uses.",
    origin: rootOrigin(matches),
    path: location.pathname,
  });
}

export default function Privacy() {
  return (
    <div className="pl-space-left pr-8 pt-space-top pb-24 w-full">
      <article className="[--tw-prose-body:#000000] [--tw-prose-headings:#000000] [--tw-prose-bold:#000000] [--tw-prose-bullets:#000000] prose max-w-2xl prose-p:font-medium prose-p:leading-[20px] prose-li:font-medium prose-li:leading-[20px] prose-headings:font-medium prose-h1:text-lg prose-h2:text-base prose-h2:mt-8 prose-h2:mb-2 prose-a:font-medium prose-a:no-underline prose-a:text-fangchunjia-pink">
        <h1>Privacy</h1>
        <p>Last updated {LAST_UPDATED}.</p>

        <p>
          This is the portfolio of Chunjia Fang, who is responsible for this
          site. For any question about your data, contact {CONTACT_EMAIL}.
        </p>

        <p>
          In short: there are no ads, no analytics cookies and no tracking
          across other sites. The site stores two small things in your browser
          so it works as expected, and it reports errors so they can be fixed.
        </p>

        <h2>What is stored in your browser</h2>
        <ul>
          <li>
            <strong>The intro_seen cookie</strong> remembers that you have seen
            the intro video, so it doesn't play again on every page. It contains
            only the value 1 and is deleted when you close your browser.
          </li>
          <li>
            <strong>Scroll positions in session storage</strong> let the back
            and forward buttons return you to where you were on a page. They are
            deleted when you close the tab.
          </li>
        </ul>
        <p>Neither is used to identify you or follow you around the web.</p>

        <h2>Services that receive data when you visit</h2>
        <p>
          To show the site, your browser connects to the services below. Like
          any web server, they receive your IP address and basic browser
          details, such as the browser and operating system, in order to deliver
          their content.
        </p>
        <ul>
          <li>
            <strong>Cloudflare</strong> hosts the site and keeps request logs
            for running it and diagnosing problems.
          </li>
          <li>
            <strong>Sanity</strong> delivers the site's content and images.
          </li>
          <li>
            <strong>Mux</strong> streams the videos and their thumbnails, from
            servers that can be in the United States. Mux's viewer analytics are
            turned off on this site.
          </li>
          <li>
            <strong>Google</strong>: in Chrome, the video player loads Google's
            casting scripts from gstatic.com, so Google receives a request from
            your browser. The site doesn't use Google Analytics or Google Fonts.
          </li>
          <li>
            <strong>Sentry</strong> (servers in Germany) receives error reports
            when something on the site breaks: what went wrong, on which page,
            and in which browser and operating system. It also receives page
            loading times for each visit, and a small signal used to count
            error-free visits. Sentry is set up not to collect user information,
            cookies or IP-related request headers.
          </li>
        </ul>

        <h2>Why</h2>
        <p>
          This data is processed to deliver the site, keep it secure and fix
          problems, which is a legitimate interest under Article 6(1)(f) of the
          GDPR. It is kept only as long as these services need it for that
          purpose and is never sold or used for advertising.
        </p>

        <h2>Your rights</h2>
        <p>
          You can ask to see, correct or delete data about you, or object to its
          processing, by contacting {CONTACT_EMAIL}. You also have the right to
          complain to a data protection authority.
        </p>
      </article>
    </div>
  );
}
