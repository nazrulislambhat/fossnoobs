# Beginner guide to package managers: the same everyday jobs (refresh, search, read about,
# install, find the owner of a file, check for updates, upgrade, remove, clean up, read the history)
# done with each distro's own tool, plus adding Flathub with Flatpak.
# Runs as root inside a clean container. $FN_DISTRO is fedora | ubuntu | debian | arch.
# Each step calls the distro's real command (not the harness helper) so the log shows what readers type.

APP=htop

case "$FN_DISTRO" in
  ubuntu | debian)
    PM_VERSION='apt --version'
    PM_REFRESH='apt update'
    PM_SEARCH="apt search --names-only ^$APP\$"
    PM_INFO="apt show $APP"
    PM_INSTALL="apt install -y $APP"
    PM_OWNER='dpkg -S /usr/bin/htop'
    PM_COUNT='apt list --installed 2>/dev/null | grep -c installed'
    PM_CHECK='apt list --upgradable'
    PM_UPGRADE='apt upgrade -y'
    PM_REMOVE="apt remove -y $APP"
    PM_AUTOREMOVE='apt autoremove -y'
    PM_HISTORY='tail -n 12 /var/log/apt/history.log'
    ;;
  fedora)
    PM_VERSION='dnf --version'
    PM_REFRESH='dnf makecache'
    PM_SEARCH="dnf search $APP"
    PM_INFO="dnf info $APP"
    PM_INSTALL="dnf install -y $APP"
    PM_OWNER='rpm -qf /usr/bin/htop'
    PM_COUNT='rpm -qa | wc -l'
    PM_CHECK='dnf check-upgrade'
    PM_UPGRADE='dnf upgrade -y'
    PM_REMOVE="dnf remove -y $APP"
    PM_AUTOREMOVE='dnf autoremove -y'
    PM_HISTORY='dnf history list'
    ;;
  arch)
    PM_VERSION='pacman --version'
    PM_REFRESH='pacman -Sy'
    PM_SEARCH="pacman -Ss ^$APP\$"
    PM_INFO="pacman -Si $APP"
    PM_INSTALL="pacman -S --noconfirm $APP"
    PM_OWNER='pacman -Qo /usr/bin/htop'
    PM_COUNT='pacman -Q | wc -l'
    PM_CHECK='pacman -Qu'
    PM_UPGRADE='pacman -Syu --noconfirm'
    PM_REMOVE="pacman -R --noconfirm $APP"
    PM_AUTOREMOVE='pacman -Qdtq | pacman -Rns --noconfirm -'
    PM_HISTORY='tail -n 12 /var/log/pacman.log'
    ;;
esac

step "Which package manager version is this?" -- bash -c "$PM_VERSION | head -n 3"
step "Refresh the list of available packages" -- bash -c "$PM_REFRESH"
step "Search for htop" -- bash -c "$PM_SEARCH"
step "Read about htop before installing" -- bash -c "$PM_INFO"
try  "Is htop already installed? (should not be)" -- bash -c 'command -v htop'
step "Install htop" -- bash -c "$PM_INSTALL"
step "htop runs" -- htop --version
step "Which package owns /usr/bin/htop?" -- bash -c "$PM_OWNER"
step "Count installed packages" -- bash -c "$PM_COUNT"
# dnf check-upgrade exits 100 when updates exist; pacman -Qu exits 1 when none do. Both are fine.
try  "Check what would be updated" -- bash -c "$PM_CHECK | head -n 15"
step "Upgrade everything" -- bash -c "$PM_UPGRADE"
step "Remove htop" -- bash -c "$PM_REMOVE"
step "htop is gone" -- bash -c '! command -v htop && echo "htop removed"'
# pacman -Rns - fails when there are no orphans to remove; that is not an error for readers.
try  "Clean up packages nothing needs any more" -- bash -c "$PM_AUTOREMOVE"
try  "Read the package history" -- bash -c "$PM_HISTORY"

# Flatpak and Flathub: install the tool, add Flathub exactly as flathub.org/setup says,
# and look an app up. Installing and running apps needs a desktop session and large runtimes,
# so the lab stops short of that.
try  "Install Flatpak" -- bash -c "case $FN_DISTRO in ubuntu|debian) apt install -y flatpak;; fedora) dnf install -y flatpak;; arch) pacman -S --noconfirm flatpak;; esac"
if quiet command -v flatpak; then
  step "Flatpak version" -- flatpak --version
  step "Add the Flathub repository" -- flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo
  step "Running it twice is harmless" -- flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo
  step "List remotes" -- flatpak remotes
  try  "Look up an app on Flathub" -- flatpak remote-info flathub org.gnome.Calculator
  try  "Count apps on Flathub" -- bash -c 'flatpak remote-ls flathub --app --columns=application | wc -l'
else
  note "Flatpak could not be installed from the default repos on $FN_PRETTY."
fi
