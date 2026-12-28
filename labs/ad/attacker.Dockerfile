FROM debian:trixie
RUN apt-get update && apt-get install -y --no-install-recommends \
      python3 python3-venv ldap-utils smbclient hashcat pocl-opencl-icd ocl-icd-libopencl1 nmap ncat curl \
      iproute2 iputils-ping dnsutils krb5-user nano less procps \
 && rm -rf /var/lib/apt/lists/* \
 && python3 -m venv /opt/venv \
 && /opt/venv/bin/pip install --no-cache-dir impacket bloodyAD bloodhound-ce
ENV PATH="/opt/venv/bin:${PATH}"
COPY wordlist.txt users.txt ve-sang-hash.py /root/
COPY krb5.conf /etc/krb5.conf
WORKDIR /root
CMD ["sleep", "infinity"]
