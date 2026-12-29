# Which kernel does each distro offer right now, and how do you check yours?
# Runs as root in a clean container. Note: uname -r inside a container shows the HOST's kernel
# (the CI runner's), not the distro's, so the repo check is what tells us when 7.4 arrives.

step "Refresh package lists" -- pkg_refresh

step "Kernel the machine is running (host kernel in a container)" -- uname -r
step "Kernel version from /proc" -- cat /proc/version

case "$FN_DISTRO" in
  fedora)
    step "Kernel offered by Fedora's repos" -- dnf repoquery --latest-limit=1 --qf '%{name} %{version}-%{release}\n' kernel
    try  "Kernel in updates-testing" -- dnf repoquery --enablerepo=updates-testing --latest-limit=1 --qf '%{name} %{version}-%{release}\n' kernel
    ;;
  ubuntu)
    step "Kernel offered by Ubuntu's repos (generic meta-package)" -- apt-cache policy linux-image-generic
    try  "HWE kernel meta-package" -- apt-cache policy linux-image-generic-hwe-$(. /etc/os-release; echo "$VERSION_ID")
    ;;
  debian)
    step "Kernel offered by Debian's repos" -- apt-cache policy linux-image-amd64
    try  "Kernel in backports" -- bash -c '. /etc/os-release; echo "deb http://deb.debian.org/debian ${VERSION_CODENAME}-backports main" > /etc/apt/sources.list.d/bp.list && apt-get update -q >/dev/null && apt-cache policy linux-image-amd64 | sed -n "1,12p"'
    ;;
  arch)
    step "Kernel offered by Arch's repos" -- pacman -Si linux
    try  "LTS kernel" -- pacman -Si linux-lts
    ;;
esac

step "Is the offered kernel 7.4 or newer?" -- bash -c '
case "$FN_DISTRO" in
  fedora) v=$(dnf repoquery --latest-limit=1 --qf "%{version}\n" kernel 2>/dev/null | tail -1) ;;
  ubuntu) v=$(apt-cache policy linux-image-generic | awk "/Candidate/{print \$2}") ;;
  debian) v=$(apt-cache policy linux-image-amd64 | awk "/Candidate/{print \$2}") ;;
  arch) v=$(pacman -Si linux | awk "/^Version/{print \$3}") ;;
esac
echo "offered: $v"
mm=$(echo "$v" | grep -oE "^[0-9]+\.[0-9]+")
if [ "$(printf "%s\n7.4\n" "$mm" | sort -V | head -1)" = "7.4" ]; then echo "7.4 or newer: yes"; else echo "7.4 or newer: not yet"; fi'
