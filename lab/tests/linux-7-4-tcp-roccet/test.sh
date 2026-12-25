# Inspecting and switching TCP congestion control: the read-only sysctls, a per-socket
# TCP_CONGESTION switch, and ss -ti to confirm it. Runs as root inside a clean container.
# The container shares the CI runner's kernel, so ROCCET itself (Linux 7.4+) is probably absent:
# the test records what an application sees in that case. $FN_DISTRO is fedora | ubuntu | debian | arch.

step "Refresh package lists" -- pkg_refresh

case "$FN_DISTRO" in
  fedora) step "Install iproute and Python" -- pkg_install iproute python3 procps-ng ;;
  arch) step "Install iproute2 and Python" -- pkg_install iproute2 python procps-ng ;;
  *) step "Install iproute2 and Python" -- pkg_install iproute2 python3 procps ;;
esac

step "Show the running kernel" -- uname -r
note "Kernel under test: $(uname -r) (the CI runner's kernel, shared by every container)."

step "List registered algorithms" -- cat /proc/sys/net/ipv4/tcp_available_congestion_control
step "List algorithms unprivileged programs may pick" -- cat /proc/sys/net/ipv4/tcp_allowed_congestion_control
step "Show the default for new connections" -- sysctl net.ipv4.tcp_congestion_control

if quiet grep -qw roccet /proc/sys/net/ipv4/tcp_available_congestion_control; then
  note "roccet is registered on this kernel."
else
  note "roccet is not registered on kernel $(uname -r), as expected before Linux 7.4."
fi

cat > /tmp/cc.py <<'PY'
import socket, subprocess, sys
want = sys.argv[1].encode()
srv = socket.socket(); srv.bind(("127.0.0.1", 0)); srv.listen(1)
port = srv.getsockname()[1]
c = socket.socket()
try:
    c.setsockopt(socket.IPPROTO_TCP, socket.TCP_CONGESTION, want)
except OSError as e:
    print(f"setsockopt TCP_CONGESTION {want.decode()!r} failed: {e}")
    sys.exit(1)
c.connect(("127.0.0.1", port)); s, _ = srv.accept()
got = c.getsockopt(socket.IPPROTO_TCP, socket.TCP_CONGESTION, 16).split(b"\0")[0].decode()
print(f"getsockopt says: {got}")
out = subprocess.run(["ss", "-tin", "dst", f"127.0.0.1:{port}"], capture_output=True, text=True).stdout
print(out)
sys.exit(0 if got == want.decode() and f" {got} " in out else 1)
PY

step "Pick reno for one socket and confirm with ss -ti" -- python3 /tmp/cc.py reno
try "Ask for roccet on one socket" -- python3 /tmp/cc.py roccet

# Also print the full step log and raw step records into the CI job log, so the results can be read
# from the run page even when the results commit can't be pushed.
echo "::group::FN full log"; cat "$FN_OUT/log.txt"; echo "::endgroup::"
echo "FN_STEPS_BEGIN"; cat "$FN_OUT/steps.jsonl"; echo "FN_STEPS_END"
echo "FN_NOTES_BEGIN"; cat "$FN_OUT/notes.txt"; echo "FN_NOTES_END"
