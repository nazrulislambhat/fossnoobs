# Retest: the classic zoxide setup (install from the distro repos, hook into bash, jump to a directory).
# Runs as root inside a clean container. $FN_DISTRO is fedora | ubuntu | debian | arch.

step "Refresh package lists" -- pkg_refresh

# The classic guide says: install zoxide from your distro's repos.
try "Install zoxide from the distro repos" -- pkg_install zoxide

if ! quiet command -v zoxide; then
  note "zoxide was not installable from the default repos on $FN_PRETTY; used the upstream install script instead."
  fix "Install curl" -- pkg_install curl ca-certificates
  fix "Install zoxide with the upstream script" -- bash -c 'curl -sSfL https://raw.githubusercontent.com/ajeetdsouza/zoxide/main/install.sh | sh'
  export PATH="$HOME/.local/bin:$PATH"
fi

step "Check the installed version" -- zoxide --version

# The guide's shell hook.
step "Add the bash hook" -- bash -c 'echo "eval \"\$(zoxide init bash)\"" >> ~/.bashrc'

step "Create two directories to visit" -- mkdir -p /tmp/projects/fossnoobs /tmp/notes

step "Teach zoxide the directories" -- bash -c 'zoxide add /tmp/projects/fossnoobs && zoxide add /tmp/notes'

step "Jump with z (interactive shell)" -- bash -ic 'cd / && z fossnoobs && pwd'

step "Query the database" -- zoxide query --list

# Most guides also show migrating history from z with the --from flag.
# zoxide 0.10.0 changed import to take a subcommand, so check both syntaxes.
step "Create a sample z history file" -- bash -c 'mkdir -p /tmp/from-z && printf "/tmp/from-z|42|1764633600\n" > /tmp/z-data'
try "Show import help" -- zoxide import --help
try "Import from z with the guide's --from syntax" -- zoxide import --from=z /tmp/z-data --merge

if ! quiet bash -c 'zoxide query --list | grep -q /tmp/from-z'; then
  try "Show the z import options" -- zoxide import z --help
  # 0.10.0 has no path argument: it reads z's data file from its default location, ~/.z.
  fix "Import from z with the new syntax (data file at ~/.z)" -- bash -c 'cp /tmp/z-data ~/.z && zoxide import --merge z'
  note "The guide's 'zoxide import --from=z' syntax fails on zoxide $(zoxide --version | cut -d" " -f2)."
fi

step "Confirm the imported directory is known" -- bash -c 'zoxide query --list | grep /tmp/from-z'
