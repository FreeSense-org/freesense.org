// Project news, newest first. Each post renders at /news/<slug>/.
// `body` is trusted, hand-written HTML.
export interface NewsPost {
  slug: string;
  date: string; // YYYY-MM-DD
  tag: string;
  title: string;
  summary: string;
  image?: string;
  imageAlt?: string;
  link?: { href: string; label: string };
  body: string;
}

export const news: NewsPost[] = [
  {
    slug: 'freesense-1-1-22',
    date: 'RELEASE_DATE',
    tag: 'Security',
    title: 'FreeSense 1.1.22: Threat Shield keeps its firewall rules',
    summary:
      'A Stable release that supersedes 1.1.21. An update of the Threat Shield package could switch off its firewall rules without a clear message; 1.1.22 fixes that and restores the rules on affected systems. It also has two WebUI security fixes and a batch of form fixes.',
    link: { href: 'https://docs.freesense.org/releases/1.1.22/', label: 'Read the release notes' },
    body: `
      <p><strong>FreeSense 1.1.22</strong> supersedes 1.1.21. If you use the Threat Shield package,
      <strong>update promptly</strong>. 1.1.21 is not withdrawn, and systems without Threat Shield can update at their
      next convenient moment.</p>

      <h2>Threat Shield could lose its firewall rules</h2>
      <p>On 1.1.12 and 1.1.21, updating or reinstalling the Threat Shield package removed the entry that makes the
      firewall ask it for rules. Country blocking, IP threat lists, DNS anti-bypass and inbound protection were then
      off, although their settings still showed them as on. DNS filtering and your own firewall rules kept working.</p>
      <p>1.1.22 fixes the cause, and the rules come back with the update. Afterwards open Status &rarr; Threat Shield
      Status and select the health pill: <strong>Firewall rules</strong> must be OK.</p>

      <h2>Also fixed</h2>
      <ul>
        <li><strong>Unattended sessions.</strong> Pages that refresh by themselves no longer keep a WebUI session signed
        in past its timeout. A status page on a wall screen now signs out too.</li>
        <li><strong>Submitted values</strong> are no longer repeated unescaped in the scripts of WebUI pages.</li>
        <li><strong>Reboot now?</strong> after a settings change really restarts the firewall. Before, the page counted
        down to a restart that never came.</li>
        <li><strong>Certificate revocation lists:</strong> removing an entry revoked by serial number removes the chosen
        one.</li>
        <li><strong>Command Prompt:</strong> refreshing the page no longer runs the last command again.</li>
        <li><strong>Threat Shield</strong> saves faster, shows its steps, and no longer restarts DNS for country or IP
        list changes.</li>
        <li><strong>Forms</strong> for IPsec, OpenVPN clients, NTP, virtual IPs, DHCP and the setup wizard keep what you
        entered and act on the right row.</li>
      </ul>

      <h2>How to update</h2>
      <p>Export a configuration backup, then update from System &rarr; Update. The firewall restarts. On releases older
      than 1.1.21, first choose <strong>FreeSense 1.1 Stable</strong> under System &rarr; Update &rarr; Update Settings
      and save; otherwise the update can go to the 1.2 Development version. Systems on 1.1.1 to 1.1.4 need
      <a href="https://docs.freesense.org/releases/previous-1.1/#before-you-update-from-111-to-114-in-119">one console command</a>
      first.</p>
      <p>We tested the update from 1.1.21 with Threat Shield installed, both with its rules loaded and with its rules
      lost. The release is available for amd64 and as the generic arm64 UEFI installer.</p>
      <p><a href="/download">Download FreeSense 1.1.22</a> or read the
      <a href="https://docs.freesense.org/releases/1.1.22/">full release notes</a>.</p>
    `,
  },
  {
    slug: 'freesense-2-0-development',
    date: '2026-12-19',
    tag: 'Development',
    title: 'FreeSense 2.0 Development: the next FreeSense, built in the open',
    summary:
      'FreeSense 2.0 rebuilds FreeSense on a new core: our own code on PHP 8.6 and FreeBSD 16, with signed updates in layers. Experimental amd64 builds, with installer ISO and cloud images, are published automatically after every change.',
    link: { href: '/2.0/', label: 'Download a 2.0 build' },
    body: `
      <p>Today we open <strong>FreeSense 2.0</strong> to everyone who wants to try it. 2.0 is not a feature release on top
      of 1.2: it rebuilds FreeSense on a new core. The goal is the firewall you know from 1.2, with the same settings and
      pages, on foundations that are easier to verify, test and maintain.</p>

      <h2>Why a 2.0</h2>
      <p>FreeSense grew out of a large inherited code base. 2.0 replaces it step by step with our own code: focused
      classes with strict types on PHP 8.6, each part written so that we can explain and test it. The credits for the
      work FreeSense builds on stay in place.</p>

      <h2>What is new</h2>
      <ul>
        <li><strong>FreeBSD 16, pinned.</strong> Built from a pinned FreeBSD 16 base package set with our own kernel
        configuration. Every build records the sources it was made from.</li>
        <li><strong>Signed updates in layers.</strong> Base (FreeBSD), System and Optional Packages are separate, signed
        repositories. Release manifests and update channels are signed and checked against a trust root that ships in
        the image.</li>
        <li><strong>Check before apply.</strong> Every firewall rule set is parsed by pf before it is applied, and the last
        confirmed policy can be restored.</li>
        <li><strong>A new installer and console</strong>, with UFS or ZFS, and a console that shows interfaces, routes
        and addresses at a glance.</li>
        <li><strong>Configuration import from 1.2.</strong> A Development 1.2 backup can be imported. Anything 2.0 cannot
        carry over is listed before you decide; nothing changes silently.</li>
      </ul>

      <h2>A new build after every change</h2>
      <p>When the 2.0 sources change, the builder builds the System, the Optional Packages, the installer ISO and the
      cloud images (UFS and ZFS, as raw, QCOW2 and VMDK disks) in the evening, boots each image in a test VM, signs the
      result and publishes it. The <a href="/2.0/">FreeSense 2.0 page</a> always offers the newest build with its SHA-256
      checksums and the list of changes. Without a change there is no new build.</p>

      <h2>What to expect</h2>
      <ul>
        <li><strong>Experimental and unsupported.</strong> Features of 1.2 are still being carried over, and a build can
        break things. Use a lab or a virtual machine, not your production network.</li>
        <li><strong>amd64 only</strong> for now.</li>
        <li><strong>Install fresh.</strong> There is no in-place upgrade from 1.1 or 1.2 to 2.0, and 1.1 and 1.2 systems
        are never offered 2.0 as an update.</li>
      </ul>

      <h2>Nothing changes for 1.1 and 1.2</h2>
      <p><strong>Stable 1.1 stays the supported line</strong> and keeps its security updates, such as
      <a href="/news/freesense-1-1-21/">1.1.21</a>. Development 1.2 keeps its nightly builds. Both are built and
      published exactly as before.</p>

      <h2>Documentation</h2>
      <p>The <a href="https://docs.freesense.org/2.0/">FreeSense 2.0 documentation</a> explains how to download,
      verify and install a build, how to use the cloud images, and what works today.</p>

      <h2>Tell us what you find</h2>
      <p>Report problems with the build ID from the 2.0 page as an issue on
      <a href="https://github.com/FreeSense-org/freesense/issues">GitHub</a>. Security problems go to the
      <a href="https://security.freesense.org">security site</a>, not to a public issue.</p>
    `,
  },
  {
    slug: 'freesense-1-1-21',
    date: '2026-12-18',
    tag: 'Security',
    title: 'FreeSense 1.1.21: security release',
    summary:
      'A Stable security release that supersedes 1.1.12. It fixes the problems found in our security review of December 2026 and brings PHP 8.5.14, nginx, Unbound, FreeRADIUS and a newer FreeBSD base. Update promptly; check RADIUS VPN rules, OpenVPN OCSP, SNMP and ACME afterwards.',
    link: { href: 'https://docs.freesense.org/releases/1.1.21/', label: 'Read the release notes' },
    body: `
      <p><strong>FreeSense 1.1.21</strong> is a Stable security release that supersedes 1.1.12. It carries the fixes
      from an internal security review of FreeSense 1.1 and 1.2 in December 2026, the security batches prepared since
      1.1.12, and updated third-party software. The review found no way for someone without a login to take over the
      firewall, but several fixes matter for common setups. <strong>Update promptly.</strong></p>
      <p>1.1.13 to 1.1.20 were never released: those candidates were cancelled or replaced before publication and their numbers
      are not reused. 1.1.20 passed its upgrade test but was replaced so that this release carries PHP 8.5.14, published
      the day before, and two fixes found in that test. Systems go straight from 1.1.12 to 1.1.21. 1.1.12 is not
      withdrawn, but it does not have these fixes.</p>

      <h2>Who should update</h2>
      <p>Every system on Stable 1.1. It matters most if you use any of these:</p>
      <ul>
        <li>per-user VPN firewall rules from a RADIUS server, or OCSP checks for OpenVPN;</li>
        <li>the SNMP, Web Gateway (Squid proxy), HAProxy, Suricata, ACME or FreeRADIUS packages;</li>
        <li>captive portal vouchers;</li>
        <li>local accounts or limited WebUI users that are not full administrators.</li>
      </ul>

      <h2>What is fixed, most serious first</h2>
      <ul>
        <li><strong>VPN access rules.</strong> Per-user firewall rules sent by a RADIUS server (Cisco-AVPair ACLs for
        OpenVPN and IPsec) were silently not applied, so VPN users were not limited as intended. They are applied again,
        and a login whose rules cannot be read is refused. OpenVPN accepted an OCSP answer that was not verified or not
        current; it now accepts only a verified, current "good" answer.</li>
        <li><strong>Services on the network.</strong> The SNMP package's default user had write access without a
        password; it is now read-only and needs its password. Web Gateway proxy users could reach services on the
        firewall itself and its own LAN-side pages; that is now blocked. A captive portal voucher could be counted
        again and again for unlimited time; it now counts once per login. FreeRADIUS 3.2.11 fixes a critical flaw in
        EAP-TTLS that needed no login.</li>
        <li><strong>Third-party software.</strong> PHP 8.5.14 (the PHP security release of 17 December, which also includes
        the fixes of 8.5.13 for remote code execution and PHP-FPM problems), nginx 1.30.9, Unbound 1.26.3, Symfony 8.2.2, Expat 2.10,
        phpseclib, Suricata 8.0.8 and HAProxy 3.4.9. On arm64, strongSwan 6.2.0, OpenVPN 2.7.10 and syslog-ng 4.13.0
        catch up with amd64. The newer FreeBSD 16 snapshot includes the FreeBSD advisories up to FreeBSD-SA-26:104.</li>
        <li><strong>Script in an administrator's browser.</strong> The HAProxy statistics page and the Suricata alert
        and file pages could show values sent by outside visitors or network traffic without escaping them. They are
        escaped now, as are the captive portal's default logout page and redirect address.</li>
        <li><strong>Local accounts and limited WebUI users.</strong> Several ways for a local account to gain root were
        closed, mostly files the system wrote through names other users control. The WebUI, REST API and XML-RPC check
        privileges and requests more strictly (including pfSense-SA-26_22, CVE-2026-111215 and CVE-2026-111234), the
        setup and OpenVPN wizards and the PPP settings check every value, the status page hides backup and notification
        passwords, and changing an account ends its older WebUI sessions. Only root can read the configuration file
        (<code>config.xml</code>). The unused configuration upload page (<code>uploadconfig.php</code>) and the XML-RPC
        <code>exec_shell</code> method are removed. Users with Deny Config Write can no longer install or update
        packages or the system.</li>
        <li><strong>Logs and aliases.</strong> The ACME package wrote DNS provider credentials and private keys to the
        system log; it no longer does. Firewall logging checks the length of every packet it reads. Host name aliases
        keep their addresses when a DNS lookup fails, unless the name really does not exist. HTTPS alias feeds verify
        the server's certificate.</li>
      </ul>
      <p>Which advisories apply to each release is listed on
      <a href="https://security.freesense.org/all/?version=1.1" rel="noopener">security.freesense.org</a>.</p>

      <h2>What you must do</h2>
      <ul>
        <li><strong>ACME users who send logs to another server:</strong> replace your DNS provider credentials and issue
        your certificates again. Earlier releases wrote the credentials and the certificates' private keys to the system
        log.</li>
        <li><strong>RADIUS VPN rules</strong> are enforced again: check them. A login with rules that cannot be read is
        refused.</li>
        <li><strong>OpenVPN with OCSP:</strong> an answer that cannot be verified, or that is out of date, now refuses
        the login. Check that your OCSP responder answers correctly.</li>
        <li><strong>OpenVPN user names</strong> may contain only letters, digits and <code>. _ @ + -</code>. A user name
        with any other character is refused: rename those users before or right after updating.</li>
        <li><strong>SNMP:</strong> the default user is read-only and needs its password. Check your monitoring.</li>
        <li><strong>Web Gateway:</strong> proxy clients can no longer reach the firewall's own addresses. On WAN and
        virtual addresses only the WebGUI port is blocked, so sites published there (for example with HAProxy) keep
        working. To allow the firewall itself, add its name or address to the "always allowed" domains.</li>
        <li><strong>OpenVPN client export:</strong> the Windows installers are 2.7.10 and need Windows 10 or later; the
        old 2.4.12 installers for Windows 7 and 8 are gone. Configuration files for older clients can still be
        exported.</li>
        <li><strong>1.1 firewalls that offer a Development version:</strong> a firewall on which no update channel was
        ever saved (for example one installed from a cloud image) followed the Development channel. If System &rarr;
        Update offers a <code>1.2.0-DEVELOPMENT</code> version although you never chose Development, select Stable under
        System &rarr; Update &rarr; Update Settings, save, and then update. From 1.1.21 such a firewall stays on Stable by
        itself.</li>
        <li><strong>FreeRADIUS:</strong> 3.2.11 no longer supports Microsoft Statement of Health (SoH), so that EAP
        setting was removed.</li>
        <li><strong>Also check:</strong> HTTPS alias feeds served with a private certificate authority, and limited users
        who edit DNS custom options (that now needs its own privilege). Accounts may need to sign in again after an
        account change. Users with Deny Config Write can no longer install or update packages or the system. Scripts that
        used <code>uploadconfig.php</code> or the XML-RPC <code>exec_shell</code> method stop working.</li>
      </ul>

      <h2>How to update</h2>
      <p>Before updating, export a configuration backup and keep console access, as for every release. Then update from
      System &rarr; Update, and afterwards update the Optional Packages in System &rarr; Package Manager &rarr; Installed
      Packages, because many of the fixes are in packages. Systems on 1.1.1 to 1.1.4 need
      <a href="https://docs.freesense.org/releases/previous-1.1/#before-you-update-from-111-to-114-in-119">one console command</a>
      first. We tested the update from 1.1.12 with Optional Packages installed. It is available
      for amd64 and as the generic arm64 UEFI installer.</p>

      <h2>Development and 1.0</h2>
      <p><strong>Development 1.2</strong> already has the security review fixes in build 1.2.0-dev.20261216.1797490240;
      PHP 8.5.14 follows in the nightly build of 19 December, and syslog-ng 4.13.0 on arm64 in a later nightly
      build. It also fixes problems in FreeSense Fleet that only exist on
      1.2. Development is experimental and unsupported. <strong>FreeSense 1.0</strong> is frozen and receives no fix:
      upgrade to 1.1 (the upgrade is one-way, so read
      <a href="https://docs.freesense.org/guides/upgrading-from-1.0/">Upgrading from 1.0</a> first).</p>
      <p><a href="/download">Download FreeSense 1.1.21</a> or read the
      <a href="https://docs.freesense.org/releases/1.1.21/">full release notes</a>.</p>
    `,
  },
  {
    slug: 'freesense-1-1-12',
    date: '2026-11-01',
    tag: 'Release',
    title: 'FreeSense 1.1.12: a two-row top bar, a notifications panel and package fixes',
    summary:
      'A Stable patch that supersedes 1.1.11. The menu moves to its own row and pages are 1200 px wide by default, the bell gets a notifications panel, the WebUI is hardened, and Telegraf, ThreatShield and CrowdSec work as they should. Nothing to do first.',
    link: { href: 'https://docs.freesense.org/releases/previous-1.1/#freesense-1112', label: 'Read the release notes' },
    body: `
      <p><strong>FreeSense 1.1.12</strong> is a Stable patch that supersedes 1.1.11. Nothing is urgent and nothing has to be done
      first: it is a normal update from System &rarr; Update.</p>
      <h2>What is in 1.1.12</h2>
      <ul>
        <li><strong>A two-row top bar.</strong> The menu has its own row under the header, within the page width, so a long menu
        fits at every width. Pages are <strong>Classic, 1200 px wide</strong> by default; <strong>Wide</strong>,
        <strong>Full window width</strong> and an icons-only menu are options in System &rarr; General Setup.</li>
        <li><strong>A notifications panel</strong> under the bell, with or without waiting notices.</li>
        <li><strong>WebUI hardening</strong> from the security audit: deleting a shaper queue, a gateway or a package needs a
        POST request, and serialized data, redirects and shell arguments are handled safely.</li>
        <li><strong>Telegraf starts again</strong> (its generated configuration used two options the installed version no
        longer accepts) and <strong>CrowdSec starts after a reboot</strong>.</li>
        <li><strong>ThreatShield</strong> keeps local DNS names working, loads its lists in the background with a progress bar
        instead of making Save wait, and no longer overwrites settings saved while it works.</li>
        <li><strong>Package catalog:</strong> the Configure links of Avahi, lldpd, net-snmp, syslog-ng and UDP Broadcast Relay
        open their settings, and Open-VM-Tools no longer shows a service that always looked stopped.</li>
        <li><strong>Cloud images</strong> start the guest tool that matches the hypervisor and keep the domain of a NoCloud
        <code>local-hostname</code>.</li>
      </ul>
      <p>PHP stays at 8.5.12. The FreeBSD snapshot is newer. Which advisories apply to each release is listed on
      <a href="https://security.freesense.org/all/?version=1.1" rel="noopener">security.freesense.org</a>.</p>
      <h2>How to update</h2>
      <p>Systems on 1.1.0, 1.1.5, 1.1.9, 1.1.10 and 1.1.11 update as usual. Systems on 1.1.1 to 1.1.4 need
      <a href="https://docs.freesense.org/releases/previous-1.1/#before-you-update-from-111-to-114-in-119">one console command</a>
      first. This release was upgrade-tested from 1.1.11 on a virtual machine before it was published.</p>
      <p><a href="/download">Download FreeSense 1.1.12</a> or read the
      <a href="https://docs.freesense.org/releases/previous-1.1/#freesense-1112">full release notes</a>.</p>
    `,
  },
  {
    slug: 'freesense-1-1-11',
    date: '2026-10-23',
    tag: 'Release',
    title: 'FreeSense 1.1.11: cloud images are back, same PHP security fix',
    summary:
      'A Stable patch that supersedes 1.1.10. It carries the same PHP 8.5.12 security fix and brings the ZFS and UFS cloud images back, now with the VMware guest tools. Nothing to do first.',
    link: { href: 'https://docs.freesense.org/releases/previous-1.1/#freesense-1111', label: 'Read the release notes' },
    body: `
      <p><strong>FreeSense 1.1.11</strong> is a Stable patch that supersedes 1.1.10. If you are already on 1.1.10 you
      have the PHP fix for CVE-2026-109618 and CVE-2026-109619 and nothing is urgent; 1.1.11 is a normal update. If you
      are still on 1.1.9 or earlier, <strong>update promptly</strong>: see
      <a href="/news/freesense-1-1-10/">the 1.1.10 announcement</a> for why.</p>
      <h2>What is in 1.1.11</h2>
      <ul>
        <li><strong>Cloud images are back.</strong> 1.1.10 shipped without them: the image assembly requires the VMware
        guest tools (<code>open-vm-tools-nox11</code>) in the System repository, and on the 1.1 line that package was not
        built. It is now, as on 1.2, so the ZFS and UFS cloud images are published again and carry the VMware tools next
        to the QEMU guest agent and the FreeSense cloud-init.</li>
        <li><strong>Same PHP 8.5.12</strong>, now compiled by FreeSense on amd64 as it already was on arm64. The installed
        version and configuration do not change.</li>
      </ul>
      <p>Optional Packages are unchanged since 1.1.10. <strong>Development 1.2</strong> ships PHP 8.5.12 since build
      1.2.0-dev.20261020.1792754032, published on 23 October. <strong>FreeSense 1.0</strong> is frozen and receives no fix: upgrade to
      1.1 (the upgrade is one-way, so read
      <a href="https://docs.freesense.org/guides/upgrading-from-1.0/">Upgrading from 1.0</a> first).</p>
      <h2>How to update</h2>
      <p>Systems on 1.1.0, 1.1.5, 1.1.9 and 1.1.10 update from System &rarr; Update as usual. Systems on 1.1.1 to 1.1.4
      need <a href="https://docs.freesense.org/releases/previous-1.1/#before-you-update-from-111-to-114-in-119">one console command</a>
      first. This release was upgrade-tested from 1.1.9 on a virtual machine before it was published.</p>
      <p><a href="/download">Download FreeSense 1.1.11</a> or read the
      <a href="https://docs.freesense.org/releases/previous-1.1/#freesense-1111">full release notes</a>. The advisories that apply to each
      release are listed on <a href="https://security.freesense.org/all/?version=1.1" rel="noopener">security.freesense.org</a>.</p>
    `,
  },
  {
    slug: 'freesense-1-1-10',
    date: '2026-10-22',
    tag: 'Security',
    title: 'FreeSense 1.1.10: update now, two critical PHP vulnerabilities are fixed',
    summary:
      'A Stable security patch. PHP 8.5.12 fixes CVE-2026-109618 and CVE-2026-109619, two critical remote code execution flaws in PHP itself. It also hardens the WebUI, updates HAProxy to 3.4.7 and fixes two smaller problems.',
    link: { href: 'https://docs.freesense.org/releases/previous-1.1/#freesense-1110', label: 'Read the release notes' },
    body: `
      <p><strong>FreeSense 1.1.10</strong> is a Stable security patch. The PHP project fixed two critical
      vulnerabilities on 21 October 2026, and 1.1.10 ships the fixed PHP. <strong>Update promptly.</strong></p>
      <h2>The PHP vulnerabilities</h2>
      <ul>
        <li><strong><a href="https://github.com/php/php-src/security/advisories/GHSA-w8hw-w9fx-j79w" rel="noopener">CVE-2026-109618</a></strong>:
        memory left in an invalid state when a request runs out of memory early, for example during a crafted
        multipart upload.</li>
        <li><strong><a href="https://github.com/php/php-src/security/advisories/GHSA-6wmf-4rv5-p3rp" rel="noopener">CVE-2026-109619</a></strong>:
        state left over from a finished request that a later request on the same worker can reach.</li>
      </ul>
      <p>The PHP project rates both as critical (CVSS 4.0 score 9.2) and says they can allow remote code execution
      without logging in. It says updating PHP is the only complete mitigation. The FreeSense WebUI runs PHP-FPM behind
      nginx; the PHP advisories describe a demonstrated exploit only for Apache's mod_php and say PHP-FPM is affected
      under some conditions, so do not rely on that. FreeSense 1.1.9 and earlier ship PHP 8.5.11, which is affected.</p>
      <p>Until you can update, do not expose the WebUI to the internet. Management access should be limited to
      trusted networks.</p>
      <p><strong>Development 1.2</strong> ships the same PHP 8.5.12 since build 1.2.0-dev.20261020.1792754032,
      published on 23 October. Development is experimental and unsupported. <strong>FreeSense 1.0</strong> is
      frozen and receives no fix: upgrade to 1.1 (the upgrade is one-way, so read
      <a href="https://docs.freesense.org/guides/upgrading-from-1.0/">Upgrading from 1.0</a> first).</p>
      <h2>What else is in 1.1.10</h2>
      <ul>
        <li><strong>WebUI hardening</strong> from our security audit: XML-RPC code execution is limited to the admin
        user, captive portal file names and CSRF checks are tightened, disconnecting a client from the Captive Portal
        widget is a CSRF-checked POST, stored data is no longer unserialized into objects, and old password hashes are
        upgraded to bcrypt at the next login.</li>
        <li><strong>HAProxy 3.4.7</strong> (Optional package, from 3.4.2) fixes buffer overflows in JWT and JWE
        handling, HTTP/2 and HTTP/3 framing problems that could be used for request smuggling, and a number of crashes.</li>
        <li><strong>VXLAN</strong> multicast tunnels with a non-default local port work.</li>
        <li><strong>Cloud images</strong> keep an administrator's password when the cloud configuration is applied again.</li>
      </ul>
      <h2>How to update</h2>
      <p>Systems on 1.1.0, 1.1.5 and 1.1.9 update from System &rarr; Update as usual; update the Optional Packages
      afterwards so HAProxy gets its fix. Systems on 1.1.1 to 1.1.4 need
      <a href="https://docs.freesense.org/releases/previous-1.1/#before-you-update-from-111-to-114-in-119">one console command</a>
      first. Every release is upgrade-tested on a virtual machine before it is published. FreeSense 1.1.9 is not
      withdrawn; it works, but it carries the vulnerable PHP.</p>
      <p><a href="/download">Download FreeSense 1.1.10</a> or read the
      <a href="https://docs.freesense.org/releases/previous-1.1/#freesense-1110">full release notes</a>. The advisories that apply to each
      release are listed on <a href="https://security.freesense.org/all/?version=1.1" rel="noopener">security.freesense.org</a>.</p>
    `,
  },
  {
    slug: 'fleet-self-hosted',
    date: '2026-10-19',
    tag: 'Development',
    title: 'FreeSense Fleet is self-hosted: no cloud, no account, all yours',
    summary:
      "Fleet is not a cloud service. The controller is a FreeSense system you run, your data stays on it, and nothing is sent to FreeSense.",
    image: '/fleet/fleet-dashboard.png',
    imageAlt: 'The FreeSense Fleet dashboard showing seven firewalls online',
    link: { href: '/fleet/', label: 'See FreeSense Fleet' },
    body: `
      <p>Central management usually means a vendor's cloud: you create an account, your firewalls call a service you
      do not run, and your fleet is only as private as that service. <strong>FreeSense Fleet works the other way
      round.</strong> It is self-hosted by design, and it is not a cloud service.</p>
      <h2>What that means</h2>
      <ul>
        <li><strong>No Fleet cloud and no account.</strong> There is no FreeSense-hosted service to sign up for, and no subscription.</li>
        <li><strong>Your data stays on your controller.</strong> The inventory, history, alerts, backups, policies and keys live on the controller. Removing the package does not delete the fleet.</li>
        <li><strong>Nothing is sent to FreeSense.</strong> Fleet makes no connection to FreeSense servers. The invitation points at your controller, and each firewall pins its certificate.</li>
        <li><strong>Encrypted and authenticated.</strong> Firewalls reach the controller over the Fleet WireGuard tunnel, a tailnet, or directly. A firewall joins with your invitation and a 6-digit approval code that you compare on both screens.</li>
        <li><strong>Third parties only if you choose them.</strong> Tailscale is one way to connect, and alerts can go to email, a webhook, Slack or Teams, Telegram, ntfy or Gotify. Fleet works without any of them.</li>
      </ul>
      <h2>Run the controller wherever you want</h2>
      <p>The controller is an ordinary FreeSense system, so you decide where it lives: on your own network, on your own
      server, or inside a tailnet. You can also deploy it from a FreeSense
      <a href="/download/?image=ufs&amp;format=qcow2">cloud image</a> on a server or cloud account that you own, give it a
      public address, and manage your fleet from that secure site. It is still your server and your data, and the
      project runs nothing. Firewalls open the connection to the controller, so only the controller has to be reachable.</p>
      <h2>How it compares</h2>
      <p>The <a href="/compare/#central">Compare page</a> now sets Fleet next to the central managers of pfSense Plus,
      OPNsense, Sophos and UniFi, using only what their own documentation says.</p>
      <h2>Status</h2>
      <p>Fleet is part of the Development line (FreeSense 1.2). It is experimental and not in Stable 1.1, so do not manage
      production firewalls with it yet. Read the
      <a href="https://docs.freesense.org/1.2/configure/fleet/">documentation</a> and the
      <a href="https://docs.freesense.org/1.2/configure/fleet-status/">status page</a> for what was tested.</p>
    `,
  },
  {
    slug: 'security-site',
    date: '2026-10-18',
    tag: 'Security',
    title: 'security.freesense.org: every FreeBSD advisory, and what it means for FreeSense',
    summary:
      "A new site lists every FreeBSD security advisory since 2025 with a decision for FreeSense 1.0, 1.1 and 1.2, and FreeSense's own bugs and issues next to them.",
    link: { href: 'https://security.freesense.org/', label: 'Open the security site' },
    body: `
      <p>FreeSense is built on FreeBSD, so FreeBSD's security advisories matter to us. The new
      <a href="https://security.freesense.org/">security site</a> lists every one of them since 2025 and says what it
      means for each FreeSense version.</p>
      <h2>Open, fixed or not relevant</h2>
      <p>Every advisory has a status for <strong>FreeSense 1.0, 1.1 and 1.2</strong>:</p>
      <ul>
        <li><strong>Open</strong>: it applies to code we build, and the fix is not in the FreeBSD snapshot that version builds from yet.</li>
        <li><strong>Fixed</strong>: FreeBSD corrected it before that snapshot.</li>
        <li><strong>Not relevant</strong>: it is about code FreeSense does not build or ship. The page names the evidence from our build configuration.</li>
      </ul>
      <p>Each advisory has its own page with the CVE IDs, the affected FreeBSD releases, the correction dates and any
      workaround, and links to the original FreeBSD advisory. FreeSense 1.0 is frozen, so an advisory that is open on 1.0
      stays open there; the fix is to update to 1.1.</p>
      <h2>Bugs and issues, too</h2>
      <p>FreeSense's own bugs and issues from GitHub are listed in the same place, each with a badge: Bug, Security
      report or Issue. Open and closed ones are both shown.</p>
      <h2>An honest note on the statuses</h2>
      <p>Most statuses are decided automatically, by comparing the date FreeBSD corrected an advisory with the date of the
      FreeBSD source each version is pinned to, and they are marked <em>auto</em> until a maintainer reviews them. They
      do not tell you whether your own system is exposed: a bug in a kernel module only matters if the module is loaded.
      FreeBSD advisories carry no severity score, so we do not invent one. The
      <a href="https://security.freesense.org/triage/">triage page</a> explains the method and its limits.</p>
      <p>For now the site covers the FreeBSD base system and FreeSense's GitHub issues. Advisories for ports and the
      optional packages are planned next.</p>
      <h2>Report a vulnerability</h2>
      <p>Found a security problem in FreeSense? Please report it
      <a href="https://security.freesense.org/report/">privately</a> so we can fix it before it is public.</p>
    `,
  },
  {
    slug: 'freesense-fleet-preview',
    date: '2026-10-18',
    tag: 'Development',
    title: 'FreeSense Fleet: manage every firewall from one place (1.2 preview)',
    summary:
      'Fleet is central management for FreeSense: guided joining, a live dashboard and wall-screen view, updates in rings, policies, backups and HA pairs. Available now in the Development build.',
    image: '/fleet/fleet-dashboard.png',
    imageAlt: 'The FreeSense Fleet dashboard showing seven firewalls online with a 24-hour pulse grid',
    link: { href: 'https://docs.freesense.org/1.2/configure/fleet/', label: 'Read the Fleet documentation' },
    body: `
      <p><strong>FreeSense Fleet</strong> is the first big feature of the 1.2 line. One firewall runs the Fleet controller
      (the optional package <code>FreeSense-pkg-Fleet</code>); every other firewall joins it with the agent that is part
      of FreeSense itself. Firewalls open the connection, so they can sit behind NAT.</p>
      <h2>What you get</h2>
      <ul>
        <li><strong>Guided joining:</strong> make an invitation, paste it into <em>Add to fleet</em> on the new firewall
        and compare a 6-digit code before you approve. Use the Fleet tunnel, Tailscale or a direct connection.</li>
        <li><strong>A live dashboard and a wall-screen view</strong> with groups, 24-hour availability, alerts and
        internet quality for every firewall.</li>
        <li><strong>Updates in rings</strong> with maintenance windows, rolling reboots, templates and schedules.</li>
        <li><strong>Policies</strong> that audit, fix or lock settings on every firewall.</li>
        <li><strong>HA pairs</strong> set up from two firewalls in a step-by-step guide, with an optional encrypted link.</li>
        <li><strong>Backups</strong> of every firewall, kept on the controller.</li>
      </ul>
      <h2>How far it has been tested</h2>
      <p>In our lab, one controller managed seven firewalls (one of them over Tailscale). A three-ring update of all
      seven took 20 minutes, and an HA pair failed over within seconds when its MASTER lost power. The
      <a href="https://docs.freesense.org/1.2/configure/fleet-status/">status page</a> lists what was tested and what has not
      been proven yet.</p>
      <h2>Development only</h2>
      <p>Fleet is part of the Development line, is experimental and unsupported, and is <strong>not in Stable 1.1</strong>.
      Do not manage production firewalls with it yet. Installed Development systems receive it with the nightly build;
      the controller is installed from <em>System &rarr; Package Manager</em>.</p>
    `,
  },
  {
    slug: 'freesense-1-1-9',
    date: '2026-10-17',
    tag: 'Release',
    title: 'FreeSense 1.1.9: RADIUS works again, plus hardening and PHP 8 fixes',
    summary:
      'A Stable patch release: RADIUS logins work again, older boot environments are locked in the WebUI, PHP 8 warnings are cleared across the WebUI and Optional Packages, and serial-console installs work.',
    link: { href: 'https://docs.freesense.org/releases/previous-1.1/#freesense-119', label: 'Read the release notes' },
    body: `
      <p><strong>FreeSense 1.1.9</strong> is the new Stable release. It follows 1.1.5 and collects the fixes made on
      the 1.1 line since then. The numbers 1.1.6 to 1.1.8 were test builds that were withdrawn before release and
      never published; everything in them is part of 1.1.9.</p>
      <h2>What's new</h2>
      <ul>
        <li><strong>RADIUS logins work again.</strong> Logins through a RADIUS server failed on 1.1.0 to 1.1.5, for
        the WebUI, VPN users and Captive Portal. The RADIUS client was rewritten for PHP 8.5 and supports PAP,
        CHAP-MD5, MS-CHAPv1 and MS-CHAPv2.</li>
        <li><strong>Safer boot environments.</strong> System &rarr; Boot Environments no longer activates a boot
        environment that holds an older release such as 1.0.</li>
        <li><strong>Cleaner under the hood.</strong> PHP 8 fixes on every WebUI page and in the Optional Packages.
        A full crawl of the WebUI with every PHP warning turned on went from about 1,000 warnings to a few
        harmless notices. The fixed packages get new versions, so the Package Manager offers them.</li>
        <li><strong>Security hardening</strong> in the firewall rule editor and the LDAP container lookup, and an
        unused JavaScript library with a known CVE is removed.</li>
        <li><strong>Serial-console installs</strong> no longer stop at the ZFS step.</li>
      </ul>
      <h2>How to update</h2>
      <p>Systems on 1.1.0 and 1.1.5 update from System &rarr; Update as usual; update the Optional Packages
      afterwards. Systems on 1.1.1 to 1.1.4 need
      <a href="https://docs.freesense.org/releases/previous-1.1/#before-you-update-from-111-to-114-in-119">one console command</a>
      first. Every release is upgrade-tested on a virtual machine before it is published.</p>
      <p><a href="/download">Download FreeSense 1.1.9</a> or read the
      <a href="https://docs.freesense.org/releases/previous-1.1/#freesense-119">full release notes</a>. Older notes are on
      <a href="https://docs.freesense.org/releases/previous-1.1/">Previous 1.1 releases</a>.</p>
    `,
  },
  {
    slug: 'freesense-1-1-5',
    date: '2026-10-14',
    tag: 'Release',
    title: 'FreeSense 1.1.5: updates and package changes work again',
    summary:
      'A Stable hotfix for 1.1.1 to 1.1.4, where system updates and package installs stopped with "Another instance of FreeSense-upgrade is running". Those systems need one console command first.',
    link: { href: 'https://docs.freesense.org/releases/previous-1.1/#freesense-115', label: 'Read the release notes' },
    body: `
      <p><strong>FreeSense 1.1.5</strong> is a Stable hotfix. On 1.1.1 to 1.1.4 every system update and every
      package install, update, reinstall and removal stopped with &ldquo;Another instance of FreeSense-upgrade is
      running&rdquo;, because the updater lost the update channel you selected. 1.1.5 fixes the updater and brings
      Threat Shield 1.1.0 from 1.1.4.</p>
      <h2>Before you update from 1.1.1 to 1.1.4</h2>
      <p>The broken updater on those systems cannot install the fix by itself. Open a shell once (console option 8,
      or SSH), run the command from the
      <a href="https://docs.freesense.org/releases/previous-1.1/#before-you-update-from-111-to-114-in-119">1.1.5 release notes</a>,
      then update from System &rarr; Update as usual. Systems on 1.1.0 update normally.</p>
      <h2>What's new</h2>
      <ul>
        <li><strong>Updates work again</strong>, for the system and for Optional Packages.</li>
        <li><strong>The update window opens at once.</strong> System updates and package changes show live
        progress, what the updater is doing and the elapsed time, and say so clearly when another update is
        running.</li>
        <li><strong>Threat Shield</strong> saves reliably, and the threat map and health checks no longer show a
        security-token warning page.</li>
        <li>The login page shows the FreeSense version (you can hide it under System &rarr; General Setup), and
        package versions read <code>1.1</code> instead of <code>1.1_8</code>.</li>
      </ul>
      <p><a href="/download">Download FreeSense 1.1.5</a> or read the
      <a href="https://docs.freesense.org/releases/previous-1.1/#freesense-115">full release notes</a>.</p>
    `,
  },
  {
    slug: 'freesense-1-1-stable',
    date: '2026-10-13',
    tag: 'Release',
    title: 'FreeSense 1.1 is the new Stable release',
    summary:
      'FreeSense 1.1.0 replaces 1.0 as the supported line, with a REST API, custom package repositories, a rebuilt Package Manager, a reworked WebUI, VXLAN, and encrypted remote backups.',
    link: { href: 'https://docs.freesense.org/releases/previous-1.1/#freesense-110', label: 'Read the release notes' },
    body: `
      <p><strong>FreeSense 1.1.0</strong> is now the Stable release, and it replaces 1.0.x as the supported line.
      The 1.0.x downloads stay published, but ordinary fixes now land in 1.1. Development moves on to the rolling
      <strong>1.2</strong> line.</p>
      <h2>What's new</h2>
      <ul>
        <li><strong>REST API.</strong> Version 1 of the FreeSense REST API, with per-user privileges and a built-in
        API Explorer. <a href="https://docs.freesense.org/api/overview/">API documentation</a></li>
        <li><strong>Custom package repositories.</strong> Add your own repositories under System &rarr; Package Manager.
        They always rank below the official FreeSense repositories, and the system upgrader never uses them.
        <a href="https://docs.freesense.org/packages/custom-repositories/">Guide</a></li>
        <li><strong>A rebuilt Package Manager</strong> with filters, a source column, and a review step before
        anything is installed or removed.</li>
        <li><strong>A reworked WebUI.</strong> Grouped top menus, Ctrl+K menu search, and rebuilt pages across the
        base system and packages.</li>
        <li><strong>VXLAN interfaces</strong>, plus new link speed and duplex settings for network interfaces.</li>
        <li><strong>Encrypted remote configuration backups</strong> to S3-compatible storage, WebDAV, or SFTP.</li>
        <li><strong>Threat Shield &amp; DNS Protection</strong>, a new optional package for DNS filtering
        with AdGuard Home. pfBlockerNG has been removed from the catalog; the upgrade guide explains what replaces
        each part of it.</li>
        <li><strong>Security fixes</strong> for the upstream advisories SA-26_05 to SA-26_21, and further hardening
        found by code scanning.</li>
      </ul>
      <p>The full list is in the <a href="https://docs.freesense.org/releases/previous-1.1/#freesense-110">1.1.0 release notes</a>, and
      <a href="https://docs.freesense.org/releases/whats-new-1.1/">What's new in 1.1</a> walks through each feature.</p>
      <h2>Upgrading from 1.0</h2>
      <p>Existing 1.0 systems upgrade in place from the console or the WebUI. The upgrade is one-way: once a system
      runs 1.1, the updater never offers 1.0 again. Back up your configuration first, and check whether you use a
      package that changed, such as pfBlockerNG. The
      <a href="https://docs.freesense.org/guides/upgrading-from-1.0/">upgrade guide</a> covers the details,
      including how ZFS boot environments behave during the upgrade.</p>
      <h2>Platforms</h2>
      <p>Stable 1.1.0 was published for amd64, as an installer ISO and as UFS and ZFS cloud images.
      <strong>Stable 1.1.1</strong> follows from the same sources and adds generic ARM64 (UEFI): an installer image
      plus ARM64 System and Optional Packages. There are no ARM64 cloud images, and the Raspberry Pi appliance images
      stay on the Development line. <a href="https://docs.freesense.org/releases/previous-1.1/#freesense-111">1.1.1 release notes</a></p>
      <h2>Known issues</h2>
      <ul>
        <li>On 1.1.0 the dashboard shows the current time as the build time. This is cosmetic and fixed in
        1.1.1.</li>
        <li>In one upgrade test, the Secure Web Gateway service was stopped after the reboot. It started normally by
        hand. If you use it, check that it is running after you upgrade.</li>
      </ul>
      <p><a href="/download">Download FreeSense 1.1</a> or read the
      <a href="https://docs.freesense.org/">updated documentation</a>.</p>
    `,
  },
  {
    slug: 'introducing-netspider',
    date: '2026-10-04',
    tag: 'New app',
    title: 'Introducing NetSpider: see exactly where your network breaks',
    summary:
      'NetSpider joins the FreeSense family: a free, open-source Layer 2 / Layer 3 diagnostic tool for Windows that maps every device and pinpoints the failing hop.',
    image: '/apps/netspider/spider-web.webp',
    imageAlt: 'NetSpider spider-web view of a home network with per-device latency',
    link: { href: '/apps/netspider', label: 'Meet NetSpider' },
    body: `
      <p>Today we are releasing <strong>NetSpider 0.1.0</strong>, the first app in the FreeSense family that runs on
      your desktop rather than on your firewall. FreeSense protects the edge of your network; NetSpider shows you what
      happens inside it.</p>
      <p>NetSpider finds every device on your network, identifies it, and measures latency both at the MAC level
      (ARP/NDP) and at the IP level (ICMP/TCP). The results appear as a live, animated spider web, so a slow access
      point or a failing switch stands out at a glance.</p>
      <h2>Path Doctor: where does it break?</h2>
      <p>Path Doctor continuously probes every hop from your PC through access points, switches, the router, the ISP
      modem and the ISP's own hops. When something stops answering, its fault locator combines the first failing hop,
      the devices that dropped at the same time and switch-port evidence into an incident with a plain-language root
      cause and a confidence score.</p>
      <h2>Storms, loops and Wi-Fi</h2>
      <p>Storm Center tracks broadcast, multicast and unknown-unicast levels against a learned baseline and maps the top
      sources to their switch port. On a PC with both Ethernet and Wi-Fi, NetSpider can measure true one-way latency
      across the switch and access point by sending frames on one adapter and catching them on the other.</p>
      <h2>Get it</h2>
      <p>NetSpider is Apache-2.0 licensed and runs on Windows 10 and 11 (x64, ARM64 and x86). Choose the per-user
      Setup.exe for automatic updates, a standalone exe or portable zip, or the MSI for managed deployment. It needs
      <a href="https://npcap.com" rel="noopener">Npcap</a> for packet capture and will guide you through installing it.
      This first build is not code-signed yet, so Windows SmartScreen may ask you to confirm.</p>
    `,
  },
  {
    slug: 'raspberry-pi-arm64-preview',
    date: '2026-08-31',
    tag: 'Downloads',
    title: 'ARM64 and Raspberry Pi preview images',
    summary:
      'The download page now offers a generic ARM64 UEFI installer plus experimental Raspberry Pi 4B and Pi 5 D0 appliance images.',
    link: { href: '/download', label: 'Open the download page' },
    body: `
      <p>FreeSense downloads are now architecture-aware. Alongside the supported amd64 images you can choose a generic
      ARM64 UEFI installer, a Raspberry Pi 4B appliance image, or a Pi 5 D0 appliance image that uses third-party
      UEFI firmware.</p>
      <p>ARM64 builds are <strong>experimental and unsupported</strong>. They are meant for labs and testing, not
      production. Each artifact shows its own hardware-verification label; check the
      <a href="https://docs.freesense.org/getting-started/raspberry-pi/">Raspberry Pi flashing guide</a> before you
      start.</p>
    `,
  },
  {
    slug: 'official-cloud-images',
    date: '2026-07-31',
    tag: 'Release',
    title: 'Official FreeSense cloud images',
    summary:
      'Boot a preinstalled FreeSense disk in Proxmox, OpenStack, QEMU/KVM or bhyve: QCOW2 and raw GPT, UFS or ZFS, BIOS and UEFI.',
    link: { href: '/download/?image=ufs&format=qcow2#release-channels', label: 'Choose a cloud image' },
    body: `
      <p>Every FreeSense release now ships preinstalled cloud disks next to the installer ISO. Import a QCOW2 or raw GPT
      image into Proxmox, OpenStack, QEMU/KVM, bhyve or another compatible platform and skip the installer entirely.</p>
      <p>Choose UFS for a compact 16 GiB sparse disk, or ZFS for a 32 GiB disk with boot environments. Images support
      BIOS and UEFI, grow the root disk automatically, include the QEMU guest agent, and read NoCloud, ConfigDrive and
      OpenStack metadata on first boot. See the
      <a href="https://docs.freesense.org/getting-started/cloud-images/">cloud deployment guide</a> for details.</p>
    `,
  },
];

export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  });
}
