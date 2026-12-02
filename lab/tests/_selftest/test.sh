# Harness self-test: needs no network or packages.
step "Echo with quotes and tabs" -- bash -c 'printf "a \"quoted\"\tthing\nline2\n"'
try "A command that fails" -- false
fix "The fix" -- true
note "self-test note with \"quotes\""
step "Final check" -- uname -s
