# ASAP Local: install, update, uninstall

Everything about installing and updating the desktop app (ASAP Local) from its public release
installers, plus where it keeps its data.

## Contents

- [One command per OS](#one-command-per-os)
- [Environment variables](#environment-variables)
- [Release assets](#release-assets)
- [Signature and provenance](#signature-and-provenance)
- [What each OS warns about](#what-each-os-warns-about)
- [Updating](#updating)
- [Uninstalling](#uninstalling)
- [Data locations](#data-locations)
- [Troubleshooting](#troubleshooting)

## One command per OS

| System | Command |
| --- | --- |
| macOS (Apple silicon), Linux | `curl -fsSL https://raw.githubusercontent.com/Univers42/asap/main/install.sh \| sh` |
| Windows 10/11 (x64) | `irm https://raw.githubusercontent.com/Univers42/asap/main/install.ps1 \| iex` |

What the shell installer does: find the newest `asap-local-v<version>` release (it parses the
releases feed and takes the highest version among the 10 latest entries), download the asset for
this OS, check it against that release's `SHA256SUMS.txt`, then place it (`install.sh:35-37`,
`install.sh:50`, `install.sh:53-54`). The PowerShell installer does the same with
`osionos-Setup-<version>.exe` (`install.ps1:51-53`, `install.ps1:60`, `install.ps1:66-74`).

Linux defaults to the `.deb`; set `ASAP_FORMAT=appimage` for the single-file build in
`~/.local/bin` with no sudo (`install.sh:11`). macOS installs `osionos.app` into
`/Applications` (`install.sh:72`).

## Environment variables

| Variable | Where | Meaning |
| --- | --- | --- |
| `ASAP_VERSION` | both (`install.sh:10`, `install.ps1:9`) | install that release instead of the newest, e.g. `0.6.92`; digits and dots only (`install.sh:129`) |
| `ASAP_FORMAT` | `install.sh:11`, `install.sh:116` | `deb` (default) or `appimage` |
| `ASAP_APP_DIR` | `install.sh:13` | macOS: the folder `osionos.app` goes in (default `/Applications`); must be a writable folder (`install.sh:74`) |

## Release assets

| System | File | After the check passes |
| --- | --- | --- |
| macOS (Apple silicon) | `osionos-<version>-arm64.dmg` | Open the dmg, drag osionos to Applications; first launch is refused — System Settings → Privacy & Security → **Open Anyway** |
| Windows 10/11 (x64) | `osionos-Setup-<version>.exe` | SmartScreen: **More info → Run anyway** |
| Debian 12+, Ubuntu 22.04+ (x64) | `*.deb` | `sudo apt install ./osionos-desktop_<version>_amd64.deb` |
| Other Linux (x64, glibc 2.35+) | `*.AppImage` | `chmod +x osionos-*.AppImage && ./osionos-*.AppImage` |

There is no Intel Mac build (`install.sh:71`, `RELEASE-NOTES.md:194`).

## Signature and provenance

- The installers verify **SHA-256 only** (`install.sh:53`, `install.ps1:66-69`); the release
  notes say the command "checks the SHA-256 only" and does not run the attestation check
  (`RELEASE-NOTES.md:82`).
- A checksum proves the download was not corrupted, not who built it
  (`RELEASE-NOTES.md:93`).
- Provenance check, run by hand or by the in-app updater:
  `gh attestation verify <downloaded file> -R Univers42/asap` (`RELEASE-NOTES.md:89`,
  `RELEASE-NOTES.md:103-104`).

## What each OS warns about

- **macOS:** builds are not code-signed, so the first launch is refused; open System Settings →
  Privacy & Security → **Open Anyway** (`RELEASE-NOTES.md:85`, `RELEASE-NOTES.md:98`).
- **Windows:** SmartScreen shows "Windows protected your PC" → **More info → Run anyway**
  (`RELEASE-NOTES.md:85`, `RELEASE-NOTES.md:99`).
- **Windows 11 with Smart App Control on:** it runs only apps signed with a certificate Windows
  trusts, has no "run anyway", and blocks both installer and app; until signed builds exist,
  the app runs only while Smart App Control is off (Windows Security → App & browser control →
  Smart App Control settings) (`RELEASE-NOTES.md:109-115`, `install.ps1:30`). Whether Smart App
  Control is on is read from a registry value Microsoft does not document (`install.ps1:20`).

## Updating

- **In the app:** the **Update** button in the top bar finds the newest release, asks first,
  checks the release-workflow attestation inside the app, installs and restarts
  (`RELEASE-NOTES.md:103-105`). Linux `.deb` updates need PackageKit (password box titled
  "Install untrusted local file"); an AppImage is replaced in place; a Microsoft Store copy is
  updated by the Store (`RELEASE-NOTES.md:105-107`).
- **By hand:** re-run the installer with `ASAP_VERSION=x.y.z`.
- The in-app updater needs a version that already has it (`RELEASE-NOTES.md:103`).

## Uninstalling

No uninstall script ships. Remove the app the way the OS usually does (drag to trash, app list,
`apt remove`). Two leftovers to know:

- Windows: the installer adds the app folder to the user PATH and "Uninstalling the app leaves
  that PATH entry behind" (`install.ps1:18`).
- Data stays on disk — see the next section; delete it only if the workspaces are not wanted.

## Data locations

| What | Where |
| --- | --- |
| Default workspace root | `<Documents>/ASAP` (`main.js:234`) |
| First start on macOS | the first workspace is created in `~/ASAP`, not `~/Documents`, to avoid the Documents privacy prompt on first run (`desktop-documents-dir.js:24-28`, `localWorkspaces.mjs:24-28`, `localWorkspaces.mjs:134`) |
| App data | `<userData>/files-edition/` (`desktop-files-edition.js:50`), which holds `workspaces.json` (`desktop-files-edition.js:124`) and `ai-provider.json` (`desktop-files-edition.js:134`) |
| Profile list | `<userData>/profiles.json` (`main.js:82`) |
| Override the documents dir | env `ASAP_DOCUMENTS_DIR`; must be an absolute path that exists and is a directory (`desktop-documents-dir.js:6-20`) |

`userData` is Electron's default for the product name `osionos`
(`apps/osionos-electron/package.json:3`): `~/.config/osionos` on Linux,
`~/Library/Application Support/osionos` on macOS, `%APPDATA%\osionos` on Windows. That mapping
is derived from the product name, not from a run on each OS — treat it as unverified until
checked on the target machine.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| "the .deb needs root and there is no sudo here" | re-run with `ASAP_FORMAT=appimage` (`install.sh:65`) |
| "ASAP Local has no build for Intel Macs" | no fix; the machine is not supported (`install.sh:71`) |
| "$dest is not a folder you can write" | set `ASAP_APP_DIR` to a writable folder (`install.sh:74`) |
| "no asap-local release found" | the feed's 10 latest releases hold no match; set `ASAP_VERSION=x.y.z` (`install.sh:123-126`) |
| macOS refuses the first launch | System Settings → Privacy & Security → **Open Anyway** (`RELEASE-NOTES.md:98`) |
| SmartScreen blocks the exe | **More info → Run anyway** (`RELEASE-NOTES.md:99`) |
| Smart App Control blocks everything | no bypass exists; ASAP Local cannot run while it is on. Turning it off lowers the machine's protection, and whether it can be turned back on without a Windows reset is unverified: tell the user and let them decide (`RELEASE-NOTES.md:109-115`) |
| Download might be tampered with | `gh attestation verify <file> -R Univers42/asap` (`RELEASE-NOTES.md:89`) |

## Sources

Paths are relative to the monorepo root unless they carry the `apps/osionos-electron/` prefix.
Files at the `Univers42/asap` root: `install.sh`, `install.ps1`. The osionos app (submodule) paths are
relative to `apps/osionos/app`.

- `install.sh:10-16`, `install.sh:35-36`, `install.sh:50-54`, `install.sh:65`, `install.sh:71-74`,
  `install.sh:109-129`
- `install.ps1:9-20`, `install.ps1:30`, `install.ps1:49-69`
- `apps/osionos-electron/RELEASE-NOTES.md:76-93`, `apps/osionos-electron/RELEASE-NOTES.md:96-107`,
  `apps/osionos-electron/RELEASE-NOTES.md:109-115`, `apps/osionos-electron/RELEASE-NOTES.md:194`
- `apps/osionos-electron/desktop-documents-dir.js:6-32`
- `apps/osionos-electron/native/localWorkspaces.mjs:24-28`, `apps/osionos-electron/native/localWorkspaces.mjs:134`
- `apps/osionos-electron/desktop-files-edition.js:50`, `apps/osionos-electron/desktop-files-edition.js:124`,
  `apps/osionos-electron/desktop-files-edition.js:134`
- `apps/osionos-electron/main.js:82`, `apps/osionos-electron/main.js:221`, `apps/osionos-electron/main.js:234`
- `apps/osionos-electron/package.json:3`
