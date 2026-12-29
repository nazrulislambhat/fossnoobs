# Full zoxide guide: install, shell hooks for bash/zsh/fish, everyday commands, the --cmd option,
# removing entries, the data directory, and importing from z and autojump.
# Runs as root inside a clean container. $FN_DISTRO is fedora | ubuntu | debian | arch.

step "Refresh package lists" -- pkg_refresh

try "Install zoxide from the distro repos" -- pkg_install zoxide
if ! quiet command -v zoxide; then
  note "zoxide was not installable from the default repos on $FN_PRETTY; used the upstream install script instead."
  fix "Install curl" -- pkg_install curl ca-certificates
  fix "Install zoxide with the upstream script" -- bash -c 'curl -sSfL https://raw.githubusercontent.com/ajeetdsouza/zoxide/main/install.sh | sh'
  export PATH="$HOME/.local/bin:$PATH"
fi
step "Check the installed version" -- zoxide --version

# Shells
try "Install zsh and fish" -- pkg_install zsh fish
step "Bash hook" -- bash -c 'echo "eval \"\$(zoxide init bash)\"" >> ~/.bashrc && tail -1 ~/.bashrc'
try  "Zsh hook generates" -- bash -c 'command -v zsh && zoxide init zsh | head -5'
try  "Fish hook generates" -- bash -c 'command -v fish && zoxide init fish | head -5'

# Everyday use
step "Create directories to visit" -- mkdir -p /srv/projects/fossnoobs/site /srv/projects/other /root/notes/linux
# The bash hook records a directory each time the prompt is drawn; a script never draws one,
# so call the hook function the prompt would run after each cd.
step "Visit them through the hook" -- bash -ic 'for d in /srv/projects/fossnoobs/site /srv/projects/other /root/notes/linux /srv/projects/fossnoobs/site; do cd "$d"; __zoxide_hook; done; echo visited'
step "List what zoxide learned, with scores" -- zoxide query --list --score
step "Jump with one keyword" -- bash -ic 'cd / && z site && pwd'
step "Jump with two keywords (in order)" -- bash -ic 'cd / && z notes linux && pwd'
step "Jump to the parent of the best match with z .." -- bash -ic 'cd /srv/projects/fossnoobs/site && z .. && pwd'
try  "Query a keyword without jumping" -- zoxide query fossnoobs
try  "zi needs fzf" -- bash -ic 'type zi'
try  "Is fzf installed?" -- bash -c 'command -v fzf || echo "fzf not installed"'

# Replace cd entirely
step "Hook with --cmd cd" -- bash -c 'zoxide init bash --cmd cd | grep -m3 -E "^function (cd|cdi|__zoxide_z)"'
step "cd jumps with --cmd cd" -- bash -c 'eval "$(zoxide init bash --cmd cd)"; cd / && cd site && pwd'

# Housekeeping
step "Remove an entry" -- bash -c 'zoxide remove /srv/projects/other && zoxide query --list'
step "Where the database lives" -- bash -c 'ls -l ${XDG_DATA_HOME:-$HOME/.local/share}/zoxide/'
step "Custom data directory with _ZO_DATA_DIR" -- bash -c 'mkdir -p /tmp/zo && _ZO_DATA_DIR=/tmp/zo zoxide add /srv && ls /tmp/zo && _ZO_DATA_DIR=/tmp/zo zoxide query --list'
step "Exclude directories with _ZO_EXCLUDE_DIRS" -- bash -c 'mkdir -p /tmp/secret && export _ZO_EXCLUDE_DIRS="/tmp/secret"; eval "$(zoxide init bash)"; cd /tmp/secret; __zoxide_hook; cd /; zoxide query --list | grep -c /tmp/secret || true'

# Migrating
step "Create a sample z data file" -- bash -c 'mkdir -p /tmp/from-z && printf "/tmp/from-z|42|1764633600\n" > ~/.z'
try  "Import from z with the old --from syntax" -- zoxide import --from=z ~/.z --merge
try  "Import from z with the new syntax" -- zoxide import --merge z
step "Imported z directory is known" -- bash -c 'zoxide query --list | grep /tmp/from-z'
step "Create a sample autojump database" -- bash -c 'mkdir -p /tmp/from-aj ~/.local/share/autojump && printf "10.0\t/tmp/from-aj\n" > ~/.local/share/autojump/autojump.txt'
try  "Import from autojump (old syntax)" -- zoxide import --from=autojump ~/.local/share/autojump/autojump.txt --merge
try  "Import from autojump (new syntax)" -- zoxide import --merge autojump
try  "Imported autojump directory is known" -- bash -c 'zoxide query --list | grep /tmp/from-aj'
