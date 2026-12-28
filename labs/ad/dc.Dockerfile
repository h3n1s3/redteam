FROM debian:trixie
RUN apt-get update && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
      samba samba-ad-dc samba-ad-provision samba-dsdb-modules samba-vfs-modules winbind smbclient ldb-tools attr procps iproute2 \
 && rm -rf /var/lib/apt/lists/* && rm -f /etc/samba/smb.conf
COPY dc-entrypoint.sh /
RUN sed -i 's/\r$//' /dc-entrypoint.sh && chmod 755 /dc-entrypoint.sh
ENTRYPOINT ["/dc-entrypoint.sh"]
