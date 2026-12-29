# Has your distro shipped the fixed NVIDIA driver yet (580.196.11 / 595.112.13 / 620.73.04)?
# No GPU in CI, so this checks what each distro's repos offer, which is what decides when you get the fix.

step "Refresh package lists" -- pkg_refresh

case "$FN_DISTRO" in
  ubuntu)
    step "Enable the restricted component" -- bash -c 'apt-get install -y -q software-properties-common >/dev/null && add-apt-repository -y restricted >/dev/null && add-apt-repository -y multiverse >/dev/null && apt-get update -q >/dev/null; echo ok'
    step "NVIDIA driver packages Ubuntu offers" -- bash -c 'apt-cache search --names-only "^nvidia-driver-[0-9]+(-open)?$" | sort -V'
    step "Versions of each branch" -- bash -c 'for p in $(apt-cache search --names-only "^nvidia-driver-[0-9]+$" | cut -d" " -f1 | sort -V | tail -4); do printf "%s " "$p"; apt-cache policy "$p" | awk "/Candidate/{print \$2}"; done'
    ;;
  debian)
    step "Enable contrib and non-free" -- bash -c 'f=/etc/apt/sources.list.d/debian.sources; sed -i "s/^Components: main$/Components: main contrib non-free non-free-firmware/" $f && grep Components $f && apt-get update -q >/dev/null; echo ok'
    step "NVIDIA driver Debian offers" -- apt-cache policy nvidia-driver
    try  "Open kernel module package" -- apt-cache policy nvidia-open-kernel-dkms
    ;;
  fedora)
    note "Fedora doesn't ship NVIDIA's driver; most people get it from RPM Fusion (akmod-nvidia)."
    step "Add RPM Fusion free and nonfree" -- bash -c 'v=$(rpm -E %fedora); dnf install -y -q https://mirrors.rpmfusion.org/free/fedora/rpmfusion-free-release-$v.noarch.rpm https://mirrors.rpmfusion.org/nonfree/fedora/rpmfusion-nonfree-release-$v.noarch.rpm && echo ok'
    step "NVIDIA driver RPM Fusion offers" -- dnf repoquery --latest-limit=1 --qf '%{name} %{version}-%{release}\n' akmod-nvidia xorg-x11-drv-nvidia
    try  "Older long-term branch (580xx)" -- dnf repoquery --latest-limit=1 --qf '%{name} %{version}-%{release}\n' akmod-nvidia-580xx
    ;;
  arch)
    step "NVIDIA open module Arch offers" -- pacman -Si nvidia-open
    step "NVIDIA userspace Arch offers" -- pacman -Si nvidia-utils
    try  "580xx branch in the repos" -- pacman -Si nvidia-580xx-utils
    ;;
esac

step "Compare with the fixed versions" -- bash -c '
fixed="580.196.11 595.112.13 620.73.04"
case "$FN_DISTRO" in
  ubuntu) vs=$(for p in $(apt-cache search --names-only "^nvidia-driver-[0-9]+$" | cut -d" " -f1); do apt-cache policy "$p" | awk "/Candidate/{print \$2}"; done) ;;
  debian) vs=$(apt-cache policy nvidia-driver | awk "/Candidate/{print \$2}") ;;
  fedora) vs=$(dnf repoquery --qf "%{version}\n" akmod-nvidia akmod-nvidia-580xx 2>/dev/null) ;;
  arch) vs=$(pacman -Si nvidia-utils | awk "/^Version/{print \$3}") ;;
esac
for v in $vs; do
  up=$(echo "$v" | sed -E "s/^[0-9]+://; s/-.*//")
  br=${up%%.*}
  want=""; for f in $fixed; do [ "${f%%.*}" = "$br" ] && want=$f; done
  if [ -z "$want" ]; then echo "$up: branch $br is not in the bulletin (older branch: move to a current one)";
  elif [ "$(printf "%s\n%s\n" "$want" "$up" | sort -V | head -1)" = "$want" ]; then echo "$up: fixed (needs $want)";
  else echo "$up: NOT fixed yet (needs $want)"; fi
done'
