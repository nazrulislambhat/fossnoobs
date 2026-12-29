# Does Ubuntu 26.04 LTS offer 26.10 only after you switch Prompt=lts to Prompt=normal?
# Only meaningful on Ubuntu; other distros record a note and stop.

if [ "$FN_DISTRO" != ubuntu ]; then
  note "Ubuntu-only test; nothing to run on $FN_PRETTY."
  step "Not applicable on $FN_DISTRO" -- true
  return 0 2>/dev/null || true
fi

step "Release we start from" -- bash -c '. /etc/os-release; echo "$PRETTY_NAME ($VERSION_CODENAME)"'
step "Refresh package lists" -- pkg_refresh
step "Install the release upgrader" -- pkg_install ubuntu-release-upgrader-core ca-certificates
step "Default upgrade policy" -- grep -n '^Prompt' /etc/update-manager/release-upgrades
try  "Check for a new release with Prompt=lts" -- do-release-upgrade -c
step "Switch to every release (the post's command)" -- sed -i 's/^Prompt=lts/Prompt=normal/' /etc/update-manager/release-upgrades
step "Policy after the change" -- grep -n '^Prompt' /etc/update-manager/release-upgrades
try  "Check for a new release with Prompt=normal" -- do-release-upgrade -c
step "Switch back to LTS-only" -- sed -i 's/^Prompt=normal/Prompt=lts/' /etc/update-manager/release-upgrades
step "Policy restored" -- grep -n '^Prompt' /etc/update-manager/release-upgrades
