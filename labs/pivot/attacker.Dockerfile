FROM debian:trixie
ARG CHISEL_VERSION=1.13.1
ARG CHISEL_SHA256=7bf37f8e577d702eecf8c479d56a8aef14f75a34e46d0c91f5072dca47be4c61
RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates openssh-client openssh-server sshpass curl nmap ncat proxychains4 socat iproute2 iputils-ping procps nano less \
 && curl -fsSL -o /tmp/chisel.gz "https://github.com/jpillora/chisel/releases/download/v${CHISEL_VERSION}/chisel_${CHISEL_VERSION}_linux_amd64.gz" \
 && echo "${CHISEL_SHA256}  /tmp/chisel.gz" | sha256sum -c - \
 && gunzip /tmp/chisel.gz && install -m 755 /tmp/chisel /usr/local/bin/chisel && rm /tmp/chisel \
 && rm -rf /var/lib/apt/lists/* \
 && sed -i 's/^socks4.*/socks5 127.0.0.1 1080/' /etc/proxychains4.conf \
 && mkdir -p /root/tools && cp /usr/local/bin/chisel /root/tools/chisel
WORKDIR /root
CMD ["sleep", "infinity"]
