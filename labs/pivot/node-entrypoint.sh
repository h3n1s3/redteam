#!/bin/sh
set -e
if [ -n "$SSH_USER" ]; then
  id "$SSH_USER" >/dev/null 2>&1 || useradd -m -s /bin/bash "$SSH_USER"
  echo "$SSH_USER:$SSH_PASS" | chpasswd
  /usr/sbin/sshd
fi
unset SSH_PASS
exec setpriv --reuid=nobody --regid=nogroup --clear-groups python3 /service.py "$LISTEN"
