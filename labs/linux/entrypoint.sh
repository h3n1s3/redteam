#!/bin/sh
# Mỗi container chỉ bật đúng MỘT lỗi cấu hình, chọn bằng biến LEVEL.
set -e
printf '%s\n' "$FLAG" > /root/flag.txt
chmod 600 /root/flag.txt

case "$LEVEL" in
  sudo)
    echo 'hocvien ALL=(root) NOPASSWD: /usr/bin/find /var/log *' > /etc/sudoers.d/hocvien
    chmod 440 /etc/sudoers.d/hocvien ;;
  suid)
    install -o root -g root -m 4755 /opt/lab/baocao /usr/local/bin/baocao ;;
  cap)
    install -o root -g root -m 755 "$(readlink -f /usr/bin/python3)" /usr/local/bin/python-monitor
    setcap cap_setuid+ep /usr/local/bin/python-monitor ;;
  cron)
    mkdir -p /opt/backup
    printf '#!/bin/sh\ntar czf /var/backups/home.tgz /home 2>/dev/null\n' > /opt/backup/backup.sh
    chmod 777 /opt/backup/backup.sh
    printf '* * * * * root /opt/backup/backup.sh\n' > /etc/cron.d/backup
    chmod 644 /etc/cron.d/backup
    cron ;;
  *) echo "LEVEL khong hop le: $LEVEL" >&2; exit 1 ;;
esac

unset FLAG
exec /usr/sbin/sshd -D -e
