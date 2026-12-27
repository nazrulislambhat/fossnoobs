# Distrobox 2.0: what the distro repos ship, what the upstream one-liner installs,
# and the v2 commands (migrate, dry-run, compatibility list) that need no running containers.
# Runs as root inside a clean container. $FN_DISTRO is fedora | ubuntu | debian | arch.

step "Refresh package lists" -- pkg_refresh
step "Install curl, tar and certificates" -- pkg_install curl tar ca-certificates

# What does the distro's own package give you today?
try "Install distrobox from the distro repos" -- pkg_install distrobox
if quiet command -v distrobox; then
  try "Check the distro package's version" -- distrobox version
  note "Distro package on $FN_PRETTY: $(distrobox version 2>&1 | tail -n1)"
  # Remove it so it can't shadow the upstream install below.
  case "$FN_DISTRO" in
    fedora) quiet dnf remove -y distrobox ;;
    ubuntu | debian) quiet apt-get remove -y distrobox ;;
    arch) quiet pacman -Rns --noconfirm distrobox ;;
  esac
  hash -r
else
  note "No distrobox package installable from the default repos on $FN_PRETTY."
fi

step "Download the upstream install script" -- curl -sSfL -o /tmp/install https://raw.githubusercontent.com/89luca89/distrobox/main/install

# The classic one-liner, with no options, into a throwaway prefix.
step "Run the install script with no options" -- sh /tmp/install --prefix /opt/dbx-default
step "Check which version the default install gave" -- /opt/dbx-default/bin/distrobox version

# Ask for the 2.0.0 release explicitly.
step "Install distrobox 2.0.0 with --version" -- sh /tmp/install --version 2.0.0
step "Check the installed version" -- distrobox --version
step "List the v1 compatibility links" -- bash -c 'ls -l /usr/local/bin/ | grep distrobox'
step "Show the top-level commands" -- distrobox --help
step "Show the migrate options" -- distrobox migrate --help
# distrobox refuses to do anything without a container manager on PATH, even a dry run.
try "Run create with no container manager installed" -- distrobox create --dry-run --image debian:stable --name test
step "Install podman" -- pkg_install podman
step "Print the create command without running it" -- distrobox create --dry-run --image debian:stable --name test
step "Show the first images in the compatibility list" -- bash -c 'distrobox create --compatibility | head -n 10'

# A real container needs a container engine that works inside this (unprivileged) CI container.
try "Create a real distrobox with podman" -- distrobox create --yes --image docker.io/library/alpine:latest --name labbox
try "Run a command inside it" -- distrobox enter labbox -- cat /etc/os-release
try "Preview a migration of every container" -- distrobox migrate --all --dry-run

# The CI can't fetch artifacts from here, so also print the full log and result to the job log.
_finish >/dev/null
echo "::group::FN full log"; cat "$FN_OUT/log.txt"; echo "::endgroup::"
echo "FN_RESULT_JSON $(tr -d '\n' < "$FN_OUT/result.json")"
