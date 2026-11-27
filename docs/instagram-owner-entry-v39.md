# Instagram owner entry, public site v2.05.1

## November 26, 2026: canonical Admin entry routes

/post-maker and /social-queue are nonpermanent redirects to the existing Wolfs-admin GitHub Pages deployment:

- /post-maker → https://wolfsgarage-hub.github.io/Wolfs-admin/index.html?tab=studio
- /social-queue → https://wolfsgarage-hub.github.io/Wolfs-admin/social-queue.html

Both entries use the Admin deployment's origin, including its hosted Studio sign-in path and shared browser session. The Studio tab is preserved. Removing the raw.githack.com destinations and stale version query strings avoids a separate cached copy of the Admin files.

Both owner entry paths retain noindex/nofollow headers. This routing-only patch does not change authentication policy, public navigation, directory or event routes, content records, approvals, scheduling, or live publishing settings.

Verification covers the public redirects and destination files. It does not establish that authenticated workflows or cloud publishing safeguards have been verified.

Rollback: restore the two redirect destinations from the preceding commit. Keep the existing owner routes and headers.
