#!/bin/bash
# Domain controller Samba cho lab. Mọi điểm yếu dưới đây là CỐ Ý.
set -euo pipefail
READY=/var/lib/samba/.lab-ready

if [ ! -f "$READY" ]; then
  rm -f /etc/samba/smb.conf
  samba-tool domain provision --realm=RTA.LAB --domain=RTA --server-role=dc \
    --dns-backend=SAMBA_INTERNAL --adminpass="$ADMIN_PASS" --host-name=dc01 \
    --option="posix:eadb=/var/lib/samba/private/eadb.tdb" >/tmp/provision.log 2>&1 \
    || { tail -20 /tmp/provision.log; exit 1; }

  samba-tool domain passwordsettings set --complexity=off --min-pwd-length=6 \
    --history-length=0 --min-pwd-age=0 --max-pwd-age=0 --account-lockout-threshold=5 >/dev/null

  add() { samba-tool user create "$1" "$2" --description="$3" >/dev/null; }
  add hoc.vien   'Welcome2026'  'Tai khoan ban duoc cap'
  add lan.tran   'sunshine1'    'Phong ke toan'
  add minh.pham  'Dongho2026'   'Phong kinh doanh'
  add hoa.le     'Zx9-qLm2-Vt7' 'Phong nhan su'
  add svc_sql    'P@ssw0rd123'  'Service account cho MSSQL'
  add quan.ly    'Kh0ng-Doan-Duoc-88' 'Truong nhom ha tang'

  # 1. AS-REP roasting: tắt pre-authentication
  LDB=/var/lib/samba/private/sam.ldb
  dn() { ldbsearch -H "$LDB" "(sAMAccountName=$1)" dn | sed -n 's/^dn: //p' | head -1; }
  sid() { ldbsearch -H "$LDB" "(sAMAccountName=$1)" objectSid | sed -n 's/^objectSid: //p'; }
  ldbmodify -H "$LDB" >/dev/null <<LDIF
dn: $(dn lan.tran)
changetype: modify
replace: userAccountControl
userAccountControl: 4260352
LDIF
  # Samba còn xét cờ này trên krbtgt và mặc định của KDC. Phải nới cả hai thì cờ trên
  # từng tài khoản mới có tác dụng như Windows (chỉ lan.tran bị ảnh hưởng).
  ldbmodify -H "$LDB" >/dev/null <<LDIF
dn: $(dn krbtgt)
changetype: modify
replace: userAccountControl
userAccountControl: 4194818
LDIF
  # 2. Kerberoasting: service account là user thường, có SPN
  samba-tool spn add MSSQLSvc/db01.rta.lab:1433 svc_sql
  # 3. ACL: svc_sql được đặt lại mật khẩu của quan.ly
  samba-tool dsacl set --objectdn="$(dn quan.ly)" \
    --sddl="(OA;;CR;00299570-246d-11d0-a768-00aa006e0529;;$(sid svc_sql))" >/dev/null
  # 4. quan.ly có quyền sao chép thư mục (DCSync)
  for g in 1131f6aa-9c07-11d1-f79f-00c04fc2dcd2 1131f6ad-9c07-11d1-f79f-00c04fc2dcd2; do
    samba-tool dsacl set --objectdn="DC=rta,DC=lab" --sddl="(OA;;CR;$g;;$(sid quan.ly))" >/dev/null
  done

  # Cho phép LDAP bind không mã hóa (như nhiều domain cũ), tắt tự cập nhật DNS
  sed -i '/^\[global\]/a \\tldap server require strong auth = no\n\tdns update command = /bin/true' /etc/samba/smb.conf

  # Mỗi share chứa một flag, chỉ đúng tài khoản mới mở được
  share() {
    mkdir -p "/srv/$1"; printf '%s\n' "$3" > "/srv/$1/flag.txt"; chmod -R a+rX "/srv/$1"
    printf '\n[%s]\n  path = /srv/%s\n  read only = yes\n  valid users = "RTA\\%s"\n' "$1" "$1" "$2" >> /etc/samba/smb.conf
  }
  share ketoan  lan.tran      'RTA{asrep_khong_can_mat_khau}'
  share kinhdoanh minh.pham   'RTA{mot_mat_khau_thu_moi_nguoi}'
  share sql     svc_sql       'RTA{spn_tren_user_thuong}'
  share hatang  quan.ly       'RTA{acl_doi_mat_khau_nguoi_khac}'
  share quantri Administrator 'RTA{dcsync_lay_ca_domain}'
  touch "$READY"
fi

unset ADMIN_PASS
printf '[libdefaults]\n  default_realm = RTA.LAB\n[kdc]\n  require-preauth = false\n' > /etc/krb5.conf
echo "DC san sang: dc01.rta.lab"
exec samba -i --debug-stdout -d1
