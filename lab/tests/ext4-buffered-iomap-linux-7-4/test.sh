# Would a default ext4 filesystem qualify for Linux 7.4's buffered_iomap path?
# The mount option itself needs a 7.4 kernel and a real mount, which a container can't give us.
# What we can check is the on-disk side: the iomap path is skipped for the whole filesystem if the
# superblock has inline_data, encrypt or verity, and per file if the file isn't extent-mapped.
# Runs as root inside a clean container. $FN_DISTRO is fedora | ubuntu | debian | arch.

step "Refresh package lists" -- pkg_refresh
step "Install e2fsprogs" -- pkg_install e2fsprogs
step "Check the e2fsprogs version" -- mke2fs -V

step "Create a 256 MiB image and some files to put in it" -- bash -c 'truncate -s 256M /tmp/ext4.img && mkdir -p /tmp/seed && echo hello > /tmp/seed/hello.txt && head -c 4M /dev/urandom > /tmp/seed/big.bin'

# Plain mkfs.ext4 with the distro's own /etc/mke2fs.conf defaults.
step "Make an ext4 filesystem with the distro defaults" -- mkfs.ext4 -q -F -d /tmp/seed /tmp/ext4.img
step "Show the superblock features" -- bash -c 'dumpe2fs -h /tmp/ext4.img 2>/dev/null | grep -E "^Filesystem features|^Default mount options"'
step "Confirm no inline_data, encrypt or verity feature" -- bash -c '! dumpe2fs -h /tmp/ext4.img 2>/dev/null | grep "^Filesystem features" | grep -wE "inline_data|encrypt|verity"'
step "Confirm a file is extent-mapped" -- bash -c 'debugfs -R "stat /big.bin" /tmp/ext4.img 2>/dev/null | grep -E "^Inode:|Flags:" && debugfs -R "ex /big.bin" /tmp/ext4.img'

# A filesystem that has ever had fscrypt switched on carries the encrypt feature flag.
step "Make a second filesystem with the encrypt feature" -- mkfs.ext4 -q -F -O encrypt /tmp/ext4.img
step "Show that the encrypt flag is now set" -- bash -c 'dumpe2fs -h /tmp/ext4.img 2>/dev/null | grep "^Filesystem features" | grep -w encrypt'

# A filesystem upgraded from ext3 keeps its old files block-mapped (no extents flag).
step "Make an ext3 filesystem with files in it" -- mkfs.ext3 -q -F -d /tmp/seed /tmp/ext4.img
step "Turn on the extent feature, as an ext3-to-ext4 upgrade does" -- tune2fs -O extent /tmp/ext4.img
step "Ask for the old file's extent tree" -- debugfs -R "ex /big.bin" /tmp/ext4.img
step "Show the old file's inode flags" -- bash -c 'debugfs -R "stat /big.bin" /tmp/ext4.img 2>/dev/null | grep -E "Flags:"'
note "e2fsprogs $(mke2fs -V 2>&1 | head -1 | awk '{print $2}') on $FN_PRETTY"

# Also print the full step log and raw step records into the CI job log, so the results can be read
# from the run page even when the results commit can't be pushed.
echo "::group::FN full log"; cat "$FN_OUT/log.txt"; echo "::endgroup::"
echo "FN_STEPS_BEGIN"; cat "$FN_OUT/steps.jsonl"; echo "FN_STEPS_END"
echo "FN_NOTES_BEGIN"; cat "$FN_OUT/notes.txt"; echo "FN_NOTES_END"
